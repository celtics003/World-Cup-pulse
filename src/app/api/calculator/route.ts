import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/server";
import { calculateCalories, calculateMacros } from "@/lib/utils/calculator";
import type { Gender, ActivityLevel, FitnessGoal } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { weight_kg, height_cm, age, gender, activity_level, fitness_goal, goal_weight_kg } = body;

    if (!weight_kg || !height_cm || !age || !gender || !activity_level || !fitness_goal) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const calorieResult = calculateCalories(
      weight_kg,
      height_cm,
      age,
      gender as Gender,
      activity_level as ActivityLevel,
      fitness_goal as FitnessGoal
    );

    const macros = calculateMacros(
      goal_weight_kg || weight_kg,
      calorieResult.target_calories
    );

    return NextResponse.json({
      success: true,
      data: {
        bmr: calorieResult.bmr,
        tdee: calorieResult.tdee,
        target_calories: calorieResult.target_calories,
        weight_loss_calories: calorieResult.weight_loss_calories,
        maintenance_calories: calorieResult.maintenance_calories,
        muscle_gain_calories: calorieResult.muscle_gain_calories,
        macros,
      },
    });
  } catch (error) {
    console.error("Calculator error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}