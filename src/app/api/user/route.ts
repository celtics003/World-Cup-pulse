import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Get profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    // Get subscription
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .single();

    // Get settings
    const { data: settings } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", user.id)
      .single();

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        email_confirmed: user.email_confirmed_at,
        created_at: user.created_at,
        profile,
        subscription,
        settings,
      },
    });
  } catch (error) {
    console.error("Get user error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { profile, settings } = body;

    if (profile) {
      const { error: profileError } = await supabase
        .from("profiles")
        .update(profile)
        .eq("user_id", user.id);

      if (profileError) {
        return NextResponse.json(
          { success: false, error: profileError.message },
          { status: 400 }
        );
      }
    }

    if (settings) {
      const { error: settingsError } = await supabase
        .from("user_settings")
        .update(settings)
        .eq("user_id", user.id);

      if (settingsError) {
        return NextResponse.json(
          { success: false, error: settingsError.message },
          { status: 400 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Delete user data from all tables
    await supabase.from("profiles").delete().eq("user_id", user.id);
    await supabase.from("subscriptions").delete().eq("user_id", user.id);
    await supabase.from("usage_tracking").delete().eq("user_id", user.id);
    await supabase.from("workout_plans").delete().eq("user_id", user.id);
    await supabase.from("meal_plans").delete().eq("user_id", user.id);
    await supabase.from("grocery_lists").delete().eq("user_id", user.id);
    await supabase.from("weight_logs").delete().eq("user_id", user.id);
    await supabase.from("user_settings").delete().eq("user_id", user.id);

    // Delete the auth user
    const { error } = await supabase.auth.admin.deleteUser(user.id);
    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: "Account deleted" });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}