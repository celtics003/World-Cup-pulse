"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { getStripeClient } from "@/lib/stripe/client";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    description: "Get started with basic fitness tracking.",
    features: ["3 AI generations per month", "Basic calorie calculator", "Basic macro calculator"],
    cta: "Current Plan",
    highlighted: false,
    priceId: null,
  },
  {
    id: "premium",
    name: "Premium",
    price: "$4.99",
    description: "Full AI coaching experience.",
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
    priceId: process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID || "price_premium",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$9.99",
    description: "Unlimited AI coaching power.",
    features: [
      "Unlimited AI generations",
      "Priority AI processing",
      "Advanced analytics",
      "Unlimited saved plans",
      "All future premium features",
    ],
    cta: "Upgrade to Pro",
    highlighted: false,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || "price_pro",
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState("free");
  const [loading, setLoading] = useState<string | null>(null);
  const [user, setUser] = useState<unknown>(null);

  useEffect(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setUser(data.data);
          setCurrentPlan(data.data.subscription?.plan || "free");
        }
      })
      .catch(() => {});
  }, []);

  const handleUpgrade = async (planId: string, priceId: string | null) => {
    if (!priceId) return;
    if (!user) {
      router.push("/login");
      return;
    }
    setLoading(planId);

    try {
      const res = await fetch("/api/subscription/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price_id: priceId,
          success_url: `${window.location.origin}/success`,
          cancel_url: `${window.location.origin}/pricing`,
        }),
      });

      const data = await res.json();
      if (data.success && data.data.url) {
        window.location.href = data.data.url;
      } else {
        toast.error(data.error || "Failed to create checkout");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(null);
    }
  };

  const isLoggedIn = !!user;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg">
              <span className="text-sm font-bold text-white">F</span>
            </div>
            <span className="text-lg font-semibold">FitCoach AI Pro</span>
          </Link>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">Sign In</Link>
                <Link href="/signup" className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow transition-all hover:bg-primary/90">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pt-24 pb-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold tracking-tight">Simple, Transparent Pricing</h1>
            <p className="mt-4 text-lg text-muted-foreground">Choose the plan that fits your fitness journey.</p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {plans.map((plan) => {
              const isCurrent = currentPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border p-8 transition-all ${
                    plan.highlighted
                      ? "border-primary bg-card shadow-apple-lg scale-105"
                      : "border-border bg-card shadow-apple-sm"
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full gradient-bg px-4 py-1 text-xs font-semibold text-white">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">/month</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm">
                        <svg className="h-4 w-4 shrink-0 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleUpgrade(plan.id, plan.priceId)}
                    disabled={isCurrent || loading === plan.id}
                    className={`mt-8 flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                      isCurrent
                        ? "border border-border bg-muted text-muted-foreground cursor-default"
                        : plan.highlighted
                        ? "gradient-bg text-white shadow-lg shadow-primary/25 hover:scale-105"
                        : "border border-border bg-background text-foreground hover:bg-accent"
                    }`}
                  >
                    {loading === plan.id ? "Processing..." : isCurrent ? "Current Plan" : plan.cta}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}