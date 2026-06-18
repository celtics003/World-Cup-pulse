import Link from "next/link";

export default function SuccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full gradient-bg">
          <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Payment Successful! 🎉</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Thank you for upgrading your FitCoach AI Pro subscription. You now have access to all premium features.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-xl gradient-bg px-8 text-sm font-semibold text-white shadow-lg shadow-primary/25 transition-all hover:scale-105"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/workout"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-8 text-sm font-semibold text-card-foreground transition-all hover:bg-accent"
          >
            Generate a Workout
          </Link>
        </div>
      </div>
    </div>
  );
}