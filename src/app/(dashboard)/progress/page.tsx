"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

export default function ProgressPage() {
  const [weightLogs, setWeightLogs] = useState<Array<{ date: string; weight_kg: number }>>([]);
  const [newWeight, setNewWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/plans?type=weight")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setWeightLogs((data.data.weight_logs || []).reverse());
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeight) return toast.error("Enter your weight");

    const res = await fetch("/api/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        table: "weight_logs",
        id: crypto.randomUUID(),
        data: { weight_kg: parseFloat(newWeight), notes, date: new Date().toISOString().split("T")[0] },
      }),
    });

    const data = await res.json();
    if (data.success) {
      toast.success("Weight logged!");
      setWeightLogs((prev) => [...prev, { date: new Date().toISOString().split("T")[0], weight_kg: parseFloat(newWeight) }]);
      setNewWeight("");
      setNotes("");
    } else {
      // Try inserting via the normal path
      const insertRes = await fetch("/api/plans", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: "weight_logs",
          id: crypto.randomUUID(),
          data: { weight_kg: parseFloat(newWeight), date: new Date().toISOString().split("T")[0], notes },
        }),
      });
      const insertData = await insertRes.json();
      if (insertData.success) {
        toast.success("Weight logged!");
        setWeightLogs((prev) => [...prev, { date: new Date().toISOString().split("T")[0], weight_kg: parseFloat(newWeight) }]);
        setNewWeight("");
        setNotes("");
      } else {
        toast.error("Failed to log weight");
      }
    }
  };

  const chartData = weightLogs.map((log) => ({
    date: new Date(log.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    weight: log.weight_kg,
  }));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">📈 Progress Tracking</h1>
        <p className="mt-2 text-muted-foreground">Track your weight and measure your progress over time.</p>
      </div>

      {/* Log Weight */}
      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
        <h3 className="font-semibold mb-4">Log Your Weight</h3>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1.5">Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder="75.0"
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button type="submit" className="flex h-10 items-center rounded-xl gradient-bg px-6 text-sm font-semibold text-white shadow-lg transition-all hover:scale-[1.02]">
            Log Weight
          </button>
        </div>
        <div className="mt-3">
          <label className="block text-sm font-medium mb-1.5">Notes (optional)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Feeling great!"
            className="w-full rounded-xl border border-input bg-background px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </form>

      {/* Chart */}
      {chartData.length > 1 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
          <h3 className="font-semibold mb-4">Weight Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} domain={["dataMin - 2", "dataMax + 2"]} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                  }}
                />
                <Line type="monotone" dataKey="weight" stroke="#16a34a" strokeWidth={2} dot={{ fill: "#16a34a" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Weights */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
        <h3 className="font-semibold mb-4">Weight History</h3>
        {weightLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No weight entries yet. Start logging to see your progress!</p>
        ) : (
          <div className="space-y-2">
            {[...weightLogs].reverse().slice(0, 10).map((log, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-2.5 text-sm">
                <span className="text-muted-foreground">{new Date(log.date).toLocaleDateString()}</span>
                <span className="font-semibold">{log.weight_kg} kg</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}