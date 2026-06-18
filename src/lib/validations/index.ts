import { z } from "zod";

export const onboardingSchema = z.object({
  age: z.number().min(13, "Must be at least 13 years old").max(120, "Invalid age"),
  gender: z.enum(["male", "female"]),
  height_cm: z.number().min(50, "Height too low").max(300, "Height too high"),
  current_weight_kg: z.number().min(20, "Weight too low").max(500, "Weight too high"),
  goal_weight_kg: z.number().min(20, "Weight too low").max(500, "Weight too high"),
  target_date: z.string().min(1, "Target date is required"),
  activity_level: z.enum(["sedentary", "lightly_active", "moderately_active", "very_active"]),
  fitness_level: z.enum(["beginner", "intermediate", "advanced"]),
  workout_days_per_week: z.number().min(1).max(7),
  fitness_goal: z.enum(["lose_fat", "build_muscle", "general_fitness", "athletic_performance", "endurance"]),
  equipment: z.array(z.enum(["bodyweight", "resistance_bands", "dumbbells", "home_gym", "full_gym"])).min(1, "Select at least one equipment type"),
  diet_preference: z.enum(["none", "high_protein", "vegetarian", "vegan", "keto", "paleo", "gluten_free"]),
  injuries: z.array(z.enum(["none", "achilles", "knee_pain", "back_pain", "shoulder_injury", "other"])).min(1, "Select at least one option"),
});

export const weightLogSchema = z.object({
  weight_kg: z.number().min(20).max(500),
  date: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const profileUpdateSchema = z.object({
  age: z.number().min(13).max(120).optional(),
  gender: z.enum(["male", "female"]).optional(),
  height_cm: z.number().min(50).max(300).optional(),
  current_weight_kg: z.number().min(20).max(500).optional(),
  goal_weight_kg: z.number().min(20).max(500).optional(),
  activity_level: z.enum(["sedentary", "lightly_active", "moderately_active", "very_active"]).optional(),
  fitness_level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  workout_days_per_week: z.number().min(1).max(7).optional(),
  fitness_goal: z.enum(["lose_fat", "build_muscle", "general_fitness", "athletic_performance", "endurance"]).optional(),
  diet_preference: z.enum(["none", "high_protein", "vegetarian", "vegan", "keto", "paleo", "gluten_free"]).optional(),
});

export const aiWorkoutRequestSchema = z.object({
  age: z.number().min(13).max(120),
  gender: z.enum(["male", "female"]),
  height_cm: z.number().min(50).max(300),
  current_weight_kg: z.number().min(20).max(500),
  goal_weight_kg: z.number().min(20).max(500),
  activity_level: z.enum(["sedentary", "lightly_active", "moderately_active", "very_active"]),
  fitness_level: z.enum(["beginner", "intermediate", "advanced"]),
  workout_days_per_week: z.number().min(1).max(7),
  fitness_goal: z.enum(["lose_fat", "build_muscle", "general_fitness", "athletic_performance", "endurance"]),
  equipment: z.array(z.string()),
  injuries: z.array(z.string()),
  target_calories: z.number().optional(),
});

export const aiMealRequestSchema = z.object({
  age: z.number().min(13).max(120),
  gender: z.enum(["male", "female"]),
  current_weight_kg: z.number().min(20).max(500),
  goal_weight_kg: z.number().min(20).max(500),
  diet_preference: z.enum(["none", "high_protein", "vegetarian", "vegan", "keto", "paleo", "gluten_free"]),
  fitness_goal: z.enum(["lose_fat", "build_muscle", "general_fitness", "athletic_performance", "endurance"]),
  target_calories: z.number(),
  target_protein_g: z.number(),
  target_carbs_g: z.number(),
  target_fat_g: z.number(),
});

export const aiGroceryRequestSchema = z.object({
  meal_plan_data: z.any(),
  diet_preference: z.string(),
});

export const settingsUpdateSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  email_notifications: z.boolean().optional(),
});

export const createCheckoutSchema = z.object({
  priceId: z.string().min(1),
  successUrl: z.string().optional(),
  cancelUrl: z.string().optional(),
});