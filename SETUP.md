# Deen Directory Bangladesh — Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
cd deen-directory
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.local.example .env.local
# Edit .env.local with your actual values
```

### 3. Set Up Supabase

#### Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) → New project
2. Choose a name (e.g. `deen-directory`) and a strong password
3. Select Singapore region (closest to Bangladesh)
4. Wait for project to initialize (~2 minutes)

#### Get Your API Keys
- Dashboard → Settings → API
- Copy: **Project URL** and **anon/public** key → `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Copy: **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret!)

#### Run Database Migrations
Option A — Supabase CLI (recommended):
```bash
npm install -g supabase
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Option B — SQL Editor in Dashboard:
1. Dashboard → SQL Editor
2. Paste and run each migration file in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_seed_locations.sql`
   - `supabase/migrations/004_storage.sql`

#### Enable Google OAuth (optional)
1. Dashboard → Authentication → Providers → Google
2. Add your Google OAuth credentials from [console.cloud.google.com](https://console.cloud.google.com)
3. Callback URL: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`

### 4. Get Mapbox Token
1. Sign up at [mapbox.com](https://mapbox.com)
2. Account → Tokens → Create a token (or use the default public token)
3. Add to `.env.local` as `NEXT_PUBLIC_MAPBOX_TOKEN`

### 5. Run Locally
```bash
npm run dev
# Opens at http://localhost:3000
```

### 6. Create First Super Admin
After signing up at `/register`, run this in Supabase SQL Editor:
```sql
INSERT INTO user_roles (user_id, role)
VALUES ('YOUR_USER_UUID', 'super_admin');
```
Find your UUID in: Dashboard → Authentication → Users

---

## Deploy to Vercel

### One-Click Deploy
1. Push code to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Add all environment variables from `.env.local`
4. Deploy

### Set Supabase Auth Redirect URL
In Supabase Dashboard → Authentication → URL Configuration:
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: `https://your-app.vercel.app/auth/callback`

---

## Project Structure

```
deen-directory/
├── app/                          # Next.js App Router pages
│   ├── (public)/                 # Homepage (route group)
│   ├── admin/                    # Admin dashboard (protected)
│   │   ├── mosques/              # Mosque management
│   │   ├── institutes/           # Institute management
│   │   ├── speakers/             # Speaker management
│   │   ├── submissions/          # Review contributor submissions
│   │   ├── users/                # User & role management
│   │   ├── import/               # CSV/Excel bulk import
│   │   ├── activity-logs/        # Audit trail
│   │   └── settings/             # Platform settings
│   ├── api/                      # REST API routes
│   │   ├── mosques/              # Mosque CRUD
│   │   ├── institutes/           # Institute CRUD
│   │   ├── speakers/             # Speaker CRUD
│   │   ├── search/               # Full-text search
│   │   ├── stats/                # Homepage statistics
│   │   └── import/               # Bulk import endpoint
│   ├── mosques/[div]/[dist]/[slug]/  # Mosque detail pages
│   ├── institutes/[div]/[dist]/[slug]/ # Institute detail pages
│   └── speakers/[slug]/          # Speaker detail pages
├── components/
│   ├── admin/                    # Admin-specific components
│   ├── auth/                     # Login/Register forms
│   ├── common/                   # Shared components
│   ├── layout/                   # Header, Footer
│   ├── maps/                     # Mapbox integration
│   ├── mosques/                  # Mosque card, grid
│   ├── search/                   # Search components
│   ├── speakers/                 # Speaker grid
│   └── ui/                       # shadcn/ui components
├── lib/
│   ├── hooks/                    # React hooks
│   ├── supabase/                 # Supabase clients
│   ├── types/                    # TypeScript types
│   ├── utils/                    # Helper functions
│   └── validations/              # Zod schemas
└── supabase/
    └── migrations/               # SQL migration files
```

---

## User Roles

| Role | Can do |
|------|--------|
| Super Admin | Everything, including manage users and settings |
| Admin | Add/edit/delete mosques, institutes, speakers; approve submissions |
| Editor | Edit existing content; update prayer times and photos |
| Contributor | Submit new records and edits for review |

---

## Bulk Import

Upload CSV or Excel files with mosque/speaker data:
1. Go to `/admin/import`
2. Choose entity type (mosque/speaker)
3. Download the CSV template
4. Fill in your data
5. Upload and preview
6. Import — all imports start as "Draft" for review

---

## Adding New Content

### Via Admin Dashboard
1. Sign in at `/login`
2. Go to `/admin`
3. Click "Add Mosque" / "Add Institute" / "Add Speaker"
4. Fill out the form
5. Set status to "Published" to make it live

### Via Bulk Import
See above section.

### Via Contribution (public users)
Users can submit suggestions at `/contribute` — these go into the pending submissions queue for admin review.
