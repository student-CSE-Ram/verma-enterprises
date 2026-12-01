# Pradeep Verma Interiors — Business Portfolio & Enquiry Website

A modern, responsive business portfolio website for **Pradeep Verma — False Ceiling & Interior Contractor** (Dehradun & Uttarakhand), built with **React**, **Vite**, **Tailwind CSS**, **Lucide React**, **Framer Motion**, and **Supabase**.

---

## Key Features

- **Architectural Editorial Design**: Warm ivory, travertine stone, deep charcoal, and muted brass visual language tailored for residential, hospitality, retail, and institutional interior contracting.
- **Dynamic No-Code Portfolio & Social Links (Owner Studio)**:
  - Stored in Supabase `public.projects` and `public.site_settings` with photo uploads via Supabase Storage (`project-images` bucket).
  - Kept private from public visitors (no visible admin link in navigation/footer) — open privately via `/#owner` (or `Ctrl + Shift + O` / `Cmd + Shift + O`).
  - Add, edit, publish/hide, reorder, or delete portfolio projects, upload photos straight from phone or desktop, and edit Phone, WhatsApp, Email, Google Maps, Facebook, Instagram, YouTube, and LinkedIn links without code changes.
- **Excel (`.xlsx`) & CSV (`.csv`) Export**:
  - Inside Owner Studio, customer enquiries and portfolio projects can be exported cleanly as formatted **Excel (`.xlsx`)** workbooks or **UTF-8 BOM CSV (`.csv`)** files (properly handling Indian Rupee `₹` characters and spreadsheet formula-injection protection).
- **Privacy-First Customer Enquiries**:
  - Public visitors can submit enquiries (`INSERT` only via Row Level Security).
  - Anonymous visitors cannot `SELECT`, `UPDATE`, or `DELETE` stored customer enquiries.
  - Only an authenticated owner account can read enquiries or modify projects.

---

## Project Structure

```text
├── public/
│   └── images/                  # Local architectural interior & ceiling photographs
├── src/
│   ├── components/
│   │   ├── About.jsx
│   │   ├── ContactForm.jsx
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   ├── Navbar.jsx
│   │   ├── OwnerPortalModal.jsx # Authenticated Owner Studio (Projects CRUD + Excel/CSV Export)
│   │   ├── Portfolio.jsx
│   │   ├── Services.jsx
│   │   └── WhyChooseUs.jsx
│   ├── data/
│   │   ├── projects.js          # Starter portfolio projects (fallback before DB connection)
│   │   ├── services.js          # Service offerings
│   │   └── siteConfig.js        # Business location, optional verified phone/WhatsApp/email
│   ├── lib/
│   │   ├── exportUtils.js       # Excel (.xlsx) and UTF-8 CSV exporters
│   │   └── supabase.js          # Reusable Supabase client, auth, projects & enquiries helpers
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── supabase/
│   └── migrations/
│       └── create_enquiries.sql # Tables (enquiries, projects), Storage bucket & RLS policies
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create `.env.local`**

   Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   Fill in your Supabase credentials (instructions below).

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Build for production**

   ```bash
   npm run build
   npm run preview
   ```

---

## Supabase Setup Guide

### 1. Create a Supabase Project
1. Sign in to [supabase.com](https://supabase.com) and click **New Project**.
2. Choose an organization, name the project (e.g. `pradeep-verma-interiors`), set a strong database password, and select a nearby region (e.g. Mumbai `ap-south-1`).

### 2. Run the SQL Migration
1. Open **SQL Editor** in your Supabase project dashboard.
2. Copy the entire contents of `supabase/migrations/create_enquiries.sql` and run it.
3. This single script configures:
   - `public.enquiries` with `INSERT`-only access for public visitors and `SELECT` access restricted to authenticated users.
   - `public.projects` seeded with your 12 initial verified projects, public `SELECT` for published items, and full management for authenticated users.
   - `project-images` public Storage bucket (max 5 MB JPG/PNG/WebP/AVIF) with authenticated upload/update/delete policies.

### 3. Create Your Owner Login (For Adding Projects & Exporting Enquiries)
1. In your Supabase Dashboard, go to **Authentication -> Users**.
2. Click **Add user -> Create new user**, enter the business owner’s email and a strong password, and leave **Auto Confirm User** checked.
3. Optionally disable public sign-ups under **Authentication -> Sign In / Providers -> Allow new users to sign up (OFF)** so only accounts you create can sign into **Owner Studio**.

### 4. Get Your Project URL & Publishable Key
1. Go to **Project Settings -> API** (or **Data API / API Keys**).
2. Copy:
   - **Project URL** -> set as `VITE_SUPABASE_URL`
   - **Publishable key** (or legacy `anon` public key) -> set as `VITE_SUPABASE_PUBLISHABLE_KEY`
3. **Never** place the `service_role` / secret key in frontend `.env` files or client code.

---

## Using Owner Studio (Private — No Code Required)

1. Open your website and add **`/#owner`** to the URL (for example `https://your-site.vercel.app/#owner` or `http://localhost:5173/#owner`), or press **`Ctrl + Shift + O`** (`Cmd + Shift + O` on Mac).
2. Sign in using the email and password created in **Supabase Authentication -> Users**.
3. **Add or Edit Projects**:
   - Click **Add New Project**, enter the project name, location, category, scope, description, and upload a photo from your phone or computer.
   - Click **Publish Project** — it appears immediately in the live **Projects** section and category filters.
4. **View & Export Enquiries**:
   - Switch to **Customer Enquiries**, filter/search if needed, and click **Export Excel (.xlsx)** or **Export CSV (.csv)**.
5. **Edit Phone, WhatsApp & Social Links**:
   - Switch to **Connect & Socials** to update your phone number, WhatsApp number, email, Google Maps link, Facebook, Instagram, YouTube, and LinkedIn URLs anytime.

---

## Adding Verified Contact Details

- Edit `src/data/siteConfig.js` to populate `phone`, `whatsappNumber`, `email`, or `socialLinks` once verified business details are ready. When `whatsappNumber` or `phone` is set, Call and WhatsApp buttons appear automatically in the Contact section and Footer.

---

## Deploying to Vercel

1. Push this repository to **GitHub**.
2. Go to [vercel.com](https://vercel.com), click **Add New -> Project**, and import your GitHub repository.
3. Vercel automatically detects **Vite** (configured via `vercel.json`):
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
5. Click **Deploy**.
