import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/server";
import { generateGroceryList } from "@/lib/ai/anthropic";
import { checkUsageLimit, incrementUsage } from "@/lib/utils/usage";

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

    const usage = await checkUsageLimit(user.id, "grocery");
    if (!usage.allowed) {
      return NextResponse.json(
        { success: false, error: "You've reached your monthly AI coaching limit.", limitReached: true, used: usage.used, limit: usage.limit },
        { status: 403 }
      );
    }

    const { meal_plan_id, diet_preference } = await request.json();

    // Fetch the meal plan data
    const { data: mealPlan } = await supabase
      .from("meal_plans")
      .select("data")
      .eq("id", meal_plan_id)
      .single();

    if (!mealPlan) {
      return NextResponse.json(
        { success: false, error: "Meal plan not found" },
        { status: 404 }
      );
    }

    const groceryData = await generateGroceryList(mealPlan.data, diet_preference || "none");

    const { data: list } = await supabase
      .from("grocery_lists")
      .insert({
        user_id: user.id,
        title: "Weekly Grocery List",
        data: groceryData,
        is_saved: false,
      })
      .select()
      .single();

    await incrementUsage(user.id, "grocery");

    return NextResponse.json({
      success: true,
      data: { list: list || { id: crypto.randomUUID(), data: groceryData }, usage: { used: usage.used + 1, limit: usage.limit } },
    });
  } catch (error) {
    console.error("Grocery list generation error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate grocery list. Please try again." },
      { status: 500 }
    );
  }
}