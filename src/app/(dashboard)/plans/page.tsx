"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";

export default function PlansPage() {
  const [data, setData] = useState<{
    workout_plans: Array<{ id: string; title: string; created_at: string; is_saved: boolean; data: unknown }>;
    meal_plans: Array<{ id: string; title: string; created_at: string; is_saved: boolean }>;
    grocery_lists: Array<{ id: string; title: string; created_at: string; is_saved: boolean }>;
  }>({ workout_plans: [], meal_plans: [], grocery_lists: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"workout" | "meal" | "grocery">("workout");

  useEffect(() => {
    fetch("/api/plans?type=all")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setData(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleSave = async (table: string, id: string, currentSaved: boolean) => {
    const res = await fetch("/api/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ table, id, data: { is_saved: !currentSaved } }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success(currentSaved ? "Unsaved" : "Saved!");
      // Refresh
      fetch("/api/plans?type=all")
        .then((r) => r.json())
        .then((res) => { if (res.success) setData(res.data); });
    }
  };

  const deletePlan = async (table: string, id: string) => {
    if (!confirm("Delete this plan?")) return;
    const res = await fetch(`/api/plans?table=${table}&id=${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      toast.success("Deleted");
      setData((prev) => ({
        ...prev,
        [`${table}`]: (prev[table as keyof typeof prev] as unknown[]).filter(
          (p: unknown) => (p as { id: string }).id !== id
        ),
      }));
    }
  };

  const plans = activeTab === "workout" ? data.workout_plans
    : activeTab === "meal" ? data.meal_plans
    : data.grocery_lists;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">📁 Saved Plans</h1>
        <p className="mt-2 text-muted-foreground">View, save, and manage all your generated plans.</p>
      </div>

      <div className="flex gap-2 border-b border-border">
        {[
          { key: "workout" as const, label: "Workouts", count: data.workout_plans.length },
          { key: "meal" as const, label: "Meal Plans", count: data.meal_plans.length },
          { key: "grocery" as const, label: "Grocery Lists", count: data.grocery_lists.length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-2xl skeleton" />)}
        </div>
      ) : plans.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground">No plans yet. Generate your first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-2xl border border-border bg-card p-4 shadow-apple-sm flex items-center justify-between">
              <div>
                <p className="font-medium">{plan.title}</p>
                <p className="text-xs text-muted-foreground">{new Date(plan.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleSave(activeTab === "workout" ? "workout_plans" : activeTab === "meal" ? "meal_plans" : "grocery_lists", plan.id, plan.is_saved)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
                  title={plan.is_saved ? "Unsave" : "Save"}
                >
                  {plan.is_saved ? "⭐" : "☆"}
                </button>
                <button
                  onClick={() => deletePlan(activeTab === "workout" ? "workout_plans" : activeTab === "meal" ? "meal_plans" : "grocery_lists", plan.id)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}