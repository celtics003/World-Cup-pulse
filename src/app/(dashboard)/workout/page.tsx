"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type { WorkoutPlanData, OnboardingData } from "@/types";

const defaultForm: Partial<OnboardingData> = {
  age: 30,
  gender: "male",
  height_cm: 175,
  current_weight_kg: 80,
  goal_weight_kg: 75,
  activity_level: "moderately_active",
  fitness_level: "intermediate",
  workout_days_per_week: 4,
  fitness_goal: "build_muscle",
  equipment: ["dumbbells"],
  diet_preference: "none",
  injuries: ["none"],
};

export default function WorkoutPage() {
  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState<WorkoutPlanData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.success) {
        setResult(data.data.plan.data);
        toast.success("Workout plan generated!");
      } else if (data.limitReached) {
        setError(data.error);
      } else {
        setError(data.error || "Failed to generate plan");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">🏋️ AI Workout Generator</h1>
        <p className="mt-2 text-muted-foreground">
          Generate a personalized workout plan based on your goals, equipment, and fitness level.
        </p>
      </div>

      {/* Form */}
      {!result && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Age</label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => updateField("age", parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => updateField("gender", e.target.value as "male" | "female")}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Height (cm)</label>
              <input
                type="number"
                value={form.height_cm}
                onChange={(e) => updateField("height_cm", parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Current Weight (kg)</label>
              <input
                type="number"
                value={form.current_weight_kg}
                onChange={(e) => updateField("current_weight_kg", parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Goal Weight (kg)</label>
              <input
                type="number"
                value={form.goal_weight_kg}
                onChange={(e) => updateField("goal_weight_kg", parseInt(e.target.value) || 0)}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Activity Level</label>
              <select
                value={form.activity_level}
                onChange={(e) => updateField("activity_level", e.target.value as OnboardingData["activity_level"])}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="sedentary">Sedentary</option>
                <option value="lightly_active">Lightly Active</option>
                <option value="moderately_active">Moderately Active</option>
                <option value="very_active">Very Active</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Fitness Level</label>
              <select
                value={form.fitness_level}
                onChange={(e) => updateField("fitness_level", e.target.value as OnboardingData["fitness_level"])}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Workout Days/Week</label>
              <select
                value={form.workout_days_per_week}
                onChange={(e) => updateField("workout_days_per_week", parseInt(e.target.value))}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {[3, 4, 5, 6].map((d) => (
                  <option key={d} value={d}>{d} Days</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Fitness Goal</label>
              <select
                value={form.fitness_goal}
                onChange={(e) => updateField("fitness_goal", e.target.value as OnboardingData["fitness_goal"])}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="lose_fat">Lose Fat</option>
                <option value="build_muscle">Build Muscle</option>
                <option value="general_fitness">General Fitness</option>
                <option value="athletic_performance">Athletic Performance</option>
                <option value="endurance">Endurance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Equipment</label>
              <select
                value={form.equipment?.[0] || "bodyweight"}
                onChange={(e) => updateField("equipment", [e.target.value as OnboardingData["equipment"][number]])}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="bodyweight">Bodyweight Only</option>
                <option value="resistance_bands">Resistance Bands</option>
                <option value="dumbbells">Dumbbells</option>
                <option value="home_gym">Home Gym</option>
                <option value="full_gym">Full Gym</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Injuries</label>
              <select
                value={form.injuries?.[0] || "none"}
                onChange={(e) => updateField("injuries", [e.target.value as OnboardingData["injuries"][number]])}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="none">None</option>
                <option value="achilles">Achilles Injury</option>
                <option value="knee_pain">Knee Pain</option>
                <option value="back_pain">Back Pain</option>
                <option value="shoulder_injury">Shoulder Injury</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center rounded-xl gradient-bg text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating with AI...
              </span>
            ) : (
              "Generate Workout Plan"
            )}
          </button>

          {error && (
            <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
              {error}
              {error.includes("limit") && (
                <a href="/pricing" className="ml-2 underline font-medium">Upgrade your plan</a>
              )}
            </div>
          )}
        </form>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Your Workout Plan</h2>
            <button
              onClick={() => setResult(null)}
              className="text-sm text-primary hover:underline"
            >
              Generate New
            </button>
          </div>

          {result.warmup_routine && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-2">🔥 Warmup</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.warmup_routine}</p>
            </div>
          )}

          {result.weekly_schedule.map((day, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-1">{day.day} — {day.focus}</h3>
              <div className="mt-3 space-y-2">
                <div className="flex text-xs text-muted-foreground font-medium pb-1 border-b border-border">
                  <span className="flex-1">Exercise</span>
                  <span className="w-12 text-center">Sets</span>
                  <span className="w-16 text-center">Reps</span>
                  <span className="w-20 text-right">Rest</span>
                </div>
                {day.exercises.map((ex, j) => (
                  <div key={j} className="flex items-center text-sm py-1">
                    <span className="flex-1 font-medium">{ex.name}</span>
                    <span className="w-12 text-center text-muted-foreground">{ex.sets}</span>
                    <span className="w-16 text-center text-muted-foreground">{ex.reps}</span>
                    <span className="w-20 text-right text-muted-foreground">{ex.rest}</span>
                  </div>
                ))}
              </div>
              {day.exercises.some(e => e.notes) && (
                <div className="mt-2 text-xs text-muted-foreground">
                  {day.exercises.filter(e => e.notes).map((e, j) => (
                    <p key={j}>{e.name}: {e.notes}</p>
                  ))}
                </div>
              )}
            </div>
          ))}

          {result.cooldown_routine && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-2">🧊 Cooldown</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.cooldown_routine}</p>
            </div>
          )}

          {result.mobility_work && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-2">🤸 Mobility Work</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.mobility_work}</p>
            </div>
          )}

          {result.progression_plan && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-2">📈 Progression Plan</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.progression_plan}</p>
            </div>
          )}

          {result.cardio_recommendations && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-2">🏃 Cardio Recommendations</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.cardio_recommendations}</p>
            </div>
          )}

          {result.notes && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
              <h3 className="font-semibold text-primary mb-2">📝 Notes</h3>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}