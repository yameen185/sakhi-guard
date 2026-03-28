# SakhiGuard

> A privacy-first AI fitness and self-defense platform designed for adult and menopausal women in traditional households.

---

## Privacy First

**Your camera feed never leaves your browser.** All pose detection runs entirely client-side using MediaPipe. No video, images, or pose data are ever uploaded to any server.

---

## Features

| Feature | Description |
|---|---|
| Ghost Skeleton Tracking | Real-time 2D skeleton overlay using MediaPipe Pose (client-side only) |
| Pose Comparison | Angle-based comparison against target exercises with smoother, more forgiving scoring for beginners |
| Squat Tutorial Screen | Beginner-friendly "How to do a Squat" guide shown before squat training starts |
| AI Health Assistant | Culturally sensitive chat powered by OpenAI + Exa search grounding |
| Private Streak Tracking | Daily streak and session history via localStorage with optional Convex backend sync |
| Bilingual UI | English / Hindi language toggle |
| Elder-Friendly Design | Large fonts, high contrast, simple navigation |

---

## Tech Stack

- **Framework** — Next.js 14 (App Router) + TypeScript
- **Styling** — Tailwind CSS
- **Pose Detection** — MediaPipe Tasks Vision (runs fully in-browser)
- **AI Chat** — OpenAI API
- **Search Grounding** — Exa API
- **Backend (optional)** — Convex (streak sync across devices)

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

```env
OPENAI_API_KEY=your_openai_api_key_here
EXA_API_KEY=your_exa_api_key_here          # optional — enables search grounding

NEXT_PUBLIC_CONVEX_URL=                    # optional — enables cross-device streak sync
```

> The app works fully without Exa or Convex. Streaks are stored in `localStorage` by default.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. (Optional) Start the Convex backend

```bash
npx convex dev
```

---

## Project Structure

```
cursormeow/
├── src/
│   ├── app/
│   │   ├── page.tsx                # Home / landing page
│   │   ├── layout.tsx              # Root layout
│   │   ├── pose-training/          # Live pose detection + training
│   │   ├── assistant/              # AI chat assistant
│   │   ├── dashboard/              # Progress & streak dashboard
│   │   └── api/chat/               # Chat API route (OpenAI + Exa)
│   ├── components/
│   │   ├── Navbar.tsx              # Navigation with language toggle
│   │   ├── PrivacyBanner.tsx       # Privacy assurance banner
│   │   ├── ClientLayout.tsx        # Client-side layout wrapper
│   │   ├── ConvexProvider.tsx      # Convex provider with localStorage fallback
│   │   └── SquatTutorial.tsx       # Beginner squat tutorial shown before training
│   ├── hooks/
│   │   ├── useLanguage.tsx         # i18n context + toggle
│   │   ├── usePoseDetection.ts     # MediaPipe pose detection hook
│   │   └── useStreak.ts            # Streak tracking hook
│   └── lib/
│       ├── i18n.ts                 # Translation loader
│       ├── target-poses.ts         # Exercise pose angle definitions
│       ├── pose-comparison.ts      # Angle-based pose comparison logic with forgiving thresholds
│       ├── movement-tracker.ts     # Phase tracking for movement exercises like jab
│       ├── pose-animation.ts       # Ghost movement animation helpers
│       └── translations/           # EN + HI JSON translation files
└── convex/
    ├── schema.ts                   # Convex database schema
    └── streaks.ts                  # Streak mutations & queries
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## License

Private project. All rights reserved.
