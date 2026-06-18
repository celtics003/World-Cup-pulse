# FitCoach AI Pro — Deployment Guide

## Prerequisites

You'll need accounts for:
- [Vercel](https://vercel.com) (hosting)
- [Supabase](https://supabase.com) (database & auth)
- [Stripe](https://stripe.com) (payments)
- [Anthropic](https://anthropic.com) (Claude AI)

---

## 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in the Supabase dashboard
3. Run the migration files in order:
   - Copy contents from `supabase/migrations/00001_initial_schema.sql`
   - Paste into SQL Editor and run
   - Then run `supabase/migrations/00002_functions.sql`
4. Enable **Auth** > **Providers** > Email and Google
5. Go to **Project Settings** > **API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `Anon Public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `Service Role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret!)

## 2. Stripe Setup

1. Create a [Stripe account](https://stripe.com) (or use test mode)
2. Go to **Products** and create two products:

   **FitCoach Premium — $4.99/month**
   - Name: `FitCoach Premium`
   - Pricing: Recurring, $4.99/month
   
   **FitCoach Pro — $9.99/month**
   - Name: `FitCoach Pro`
   - Pricing: Recurring, $9.99/month

3. Copy the **Price IDs** (starts with `price_`) from each product
4. Get API keys from **Developers** > **API Keys**:
   - `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `Secret key` → `STRIPE_SECRET_KEY`

## 3. Environment Variables

Create a `.env.local` file with all values (see `.env.local.example`):

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
ANTHROPIC_API_KEY=your_anthropic_api_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_... (set after configuring webhook)
STRIPE_PREMIUM_PRICE_ID=price_premium_id_from_stripe
STRIPE_PRO_PRICE_ID=price_pro_id_from_stripe
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NEXT_PUBLIC_APP_NAME=FitCoach AI Pro
```

## 4. Vercel Deployment

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com) and import the GitHub repo
3. Vercel auto-detects Next.js — the `vercel.json` config is already set
4. Add all environment variables from step 3 in Vercel's dashboard
5. Click **Deploy**

## 5. Stripe Webhook Configuration

After deploying:

1. In Stripe Dashboard, go to **Developers** > **Webhooks**
2. Click **Add endpoint**
3. URL: `https://your-domain.vercel.app/api/webhooks/stripe`
4. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
5. Copy the **Signing secret** (starts with `whsec_`)
6. Set it as `STRIPE_WEBHOOK_SECRET` in Vercel environment variables
7. Redeploy or the new env var takes effect on next deploy

## 6. Post-Deployment Verification

1. Visit `https://your-domain.vercel.app` — landing page loads
2. Sign up with email — email confirmation sent (if enabled)
3. Sign up with Google — OAuth flow works
4. Navigate to dashboard — profile setup form shows
5. Generate a workout — AI generates and saves
6. Generate a meal plan — nutrition plan created
7. Go to `/pricing` — upgrade to Premium or Pro
8. Checkout redirects to Stripe, payment processes
9. After payment, subscription updates in database
10. Visit `/success` — confirmation page shows

## 7. Local Development

```bash
# Clone the repo
git clone <your-repo-url>
cd fitcoach-ai-pro

# Install dependencies
npm install

# Copy and fill in environment variables
cp .env.local.example .env.local

# Run the dev server
npm run dev
```

## 8. Production Build

```bash
npm run build
npm start
```

The build has been verified to compile successfully with zero TypeScript errors.