# Quick Start Guide - Visitor ID System

## 🎯 5-Minute Setup

### Step 1: Navigate to Project
```bash
cd ~/Desktop/visitor-id-system
```

### Step 2: Install Dependencies
```bash
npm install
```
*(Takes ~1-2 minutes)*

### Step 3: Start Development Server
```bash
npm run dev
```

### Step 4: Open in Browser
```
http://localhost:3000
```

## ✅ Verify Setup

You should see:
- 🟣 Purple gradient background
- "いくつかの質問から、あなたらしいIDができあがります" heading
- "はじめる" button

## 🧪 Quick Test

1. Click **"はじめる"**
2. Enter name: "テスト" (or anything)
3. Click **"次へ"**
4. Answer all 4 category questions
5. Review results
6. Click **"QRコードを発行する"**
7. ✅ Visitor ID generated!

## 📁 Project Structure

```
.
├── app/              # React components & API routes
│   ├── api/          # API endpoints
│   ├── id-quiz.ts    # Quiz questions
│   ├── page.tsx      # Main page
│   ├── layout.tsx    # Layout
│   └── *.css         # Styling
├── lib/              # Utilities
│   └── story-data.mjs # Categories
├── db/               # Database
│   └── schema.ts     # Schema definitions
├── package.json      # Dependencies
├── tsconfig.json     # TypeScript config
└── README.md         # Full documentation
```

## 🛠️ Common Commands

```bash
# Development
npm run dev           # Start dev server on :3000

# Production
npm run build         # Build for production
npm run start         # Start production server

# Quality
npm run lint          # Run linter
npm run type-check    # Check types

# Testing
npm test              # Run tests (if configured)
```

## 💻 Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

## 🚀 Troubleshooting

### "Cannot find module '@/lib/story-data.mjs'"
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### "Port 3000 already in use"
```bash
# Use different port
npm run dev -- -p 3001
```

### Module not found errors
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📊 Architecture Overview

```
┌─────────────────────────────────┐
│   Visitor ID System (This App)  │
├─────────────────────────────────┤
│                                 │
│  Frontend:                      │
│  - Quiz UI (page.tsx)           │
│  - Quiz Logic (id-quiz.ts)      │
│  - Styling (*.css)              │
│                                 │
│  Backend:                       │
│  - API Routes (api/visits)      │
│  - ID Generation                │
│  - Validation                   │
│                                 │
│  Data:                          │
│  - In-memory storage (demo)     │
│  - Can connect to real DB       │
│                                 │
└─────────────────────────────────┘
```

## 📱 Quiz Categories

The quiz collects 4 selections:

1. **Motivation** (原動力) - What drives you
2. **Interest** (興味・関心) - What interests you
3. **Action** (思考・行動パターン) - How you work
4. **Quality** (持ち味) - Your strengths

Each generates a unique combination = Unique Visitor ID!

## 🔄 Data Flow

```
User clicks "はじめる"
        ↓
Answers 4 category questions
        ↓
Reviews selected traits
        ↓
Clicks "QRコードを発行する"
        ↓
API creates visitor with:
  - Unique code (12 chars)
  - Flower language result
  - Selections stored
        ↓
Display success + QR code
```

## 📋 Quiz Question Tree

**Motivation Branch:**
- motivation-1 → (a, b, c branches)
- motivation-a → (inquiry, expression, creation)
- motivation-b → (emotion, empathy, contribution)
- motivation-c → (change, aspiration)

**Interest Branch:**
- interest-1 → (a, technology, c branches)
- interest-a → (people, aesthetics)
- interest-c → (story, future)

**Action Branch:**
- action-1 → (intuitive, dialogue, c)
- action-c → (analytical, observant, structured)

**Quality Branch:**
- quality-1 → (a, b, c branches)
- quality-a → (ideas, refinement)
- quality-b → (insight, realization)
- quality-c → (design, expression)

## 🎨 UI Components

| Component | Location | Purpose |
|-----------|----------|---------|
| Opening | Hero section | Welcome screen |
| Name Input | Hero section | Get visitor name |
| Quiz Q&A | id-quiz section | Main interaction |
| Results | id-result section | Show traits |
| ID Display | id-result section | Show generated code |

## 🔌 API Usage

### From Frontend (page.tsx)
```typescript
const response = await fetch("/api/visits", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ selections, name, requestKey }),
});
```

### Expected Response
```json
{
  "visit": {
    "id": "uuid",
    "code": "ABC123XYZ",
    "selections": { ... },
    "visitorName": "来場者",
    "hanakotaba": "向日葵と桜の花言葉",
    "flowers": "inquiry, people"
  }
}
```

## ⚡ Performance Tips

- Initial load: ~1-2 seconds
- Quiz response: <100ms
- ID generation: <500ms
- Total flow: ~5-10 minutes per user

## 🔐 Data Storage (Current)

Visitor records are stored in Supabase `public."visitor_ID"`. Run `supabase/schema.sql` in the Supabase SQL Editor and configure `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the root `.env.local` file.

The Supabase secret key is used only by the server API. Existing SQLite records are not migrated automatically.

## 📞 Need Help?

1. Check **README.md** for full docs
2. See **app/id-quiz.ts** for quiz structure
3. Check **app/api/visits/route.ts** for API logic
4. Review **app/page.tsx** for UI implementation

## ✨ Next Steps

After getting comfortable:
1. ✅ Understand the quiz flow
2. ✅ Explore the React component
3. ✅ Check the API endpoint
4. ✅ Integrate with real database
5. ✅ Deploy to production

## 🎉 You're All Set!

Your Visitor ID system is ready. Start creating those IDs!

```bash
npm run dev
# Then open http://localhost:3000
```

---

**Created:** 2026-12-08
**Last Updated:** 2026-12-08
