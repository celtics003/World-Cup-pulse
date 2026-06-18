// ============================================================
// Database Types
// ============================================================

export interface Profile {
  id: string;
  user_id: string;
  age: number | null;
  gender: "male" | "female" | null;
  height_cm: number | null;
  current_weight_kg: number | null;
  goal_weight_kg: number | null;
  target_date: string | null;
  activity_level: ActivityLevel | null;
  fitness_level: FitnessLevel | null;
  workout_days_per_week: number | null;
  fitness_goal: FitnessGoal | null;
  equipment: Equipment[] | null;
  diet_preference: DietPreference | null;
  injuries: Injury[] | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface UsageTracking {
  id: string;
  user_id: string;
  billing_cycle_start: string;
  billing_cycle_end: string;
  workout_generations: number;
  meal_generations: number;
  grocery_generations: number;
  total_generations: number;
}

export interface WorkoutPlan {
  id: string;
  user_id: string;
  title: string;
  data: WorkoutPlanData;
  is_saved: boolean;
  created_at: string;
  updated_at: string;
}

export interface MealPlan {
  id: string;
  user_id: string;
  title: string;
  data: MealPlanData;
  is_saved: boolean;
  created_at: string;
  updated_at: string;
}

export interface GroceryList {
  id: string;
  user_id: string;
  title: string;
  data: GroceryListData;
  is_saved: boolean;
  created_at: string;
  updated_at: string;
}

export interface WeightLog {
  id: string;
  user_id: string;
  weight_kg: number;
  date: string;
  notes: string | null;
  created_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: "light" | "dark" | "system";
  email_notifications: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================
// Domain Types
// ============================================================

export type ActivityLevel = "sedentary" | "lightly_active" | "moderately_active" | "very_active";

export type FitnessLevel = "beginner" | "intermediate" | "advanced";

export type FitnessGoal = "lose_fat" | "build_muscle" | "general_fitness" | "athletic_performance" | "endurance";

export type Equipment = "bodyweight" | "resistance_bands" | "dumbbells" | "home_gym" | "full_gym";

export type DietPreference = "none" | "high_protein" | "vegetarian" | "vegan" | "keto" | "paleo" | "gluten_free";

export type Injury = "none" | "achilles" | "knee_pain" | "back_pain" | "shoulder_injury" | "other";

export type SubscriptionPlan = "free" | "premium" | "pro";

export type SubscriptionStatus = "active" | "canceled" | "past_due" | "incomplete" | "trialing" | "incomplete_expired" | "unpaid";

export type Gender = "male" | "female";

// ============================================================
// Onboarding Form Types
// ============================================================

export interface OnboardingData {
  age: number;
  gender: Gender;
  height_cm: number;
  current_weight_kg: number;
  goal_weight_kg: number;
  target_date: string;
  activity_level: ActivityLevel;
  fitness_level: FitnessLevel;
  workout_days_per_week: number;
  fitness_goal: FitnessGoal;
  equipment: Equipment[];
  diet_preference: DietPreference;
  injuries: Injury[];
}

// ============================================================
// Calculator Types
// ============================================================

export interface CalorieResult {
  bmr: number;
  tdee: number;
  weight_loss_calories: number;
  maintenance_calories: number;
  muscle_gain_calories: number;
}

export interface MacroResult {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  water_ml: number;
}

// ============================================================
// AI Generation Types
// ============================================================

export interface WorkoutPlanData {
  weekly_schedule: WorkoutDay[];
  warmup_routine: string;
  cooldown_routine: string;
  mobility_work: string;
  progression_plan: string;
  cardio_recommendations: string;
  notes: string;
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  notes?: string;
}

export interface MealPlanData {
  daily_plans: DayMeal[];
  total_daily_nutrition: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
}

export interface DayMeal {
  day: string;
  breakfast: MealEntry;
  snack1: MealEntry;
  lunch: MealEntry;
  snack2: MealEntry;
  dinner: MealEntry;
  total: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
}

export interface MealEntry {
  name: string;
  portion: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface GroceryListData {
  protein: GroceryItem[];
  vegetables: GroceryItem[];
  fruit: GroceryItem[];
  carbohydrates: GroceryItem[];
  healthy_fats: GroceryItem[];
  seasonings: GroceryItem[];
  notes: string;
}

export interface GroceryItem {
  name: string;
  quantity: string;
  notes?: string;
}

// ============================================================
// API Types
// ============================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total?: number;
  page?: number;
  limit?: number;
}

// ============================================================
// Stripe Types
// ============================================================

export interface StripePrice {
  id: string;
  product: string;
  unit_amount: number;
  currency: string;
  interval: "month" | "year";
}

export interface StripeProduct {
  id: string;
  name: string;
  description: string;
  prices: StripePrice[];
}

// ============================================================
// Dashboard Types
// ============================================================

export interface DashboardData {
  profile: Profile;
  subscription: Subscription;
  usage: UsageTracking;
  recent_weight: WeightLog[];
  recent_workouts: WorkoutPlan[];
  recent_meals: MealPlan[];
  weight_progress: WeightLog[];
  streak: number;
}

// ============================================================
// Admin Types
// ============================================================

export interface AdminStats {
  total_users: number;
  total_subscribers: number;
  mrr: number;
  total_revenue: number;
  active_plans: number;
  churn_rate: number;
  plans_generated: number;
  subscriptions_by_plan: {
    free: number;
    premium: number;
    pro: number;
  };
}

export interface AdminUser {
  id: string;
  email?: string;
  created_at: string;
  last_sign_in?: string | null;
  age?: number | null;
  gender?: string | null;
  goal?: string | null;
  onboarding_completed?: boolean;
  subscription?: { plan: string; status: string };
  subscription_plan?: SubscriptionPlan;
  subscription_status?: SubscriptionStatus | null;
  usage?: UsageTracking | null;
}