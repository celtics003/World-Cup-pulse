import { supabaseAdmin } from "../db/admin";
import type { SubscriptionPlan } from "@/types";
import { SUBSCRIPTION_LIMITS } from "./constants";

export async function checkUsageLimit(
  userId: string,
  type: "workout" | "meal" | "grocery"
): Promise<{ allowed: boolean; used: number; limit: number }> {
  // Get user's plan
  const { data: sub } = await supabaseAdmin
    .from("subscriptions")
    .select("plan")
    .eq("user_id", userId)
    .single();

  const plan: SubscriptionPlan = (sub?.plan as SubscriptionPlan) || "free";
  const limit = SUBSCRIPTION_LIMITS[plan].generations;

  if (limit === Infinity) {
    return { allowed: true, used: 0, limit: Infinity };
  }

  // Get current billing cycle usage
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

  const { data: usage } = await supabaseAdmin
    .from("usage_tracking")
    .select("*")
    .eq("user_id", userId)
    .gte("billing_cycle_start", startOfMonth)
    .lte("billing_cycle_end", endOfMonth)
    .single();

  const used = usage?.total_generations || 0;
  const allowed = used < limit;

  return { allowed, used, limit };
}

export async function incrementUsage(
  userId: string,
  type: "workout" | "meal" | "grocery"
): Promise<void> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

  const column = type === "workout" ? "workout_generations" : type === "meal" ? "meal_generations" : "grocery_generations";

  // Upsert: try to insert, if exists then increment
  const { data: existing } = await supabaseAdmin
    .from("usage_tracking")
    .select("id")
    .eq("user_id", userId)
    .gte("billing_cycle_start", startOfMonth)
    .lte("billing_cycle_end", endOfMonth)
    .single();

  if (existing) {
    await supabaseAdmin.rpc("increment_usage", {
      p_user_id: userId,
      p_column: column,
      p_start: startOfMonth,
      p_end: endOfMonth,
    });
  } else {
    await supabaseAdmin.from("usage_tracking").insert({
      user_id: userId,
      billing_cycle_start: startOfMonth,
      billing_cycle_end: endOfMonth,
      [column]: 1,
    });
  }
}