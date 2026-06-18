import { NextResponse } from "next/server";
import { createClient } from "@/lib/db/server";
import { createCheckoutSession, createPortalSession, createCustomer } from "@/lib/stripe/server";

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

    const body = await request.json();
    const { price_id, success_url, cancel_url } = body;

    if (!price_id) {
      return NextResponse.json(
        { success: false, error: "Price ID is required" },
        { status: 400 }
      );
    }

    // Get or create Stripe customer
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .single();

    let customerId = subscription?.stripe_customer_id || null;

    if (!customerId) {
      const customer = await createCustomer(user.email!, user.id);
      customerId = customer.id;
      await supabase
        .from("subscriptions")
        .update({ stripe_customer_id: customerId })
        .eq("user_id", user.id);
    }

    const session = await createCheckoutSession(
      customerId,
      price_id,
      user.id,
      success_url || `${process.env.NEXT_PUBLIC_APP_URL}/success`,
      cancel_url || `${process.env.NEXT_PUBLIC_APP_URL}/pricing`
    );

    return NextResponse.json({
      success: true,
      data: { url: session.url },
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}