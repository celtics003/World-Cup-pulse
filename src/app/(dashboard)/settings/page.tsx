"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import type { OnboardingData } from "@/types";

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [subscription, setSubscription] = useState<Record<string, unknown> | null>(null);
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState<Partial<OnboardingData>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setProfile(data.data.profile);
          setSubscription(data.data.subscription);
          setSettings(data.data.settings);
          if (data.data.profile) {
            setForm({
              age: data.data.profile.age || 30,
              gender: data.data.profile.gender || "male",
              height_cm: data.data.profile.height_cm || 175,
              current_weight_kg: data.data.profile.current_weight_kg || 80,
              goal_weight_kg: data.data.profile.goal_weight_kg || 75,
              activity_level: data.data.profile.activity_level || "moderately_active",
              fitness_level: data.data.profile.fitness_level || "intermediate",
              workout_days_per_week: data.data.profile.workout_days_per_week || 4,
              fitness_goal: data.data.profile.fitness_goal || "build_muscle",
              diet_preference: data.data.profile.diet_preference || "none",
            });
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async () => {
    const res = await fetch("/api/user", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profile: { ...form, onboarding_completed: true },
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Profile saved!");
      router.refresh();
    } else {
      toast.error(data.error || "Failed to save");
    }
  };

  const openPortal = async () => {
    const res = await fetch("/api/subscription/portal", { method: "POST" });
    const data = await res.json();
    if (data.success && data.data.url) {
      window.location.href = data.data.url;
    } else {
      toast.error("No active subscription to manage");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="h-8 w-48 skeleton" />
        <div className="h-96 rounded-2xl skeleton" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">⚙️ Settings</h1>
        <p className="mt-2 text-muted-foreground">Manage your profile and subscription.</p>
      </div>

      {/* Profile Form */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
        <h3 className="font-semibold mb-4">Fitness Profile</h3>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">Age</label>
              <input type="number" value={form.age || ""} onChange={(e) => setForm({ ...form, age: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Gender</label>
              <select value={form.gender || "male"} onChange={(e) => setForm({ ...form, gender: e.target.value as "male" | "female" })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Height (cm)</label>
              <input type="number" value={form.height_cm || ""} onChange={(e) => setForm({ ...form, height_cm: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Current Weight (kg)</label>
              <input type="number" value={form.current_weight_kg || ""} onChange={(e) => setForm({ ...form, current_weight_kg: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Goal Weight (kg)</label>
              <input type="number" value={form.goal_weight_kg || ""} onChange={(e) => setForm({ ...form, goal_weight_kg: parseInt(e.target.value) || 0 })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Activity Level</label>
              <select value={form.activity_level || "moderately_active"} onChange={(e) => setForm({ ...form, activity_level: e.target.value as OnboardingData["activity_level"] })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="sedentary">Sedentary</option>
                <option value="lightly_active">Lightly Active</option>
                <option value="moderately_active">Moderately Active</option>
                <option value="very_active">Very Active</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Fitness Level</label>
              <select value={form.fitness_level || "intermediate"} onChange={(e) => setForm({ ...form, fitness_level: e.target.value as OnboardingData["fitness_level"] })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Goal</label>
              <select value={form.fitness_goal || "build_muscle"} onChange={(e) => setForm({ ...form, fitness_goal: e.target.value as OnboardingData["fitness_goal"] })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="lose_fat">Lose Fat</option>
                <option value="build_muscle">Build Muscle</option>
                <option value="general_fitness">General Fitness</option>
                <option value="athletic_performance">Athletic Performance</option>
                <option value="endurance">Endurance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Diet Preference</label>
              <select value={form.diet_preference || "none"} onChange={(e) => setForm({ ...form, diet_preference: e.target.value as OnboardingData["diet_preference"] })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="none">No Preference</option>
                <option value="high_protein">High Protein</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="keto">Keto</option>
                <option value="paleo">Paleo</option>
                <option value="gluten_free">Gluten Free</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Workout Days/Week</label>
              <select value={form.workout_days_per_week || 4} onChange={(e) => setForm({ ...form, workout_days_per_week: parseInt(e.target.value) })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                {[3, 4, 5, 6].map((d) => <option key={d} value={d}>{d} Days</option>)}
              </select>
            </div>
          </div>

          <button onClick={saveProfile} className="flex h-11 w-full items-center justify-center rounded-xl gradient-bg text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:scale-[1.02]">
            Save Profile
          </button>
        </div>
      </div>

      {/* Subscription */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
        <h3 className="font-semibold mb-4">Subscription</h3>
        <div className="flex items-center justify-between rounded-xl bg-muted/50 p-4">
          <div>
            <p className="text-sm font-medium capitalize">{(subscription?.plan as string) || "Free"} Plan</p>
            <p className="text-xs text-muted-foreground capitalize">Status: {(subscription?.status as string) || "Active"}</p>
          </div>
          <button
            onClick={openPortal}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-all hover:bg-primary/90"
          >
            Manage
          </button>
        </div>
        {(subscription?.plan as string) === "free" && (
          <a href="/pricing" className="mt-3 block text-center text-sm text-primary hover:underline">
            Upgrade to unlock premium features →
          </a>
        )}
      </div>

      {/* Theme */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
        <h3 className="font-semibold mb-4">Preferences</h3>
        <div>
          <label className="block text-sm font-medium mb-1">Theme</label>
          <select
            value={(settings?.theme as string) || "system"}
            onChange={async (e) => {
              const res = await fetch("/api/user", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ settings: { theme: e.target.value } }),
              });
              if (res.ok) toast.success("Theme updated");
            }}
            className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>
      </div>
    </div>
  );
}