import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/server";
import { generateWorkoutPlan } from "@/lib/ai/anthropic";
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

    // Check usage limit
    const usage = await checkUsageLimit(user.id, "workout");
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
      age,
      gender,
      height_cm,
      current_weight_kg,
      goal_weight_kg,
      activity_level,
      fitness_level,
      workout_days_per_week,
      fitness_goal,
      equipment,
      injuries,
    } = body;

    // Build onboarding data
    const onboardingData = {
      age,
      gender: gender as Gender,
      height_cm,
      current_weight_kg,
      goal_weight_kg,
      target_date: "",
      activity_level: activity_level as ActivityLevel,
      fitness_level: fitness_level as FitnessLevel,
      workout_days_per_week,
      fitness_goal: fitness_goal as FitnessGoal,
      equipment: equipment as Equipment[],
      diet_preference: "none" as const,
      injuries: injuries as Injury[],
    };

    // Generate the workout plan
    const workoutPlanData = await generateWorkoutPlan(onboardingData);

    // Calculate target calories/macros for reference
    const calResult = calculateCalories(
      current_weight_kg,
      height_cm,
      age,
      gender as Gender,
      activity_level as ActivityLevel,
      fitness_goal as FitnessGoal
    );
    const macros = calculateMacros(goal_weight_kg || current_weight_kg, calResult.target_calories);

    // Save the plan
    const { data: plan, error: saveError } = await supabase
      .from("workout_plans")
      .insert({
        user_id: user.id,
        title: `${fitness_goal.replace(/_/g, " ")} — ${workout_days_per_week} Day Split`,
        data: { ...workoutPlanData, target_calories: calResult.target_calories, macros },
        is_saved: false,
      })
      .select()
      .single();

    if (saveError) {
      console.error("Save workout plan error:", saveError);
    }

    // Increment usage
    await incrementUsage(user.id, "workout");

    return NextResponse.json({
      success: true,
      data: {
        plan: plan || {
          id: crypto.randomUUID(),
          title: "Workout Plan",
          data: { ...workoutPlanData, target_calories: calResult.target_calories, macros },
        },
        macros,
        usage: { used: usage.used + 1, limit: usage.limit },
      },
    });
  } catch (error) {
    console.error("Workout generation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate workout plan. Please try again." },
      { status: 500 }
    );
  }
}