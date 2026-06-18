import type { ActivityLevel } from "@/types";

export const activityMultiplier: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

export const activityLabels: Record<ActivityLevel, string> = {
  sedentary: "Sedentary",
  lightly_active: "Lightly Active",
  moderately_active: "Moderately Active",
  very_active: "Very Active",
};

export const fitnessLevelLabels: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const goalLabels: Record<string, string> = {
  lose_fat: "Lose Fat",
  build_muscle: "Build Muscle",
  general_fitness: "General Fitness",
  athletic_performance: "Athletic Performance",
  endurance: "Endurance",
};

export const equipmentLabels: Record<string, string> = {
  bodyweight: "Bodyweight Only",
  resistance_bands: "Resistance Bands",
  dumbbells: "Dumbbells",
  home_gym: "Home Gym",
  full_gym: "Full Gym",
};

export const dietLabels: Record<string, string> = {
  none: "No Preference",
  high_protein: "High Protein",
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  keto: "Keto",
  paleo: "Paleo",
  gluten_free: "Gluten Free",
};

export const injuryLabels: Record<string, string> = {
  none: "None",
  achilles: "Achilles Injury",
  knee_pain: "Knee Pain",
  back_pain: "Back Pain",
  shoulder_injury: "Shoulder Injury",
  other: "Other",
};

export const SUBSCRIPTION_LIMITS = {
  free: { generations: 3 },
  premium: { generations: 50 },
  pro: { generations: Infinity },
} as const;

export const SUBSCRIPTION_PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    priceLabel: "$0",
    interval: "month" as const,
    description: "Get started with basic fitness tracking",
    features: [
      "3 AI generations per month",
      "Basic calorie calculator",
      "Basic macro calculator",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    id: "premium",
    name: "Premium",
    price: 4.99,
    priceLabel: "$4.99",
    interval: "month" as const,
    description: "Full AI coaching experience",
    features: [
      "50 AI generations per month",
      "Personalized workout plans",
      "Custom meal plans",
      "AI grocery lists",
      "Save & export plans",
      "PDF exports",
      "Progress tracking",
    ],
    cta: "Upgrade to Premium",
    highlighted: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: 9.99,
    priceLabel: "$9.99",
    interval: "month" as const,
    description: "Unlimited AI coaching power",
    features: [
      "Unlimited AI generations",
      "Priority AI processing",
      "Advanced analytics",
      "Unlimited saved plans",
      "All future premium features",
    ],
    cta: "Upgrade to Pro",
    highlighted: false,
  },
] as const;

export const WORKOUT_DAYS_OPTIONS = [
  { value: 3, label: "3 Days" },
  { value: 4, label: "4 Days" },
  { value: 5, label: "5 Days" },
  { value: 6, label: "6 Days" },
];