"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type { GroceryListData } from "@/types";

export default function GroceryPage() {
  const [mealPlanId, setMealPlanId] = useState("");
  const [dietPreference, setDietPreference] = useState("none");
  const [result, setResult] = useState<GroceryListData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plans, setPlans] = useState<Array<{ id: string; title: string }>>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  // Load saved meal plans
  useState(() => {
    fetch("/api/plans?type=meal&saved=true")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setPlans(data.data.meal_plans || []);
      })
      .catch(() => {})
      .finally(() => setLoadingPlans(false));
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealPlanId) {
      toast.error("Please select a meal plan");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/grocery-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meal_plan_id: mealPlanId, diet_preference: dietPreference }),
      });
      const data = await res.json();
      if (data.success) {
        setResult(data.data.list.data);
        toast.success("Grocery list generated!");
      } else if (data.limitReached) {
        setError(data.error);
      } else {
        setError(data.error || "Failed to generate");
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">🛒 AI Grocery List Generator</h1>
        <p className="mt-2 text-muted-foreground">
          Generate a complete weekly grocery list from your meal plan.
        </p>
      </div>

      {!result && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1.5">Select a Meal Plan</label>
            <select
              value={mealPlanId}
              onChange={(e) => setMealPlanId(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">{loadingPlans ? "Loading..." : "Choose a meal plan..."}</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Diet Preference</label>
            <select value={dietPreference} onChange={(e) => setDietPreference(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="none">No Preference</option>
              <option value="high_protein">High Protein</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="keto">Keto</option>
              <option value="paleo">Paleo</option>
              <option value="gluten_free">Gluten Free</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center rounded-xl gradient-bg text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] disabled:opacity-50">
            {loading ? "Generating..." : "Generate Grocery List"}
          </button>
          {error && (
            <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
              {error}{error.includes("limit") && <a href="/pricing" className="ml-2 underline font-medium">Upgrade</a>}
            </div>
          )}
        </form>
      )}

      {result && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Your Weekly Grocery List</h2>
            <button onClick={() => setResult(null)} className="text-sm text-primary hover:underline">Generate New</button>
          </div>

          {[
            { key: "protein" as const, label: "🥩 Protein", },
            { key: "vegetables" as const, label: "🥦 Vegetables", },
            { key: "fruit" as const, label: "🍎 Fruit", },
            { key: "carbohydrates" as const, label: "🌾 Carbohydrates", },
            { key: "healthy_fats" as const, label: "🥑 Healthy Fats", },
            { key: "seasonings" as const, label: "🧂 Seasonings", },
          ].map(({ key, label }) => (
            result[key]?.length > 0 && (
              <div key={key} className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
                <h3 className="font-semibold mb-3">{label}</h3>
                <div className="space-y-2">
                  {result[key].map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span>{item.name}</span>
                      <span className="text-muted-foreground">{item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}

          {result.notes && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold mb-2">📝 Notes</h3>
              <p className="text-sm text-muted-foreground">{result.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}