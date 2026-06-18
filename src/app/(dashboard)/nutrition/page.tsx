"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type { MealPlanData, OnboardingData } from "@/types";

export default function NutritionPage() {
  const [form, setForm] = useState<{
    age: number;
    gender: string;
    height_cm: number;
    current_weight_kg: number;
    goal_weight_kg: number;
    activity_level: string;
    fitness_goal: string;
    diet_preference: string;
  }>({
    age: 30,
    gender: "male",
    height_cm: 175,
    current_weight_kg: 80,
    goal_weight_kg: 75,
    activity_level: "moderately_active",
    fitness_goal: "build_muscle",
    diet_preference: "none",
  });
  const [result, setResult] = useState<MealPlanData | null>(null);
  const [macros, setMacros] = useState<{ calories: number; protein_g: number; carbs_g: number; fat_g: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.success) {
        setResult(data.data.plan.data);
        setMacros(data.data.macros);
        toast.success("Meal plan generated!");
      } else if (data.limitReached) {
        setError(data.error);
      } else {
        setError(data.error || "Failed to generate meal plan");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">🥗 AI Meal Planner</h1>
        <p className="mt-2 text-muted-foreground">
          Generate a personalized 7-day meal plan matching your calorie and macro targets.
        </p>
      </div>

      {!result && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Age</label>
              <input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as "male" | "female" })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Height (cm)</label>
              <input type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Current Weight (kg)</label>
              <input type="number" value={form.current_weight_kg} onChange={(e) => setForm({ ...form, current_weight_kg: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Goal Weight (kg)</label>
              <input type="number" value={form.goal_weight_kg} onChange={(e) => setForm({ ...form, goal_weight_kg: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Activity Level</label>
              <select value={form.activity_level} onChange={(e) => setForm({ ...form, activity_level: e.target.value as "sedentary" | "lightly_active" | "moderately_active" | "very_active" })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="sedentary">Sedentary</option>
                <option value="lightly_active">Lightly Active</option>
                <option value="moderately_active">Moderately Active</option>
                <option value="very_active">Very Active</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Fitness Goal</label>
              <select value={form.fitness_goal} onChange={(e) => setForm({ ...form, fitness_goal: e.target.value as "lose_fat" | "build_muscle" | "general_fitness" | "athletic_performance" | "endurance" })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="lose_fat">Lose Fat</option>
                <option value="build_muscle">Build Muscle</option>
                <option value="general_fitness">General Fitness</option>
                <option value="athletic_performance">Athletic Performance</option>
                <option value="endurance">Endurance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Diet Preference</label>
              <select value={form.diet_preference} onChange={(e) => setForm({ ...form, diet_preference: e.target.value as "none" | "high_protein" | "vegetarian" | "vegan" | "keto" | "paleo" | "gluten_free" })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="none">No Preference</option>
                <option value="high_protein">High Protein</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="keto">Keto</option>
                <option value="paleo">Paleo</option>
                <option value="gluten_free">Gluten Free</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="flex h-12 w-full items-center justify-center rounded-xl gradient-bg text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] disabled:opacity-50">
            {loading ? "Generating with AI..." : "Generate Meal Plan"}
          </button>

          {error && (
            <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
              {error}
              {error.includes("limit") && <a href="/pricing" className="ml-2 underline font-medium">Upgrade your plan</a>}
            </div>
          )}
        </form>
      )}

      {result && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Your 7-Day Meal Plan</h2>
            <button onClick={() => setResult(null)} className="text-sm text-primary hover:underline">Generate New</button>
          </div>

          {macros && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold mb-3">Daily Nutrition Target</h3>
              <div className="grid grid-cols-4 gap-4 text-center">
                <div className="rounded-xl bg-muted/50 p-3">
                  <p className="text-2xl font-bold text-primary">{macros.calories}</p>
                  <p className="text-xs text-muted-foreground">Calories</p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3">
                  <p className="text-2xl font-bold text-primary">{macros.protein_g}g</p>
                  <p className="text-xs text-muted-foreground">Protein</p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3">
                  <p className="text-2xl font-bold text-primary">{macros.carbs_g}g</p>
                  <p className="text-xs text-muted-foreground">Carbs</p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3">
                  <p className="text-2xl font-bold text-primary">{macros.fat_g}g</p>
                  <p className="text-xs text-muted-foreground">Fat</p>
                </div>
              </div>
            </div>
          )}

          {result.daily_plans.map((day, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-4">{day.day}</h3>
              <div className="space-y-3">
                {[
                  { label: "Breakfast", meal: day.breakfast },
                  { label: "Morning Snack", meal: day.snack1 },
                  { label: "Lunch", meal: day.lunch },
                  { label: "Afternoon Snack", meal: day.snack2 },
                  { label: "Dinner", meal: day.dinner },
                ].map(({ label, meal }, j) => (
                  <div key={j} className="rounded-xl bg-muted/30 p-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{label}</p>
                    <p className="mt-1 text-sm font-medium">{meal.name}</p>
                    <p className="text-xs text-muted-foreground">{meal.portion}</p>
                    <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
                      <span>{meal.calories} cal</span>
                      <span>P: {meal.protein_g}g</span>
                      <span>C: {meal.carbs_g}g</span>
                      <span>F: {meal.fat_g}g</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-4 text-sm font-medium text-primary border-t border-border pt-3">
                <span>{day.total.calories} cal</span>
                <span>P: {day.total.protein_g}g</span>
                <span>C: {day.total.carbs_g}g</span>
                <span>F: {day.total.fat_g}g</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}