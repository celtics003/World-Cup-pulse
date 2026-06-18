import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/db/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Get total users
    const { count: totalUsers } = await supabaseAdmin
      .from("profiles")
      .select("*", { count: "exact", head: true });

    // Get subscription stats
    const { data: subscriptions } = await supabaseAdmin
      .from("subscriptions")
      .select("plan, status");

    const totalSubscribers = subscriptions?.filter(s => s.plan !== "free" && s.status === "active").length || 0;
    const premiumCount = subscriptions?.filter(s => s.plan === "premium" && s.status === "active").length || 0;
    const proCount = subscriptions?.filter(s => s.plan === "pro" && s.status === "active").length || 0;
    const freeCount = subscriptions?.filter(s => s.plan === "free" || s.status !== "active").length || 0;

    // Calculate MRR
    const mrr = (premiumCount * 4.99) + (proCount * 9.99);

    // Get plan generation stats
    const { count: workoutCount } = await supabaseAdmin
      .from("workout_plans")
      .select("*", { count: "exact", head: true });

    const { count: mealCount } = await supabaseAdmin
      .from("meal_plans")
      .select("*", { count: "exact", head: true });

    const totalPlansGenerated = (workoutCount || 0) + (mealCount || 0);

    // Get recent users with subscription info
    const { data: users } = await supabaseAdmin
      .from("profiles")
      .select("user_id, created_at, age, gender, fitness_goal, onboarding_completed")
      .order("created_at", { ascending: false })
      .limit(50);

    const userIds = users?.map(u => u.user_id) || [];

    const { data: userSubs } = await supabaseAdmin
      .from("subscriptions")
      .select("user_id, plan, status")
      .in("user_id", userIds);

    const subMap = new Map((userSubs || []).map(s => [s.user_id, s]));

    const usersWithSubs = (users || []).map(u => ({
      id: u.user_id,
      created_at: u.created_at,
      age: u.age,
      gender: u.gender,
      goal: u.fitness_goal,
      onboarding_completed: u.onboarding_completed,
      subscription: subMap.get(u.user_id) || { plan: "free", status: "active" },
    }));

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          total_users: totalUsers || 0,
          total_subscribers: totalSubscribers,
          mrr: Math.round(mrr * 100) / 100,
          total_revenue: 0, // Would need Stripe data for lifetime revenue
          active_plans: totalPlansGenerated,
          churn_rate: 0, // Would need historical data
          plans_generated: totalPlansGenerated,
          subscriptions_by_plan: {
            free: freeCount,
            premium: premiumCount,
            pro: proCount,
          },
        },
        users: usersWithSubs,
      },
    });
  } catch (error) {
    console.error("Admin API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}