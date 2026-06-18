"use client";

import { useState, useEffect } from "react";
import type { AdminStats, AdminUser } from "@/types";

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setStats(data.data.stats);
          setUsers(data.data.users || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 rounded-2xl skeleton" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">🛡️ Admin Dashboard</h1>
        <p className="mt-2 text-muted-foreground">Monitor platform metrics and user activity.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Users", value: stats?.total_users || 0, icon: "👥" },
          { label: "Subscribers", value: stats?.total_subscribers || 0, icon: "⭐" },
          { label: "MRR", value: `$${stats?.mrr || 0}`, icon: "💰" },
          { label: "Plans Generated", value: stats?.plans_generated || 0, icon: "📋" },
        ].map((stat, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <span className="text-2xl">{stat.icon}</span>
            </div>
            <p className="mt-2 text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {[
          { label: "Free", count: stats?.subscriptions_by_plan?.free || 0, color: "bg-muted" },
          { label: "Premium", count: stats?.subscriptions_by_plan?.premium || 0, color: "bg-primary" },
          { label: "Pro", count: stats?.subscriptions_by_plan?.pro || 0, color: "bg-brand-500" },
        ].map((plan, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5 shadow-apple-sm">
            <p className="text-sm text-muted-foreground">{plan.label}</p>
            <p className="mt-1 text-2xl font-bold">{plan.count}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card shadow-apple-sm">
        <div className="border-b border-border px-6 py-4">
          <h3 className="font-semibold">Recent Users</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-6 py-3 text-left font-medium">User ID</th>
                <th className="px-6 py-3 text-left font-medium">Created</th>
                <th className="px-6 py-3 text-left font-medium">Goal</th>
                <th className="px-6 py-3 text-left font-medium">Plan</th>
                <th className="px-6 py-3 text-left font-medium">Onboarded</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-border last:border-0">
                  <td className="px-6 py-3 font-mono text-xs">{user.id.substring(0, 8)}...</td>
                  <td className="px-6 py-3">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-3 capitalize">{user.goal?.replace(/_/g, " ") || "—"}</td>
                  <td className="px-6 py-3 capitalize">{user.subscription?.plan || "Free"}</td>
                  <td className="px-6 py-3">{user.onboarding_completed ? "✅" : "❌"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}