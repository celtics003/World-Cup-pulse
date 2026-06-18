import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/server";
import { generateMealPlan } from "@/lib/ai/anthropic";
import { checkUsageLimit, incrementUsage } from "@/lib/utils/usage";
import { calculateCalories, calculateMacros } from "@/lib/utils/calculator";
import type { Gender, ActivityLevel, FitnessGoal, FitnessLevel, Equipment, Injury } from "@/types";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const usage = await checkUsageLimit(user.id, "meal");
    if (!usage.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "You've reached your monthly AI coaching limit.",
          limitReached: true,
          used: usage.used,
          limit: usage.limit,
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      age, gender, height_cm, current_weight_kg, goal_weight_kg,
      activity_level, fitness_goal, diet_preference,
    } = body;

    const calResult = calculateCalories(
      current_weight_kg, height_cm, age, gender as Gender,
      activity_level as ActivityLevel, fitness_goal as FitnessGoal
    );
    const macros = calculateMacros(goal_weight_kg || current_weight_kg, calResult.target_calories);

    const onboardingData = {
      age,
      gender: gender as Gender,
      current_weight_kg,
      goal_weight_kg,
      height_cm,
      activity_level: activity_level as ActivityLevel,
      fitness_level: "intermediate" as FitnessLevel,
      workout_days_per_week: 3,
      fitness_goal: fitness_goal as FitnessGoal,
      equipment: ["bodyweight"] as Equipment[],
      diet_preference: diet_preference || "none",
      injuries: ["none"] as Injury[],
      target_date: "",
    };

    const mealPlanData = await generateMealPlan(onboardingData, macros);

    const { data: plan } = await supabase
      .from("meal_plans")
      .insert({
        user_id: user.id,
        title: `Meal Plan — ${diet_preference?.replace(/_/g, " ") || "Standard"}`,
        data: mealPlanData,
        is_saved: false,
      })
      .select()
      .single();

    await incrementUsage(user.id, "meal");

    return NextResponse.json({
      success: true,
      data: { plan: plan || { id: crypto.randomUUID(), data: mealPlanData }, macros, usage: { used: usage.used + 1, limit: usage.limit } },
    });
  } catch (error) {
    console.error("Meal plan generation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate meal plan. Please try again." },
      { status: 500 }
    );
  }
}