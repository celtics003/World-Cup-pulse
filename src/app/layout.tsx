import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "FitCoach AI Pro — Your AI-Powered Fitness Coach",
    template: "%s | FitCoach AI Pro",
  },
  description:
    "Get personalized AI-generated workout plans, meal plans, and grocery lists. Your intelligent fitness coach powered by AI.",
  keywords: [
    "fitness",
    "AI coach",
    "workout plans",
    "meal plans",
    "grocery list",
    "personal trainer",
  ],
  openGraph: {
    title: "FitCoach AI Pro",
    description: "Your AI-Powered Fitness Coach",
    type: "website",
    siteName: "FitCoach AI Pro",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        <ThemeProvider>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: "12px",
                background: "hsl(var(--card))",
                color: "hsl(var(--card-foreground))",
                border: "1px solid hsl(var(--border))",
                boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
              },
              success: {
                iconTheme: { primary: "#16a34a", secondary: "#fff" },
              },
              error: {
                iconTheme: { primary: "#dc2626", secondary: "#fff" },
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}

function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}