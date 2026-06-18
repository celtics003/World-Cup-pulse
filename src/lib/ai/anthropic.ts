import Anthropic from "@anthropic-ai/sdk";
import type {
  WorkoutPlanData,
  MealPlanData,
  GroceryListData,
  OnboardingData,
  CalorieResult,
  MacroResult,
} from "@/types";

let anthropic: Anthropic | null = null;

function getAnthropic(): Anthropic {
  if (!anthropic) {
    anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || "",
    });
  }
  return anthropic;
}

export async function generateWorkoutPlan(data: OnboardingData): Promise<WorkoutPlanData> {
  const client = getAnthropic();

  const injuryGuidance = getInjuryGuidance(data.injuries);

  const prompt = `You are an elite certified strength coach and physical therapist. Generate a personalized ${data.workout_days_per_week}-day-per-week training plan.

CLIENT PROFILE:
- Age: ${data.age}
- Gender: ${data.gender}
- Height: ${data.height_cm} cm
- Current Weight: ${data.current_weight_kg} kg
- Goal Weight: ${data.goal_weight_kg} kg
- Activity Level: ${data.activity_level.replace(/_/g, " ")}
- Fitness Level: ${data.fitness_level}
- Goal: ${data.fitness_goal.replace(/_/g, " ")}
- Equipment Available: ${data.equipment.join(", ")}
- Workout Days Per Week: ${data.workout_days_per_week}

INJURY RESTRICTIONS:
${injuryGuidance}

REQUIREMENTS:
- Respect all injuries and avoid dangerous exercises
- Include a proper warmup routine
- Include a cooldown routine
- Include mobility work
- Include a progression plan over 4 weeks
- Include cardio recommendations
- Include exact rest periods
- Include exact sets and reps
- Create a weekly schedule for ${data.workout_days_per_week} days

OUTPUT FORMAT (respond with valid JSON only, no markdown):
{
  "weekly_schedule": [
    {
      "day": "Day 1",
      "focus": "Upper Body Push",
      "exercises": [
        { "name": "Exercise Name", "sets": 3, "reps": "8-12", "rest": "60-90s", "notes": "optional" }
      ]
    }
  ],
  "warmup_routine": "Description of warmup...",
  "cooldown_routine": "Description of cooldown...",
  "mobility_work": "Mobility exercises...",
  "progression_plan": "How to progress over 4 weeks...",
  "cardio_recommendations": "Cardio guidance...",
  "notes": "Additional notes..."
}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    temperature: 0.7,
    system: "You are an elite certified strength coach and physical therapist. Generate detailed, safe, effective workout plans. Always respond with valid JSON only, no markdown formatting.",
    messages: [{ role: "user", content: prompt }],
  });

  const textContent = response.content[0];
  if (textContent.type !== "text") {
    throw new Error("Unexpected response type from Anthropic");
  }

  const cleaned = textContent.text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
  return JSON.parse(cleaned) as WorkoutPlanData;
}

export async function generateMealPlan(
  data: OnboardingData,
  macros: MacroResult
): Promise<MealPlanData> {
  const client = getAnthropic();

  const prompt = `You are an elite certified nutritionist. Generate a 7-day meal plan.

CLIENT PROFILE:
- Age: ${data.age}
- Gender: ${data.gender}
- Current Weight: ${data.current_weight_kg} kg
- Goal Weight: ${data.goal_weight_kg} kg
- Goal: ${data.fitness_goal.replace(/_/g, " ")}
- Diet Preference: ${data.diet_preference.replace(/_/g, " ")}

TARGET NUTRITION (daily):
- Calories: ${macros.calories}
- Protein: ${macros.protein_g}g
- Carbs: ${macros.carbs_g}g
- Fat: ${macros.fat_g}g

REQUIREMENTS:
- Match calorie target closely
- Match macro targets closely
- Respect dietary restrictions (${data.diet_preference.replace(/_/g, " ")})
- Include portion sizes
- Include all meals: breakfast, snack, lunch, snack, dinner
- Realistic, everyday foods

OUTPUT FORMAT (respond with valid JSON only, no markdown):
{
  "daily_plans": [
    {
      "day": "Monday",
      "breakfast": { "name": "Meal Name", "portion": "Portion size", "calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0 },
      "snack1": { ... },
      "lunch": { ... },
      "snack2": { ... },
      "dinner": { ... },
      "total": { "calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0 }
    }
  ],
  "total_daily_nutrition": { "calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0 }
}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    temperature: 0.7,
    system: "You are an elite certified nutritionist. Generate detailed, accurate meal plans. Always respond with valid JSON only, no markdown formatting.",
    messages: [{ role: "user", content: prompt }],
  });

  const textContent = response.content[0];
  if (textContent.type !== "text") {
    throw new Error("Unexpected response type from Anthropic");
  }

  const cleaned = textContent.text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
  return JSON.parse(cleaned) as MealPlanData;
}

export async function generateGroceryList(
  mealPlanData: MealPlanData,
  dietPreference: string
): Promise<GroceryListData> {
  const client = getAnthropic();

  const prompt = `You are a professional meal prep chef. Generate a comprehensive weekly grocery list based on this 7-day meal plan.

MEAL PLAN:
${JSON.stringify(mealPlanData, null, 2)}

DIET PREFERENCE: ${dietPreference.replace(/_/g, " ")}

REQUIREMENTS:
- Organize by category
- Calculate quantities for the entire week
- Be specific with amounts (e.g., "2 lbs", "3 cups", "4 pieces")
- Include common pantry staples

OUTPUT FORMAT (respond with valid JSON only, no markdown):
{
  "protein": [{ "name": "Item", "quantity": "Amount", "notes": "optional" }],
  "vegetables": [...],
  "fruit": [...],
  "carbohydrates": [...],
  "healthy_fats": [...],
  "seasonings": [...],
  "notes": "Any prep notes or tips"
}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    temperature: 0.5,
    system: "You are a professional meal prep chef. Generate detailed, practical grocery lists. Always respond with valid JSON only, no markdown formatting.",
    messages: [{ role: "user", content: prompt }],
  });

  const textContent = response.content[0];
  if (textContent.type !== "text") {
    throw new Error("Unexpected response type from Anthropic");
  }

  const cleaned = textContent.text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
  return JSON.parse(cleaned) as GroceryListData;
}

function getInjuryGuidance(injuries: string[]): string {
  if (injuries.includes("none")) return "No injuries to account for.";

  const guidance: string[] = [];
  if (injuries.includes("achilles")) {
    guidance.push("- ACHILLES INJURY: AVOID running, sprinting, jumping, plyometrics. PRIORITIZE cycling, rowing, upper body strength, core training, calf rehabilitation.");
  }
  if (injuries.includes("knee_pain")) {
    guidance.push("- KNEE PAIN: AVOID deep knee flexion and high impact work. Use low-impact alternatives.");
  }
  if (injuries.includes("back_pain")) {
    guidance.push("- BACK PAIN: AVOID excessive spinal loading. PRIORITIZE core stability exercises.");
  }
  if (injuries.includes("shoulder_injury")) {
    guidance.push("- SHOULDER INJURY: AVOID heavy overhead pressing. PRIORITIZE rehabilitation exercises.");
  }
  if (injuries.includes("other")) {
    guidance.push("- OTHER INJURY: Be conservative. Avoid any exercise that causes pain. Provide alternatives where needed.");
  }
  return guidance.join("\n");
}