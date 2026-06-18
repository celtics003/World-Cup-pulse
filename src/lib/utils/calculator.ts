import type {
  Gender,
  ActivityLevel,
  FitnessGoal,
  CalorieResult,
  MacroResult,
} from "@/types";
import { activityMultiplier } from "./constants";

export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  if (gender === "male") {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * activityMultiplier[activityLevel]);
}

export function calculateCalories(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
  activityLevel: ActivityLevel,
  goal: FitnessGoal
): CalorieResult & { target_calories: number } {
  const bmr = Math.round(calculateBMR(weightKg, heightCm, age, gender));
  const tdee = calculateTDEE(bmr, activityLevel);

  const result: CalorieResult = {
    bmr,
    tdee,
    weight_loss_calories: tdee - 500,
    maintenance_calories: tdee,
    muscle_gain_calories: tdee + 250,
  };

  let target_calories: number;
  switch (goal) {
    case "lose_fat":
      target_calories = result.weight_loss_calories;
      break;
    case "build_muscle":
      target_calories = result.muscle_gain_calories;
      break;
    default:
      target_calories = result.maintenance_calories;
  }

  return { ...result, target_calories };
}

export function calculateMacros(
  goalWeightKg: number,
  targetCalories: number
): MacroResult {
  const proteinG = Math.round(goalWeightKg * 1.0);
  const fatCalories = targetCalories * 0.25;
  const fatG = Math.round(fatCalories / 9);
  const proteinCalories = proteinG * 4;
  const carbsCalories = targetCalories - fatCalories - proteinCalories;
  const carbsG = Math.round(carbsCalories / 4);
  const waterMl = Math.round(goalWeightKg * 35);

  return {
    calories: Math.round(targetCalories),
    protein_g: proteinG,
    carbs_g: Math.max(carbsG, 0),
    fat_g: fatG,
    water_ml: waterMl,
  };
}

export function getActivityMultiplier(level: ActivityLevel): number {
  return activityMultiplier[level];
}