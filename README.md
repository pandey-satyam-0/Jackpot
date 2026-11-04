# 🎰 Golden Vegas Jackpot Slot Machine

A luxury casino slot machine web application featuring 3D cylinder barrel reels, authentic physics with mechanical bounce-back, synthesized Web Audio sound effects, and a **live Supabase PostgreSQL backend** with Realtime WebSocket multiplayer leaderboards and live win tickers.

---

## 🚀 Quick Deploy to Vercel

### Step 1: Push to GitHub

Initialize and push this project to your GitHub account:

```bash
git remote add origin https://github.com/YOUR_USERNAME/golden-vegas-jackpot.git
git branch -M main
git push -u origin main
```

---

### Step 2: Setup Database on Supabase

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard) and open your project.
2. Navigate to the **SQL Editor** tab.
3. Open the [`supabase_setup.sql`](./supabase_setup.sql) file from this repository, copy the entire SQL script, paste it into the Supabase editor, and click **Run**.
4. Go to **Project Settings -> API** in Supabase and copy:
   - **Project URL**
   - **anon / public key**

---

### Step 3: Deploy on Vercel

1. Log in to [Vercel](https://vercel.com) and click **"Add New..." -> "Project"**.
2. Select your `golden-vegas-jackpot` repository from GitHub.
3. Under **Environment Variables**, add the two keys from Supabase:
   - `SUPABASE_URL`: `https://your-project-id.supabase.co`
   - `SUPABASE_ANON_KEY`: `your-supabase-anon-key`
4. Click **Deploy**!

Vercel will deploy the site with a live URL (e.g. `https://golden-vegas-jackpot.vercel.app`). The serverless endpoint at `/api/env` will automatically inject the Supabase credentials securely to your frontend!

---

## 🛠 Local Development & Testing

You can run the project locally using Python or Node:

```bash
# Using Python:
python -m http.server 8080

# Using Node:
npx serve .
```

Open `http://localhost:8080` in your browser.

To configure credentials locally, copy `.env.example` to `.env` or edit `env.js`:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

---

## 🎮 Features

- **Golden 3-Tier Cabinet**: Authentic Vegas design with flashing marquee and 3D red SPIN button.
- **Interactive Lever**: Click or pull the 3D right-side lever with authentic mechanical sound.
- **Flawless Reel Physics**: Continuous rotation and elastic overshoot bounce without visual jump/teleportation.
- **Multiplayer Realtime Sync**:
  - **Live Global Leaderboard**: Top 10 high rollers worldwide synced live via WebSockets.
  - **Live Win Ticker**: Realtime broadcast ticker showing big wins from players across the globe.
- **Hybrid Offline/Online Engine**: Seamlessly falls back to `localStorage` when offline or disconnected.
- **Web Audio API**: 100% self-contained synthesized audio (lever ratchet, reel clicks, stopping thuds, win fanfares, and cascading coin sounds).
- **Cheat / Test Button**: Click `⚡ Test 7-7-7` to instantly test the Grand Jackpot celebration with full-screen gold coin and confetti shower!
