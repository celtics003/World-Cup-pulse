import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const type = url.searchParams.get("type") || "all";
    const savedOnly = url.searchParams.get("saved") === "true";

    const result: Record<string, unknown[]> = {};

    if (type === "all" || type === "workout") {
      let query = supabase.from("workout_plans").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (savedOnly) query = query.eq("is_saved", true);
      const { data } = await query;
      result.workout_plans = data || [];
    }

    if (type === "all" || type === "meal") {
      let query = supabase.from("meal_plans").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (savedOnly) query = query.eq("is_saved", true);
      const { data } = await query;
      result.meal_plans = data || [];
    }

    if (type === "all" || type === "grocery") {
      let query = supabase.from("grocery_lists").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (savedOnly) query = query.eq("is_saved", true);
      const { data } = await query;
      result.grocery_lists = data || [];
    }

    if (type === "all" || type === "weight") {
      const { data } = await supabase
        .from("weight_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(30);
      result.weight_logs = data || [];
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Get plans error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { table, id, data: updateData } = await request.json();

    if (!table || !id) {
      return NextResponse.json(
        { success: false, error: "Table and id are required" },
        { status: 400 }
      );
    }

    const validTables = ["workout_plans", "meal_plans", "grocery_lists", "weight_logs"];
    if (!validTables.includes(table)) {
      return NextResponse.json(
        { success: false, error: "Invalid table" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from(table)
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update plan error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const table = url.searchParams.get("table");
    const id = url.searchParams.get("id");

    if (!table || !id) {
      return NextResponse.json(
        { success: false, error: "Table and id are required" },
        { status: 400 }
      );
    }

    const validTables = ["workout_plans", "meal_plans", "grocery_lists", "weight_logs"];
    if (!validTables.includes(table)) {
      return NextResponse.json(
        { success: false, error: "Invalid table" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete plan error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}