"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const [data, setData] = useState<{
    profile?: Record<string, unknown>;
    subscription?: Record<string, unknown>;
    workout_plans?: unknown[];
    meal_plans?: unknown[];
    weight_logs?: unknown[];
  }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/user").then((r) => r.json()),
      fetch("/api/plans?type=all&saved=true").then((r) => r.json()),
    ])
      .then(([userData, plansData]) => {
        setData({
          profile: userData.data?.profile,
          subscription: userData.data?.subscription,
          ...plansData.data,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl skeleton" />
          ))}
        </div>
        <div className="h-64 rounded-2xl skeleton" />
      </div>
    );
  }

  const profile = data.profile as Record<string, unknown> | undefined;
  const subscription = data.subscription as Record<string, unknown> | undefined;
  const workouts = (data.workout_plans || []) as Array<Record<string, unknown>>;
  const meals = (data.meal_plans || []) as Array<Record<string, unknown>>;
  const weightLogs = (data.weight_logs || []) as Array<Record<string, unknown>>;

  const needsOnboarding = profile && !profile.onboarding_completed;
  const currentWeight = (profile?.current_weight_kg as number) || 0;
  const goalWeight = (profile?.goal_weight_kg as number) || 0;
  const weightLost = weightLogs.length > 0
    ? currentWeight - (weightLogs[0]?.weight_kg as number)
    : 0;
  const progress = goalWeight > 0 ? Math.min(((currentWeight - weightLost) / goalWeight) * 100, 100) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Onboarding Banner */}
      {needsOnboarding && (
        <div className="rounded-2xl gradient-bg p-6 text-white shadow-lg">
          <h2 className="text-xl font-bold">Welcome to FitCoach AI Pro! 🎉</h2>
          <p className="mt-2 text-white/80">
            Let&apos;s set up your profile so we can create personalized plans for you.
          </p>
          <Link
            href="/settings"
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-white px-5 text-sm font-semibold text-brand-700 transition-all hover:bg-white/90"
          >
            Complete Your Profile
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Current Weight",
            value: currentWeight ? `${currentWeight} kg` : "—",
            icon: "⚖️",
          },
          {
            label: "Goal Weight",
            value: goalWeight ? `${goalWeight} kg` : "—",
            icon: "🎯",
          },
          {
            label: "Weight Lost",
            value: weightLost > 0 ? `${weightLost.toFixed(1)} kg` : "—",
            icon: "📉",
          },
          {
            label: "Plan",
            value: ((subscription?.plan as string) || "Free").replace(/^./, (s) => s.toUpperCase()),
            icon: "⭐",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm transition-all hover:shadow-apple-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <span className="text-xl">{stat.icon}</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      {goalWeight > 0 && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
          <h3 className="text-sm font-medium text-muted-foreground">Progress to Goal</h3>
          <div className="mt-3">
            <div className="flex items-center justify-between text-sm">
              <span>{currentWeight} kg</span>
              <span>{goalWeight} kg</span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full gradient-bg transition-all duration-500"
                style={{ width: `${Math.round(progress)}%` }}
              />
            </div>
            <p className="mt-1 text-right text-xs text-muted-foreground">
              {Math.round(progress)}% complete
            </p>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/workout", label: "Generate Workout", desc: "AI-powered training plan", icon: "🏋️" },
            { href: "/nutrition", label: "Generate Meal Plan", desc: "Personalized nutrition", icon: "🥗" },
            { href: "/grocery", label: "Grocery List", desc: "Weekly shopping list", icon: "🛒" },
          ].map((action, i) => (
            <Link
              key={i}
              href={action.href}
              className="group rounded-2xl border border-border bg-card p-5 shadow-apple-sm transition-all hover:shadow-apple-lg hover:-translate-y-0.5"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl gradient-bg text-lg text-white">
                {action.icon}
              </div>
              <h3 className="font-semibold group-hover:text-primary transition-colors">{action.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{action.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Plans */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Workouts</h3>
            <Link href="/workout" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          {workouts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No workout plans yet. Generate your first one!</p>
          ) : (
            <div className="space-y-3">
              {workouts.slice(0, 3).map((plan) => (
                <div key={plan.id as string} className="rounded-xl bg-muted/50 p-3">
                  <p className="text-sm font-medium">{(plan.title as string) || "Workout Plan"}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(plan.created_at as string).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-apple-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Meals</h3>
            <Link href="/nutrition" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          {meals.length === 0 ? (
            <p className="text-sm text-muted-foreground">No meal plans yet. Generate your first one!</p>
          ) : (
            <div className="space-y-3">
              {meals.slice(0, 3).map((plan) => (
                <div key={plan.id as string} className="rounded-xl bg-muted/50 p-3">
                  <p className="text-sm font-medium">{(plan.title as string) || "Meal Plan"}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(plan.created_at as string).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}