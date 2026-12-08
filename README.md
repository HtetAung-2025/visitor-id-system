# Visitor ID System - Standalone Project

A standalone Next.js application for creating unique visitor IDs through an interactive personality quiz.

## 📋 Overview

This is an **independent, extracted version** of the Visitor ID (Folder ID) system from the main Poem Generating project. It contains everything needed to run the visitor quiz and ID creation system as a separate application.

## 🎯 Features

- ✅ Interactive 4-category personality quiz
- ✅ Progressive question flow with branching logic
- ✅ Unique ID generation with QR code
- ✅ Flower language assignment based on selections
- ✅ Responsive design (mobile + desktop)
- ✅ Idempotent ID creation (same requestKey = same ID)
- ✅ Local state recovery/persistence

## 📦 What's Included

### Core Files
- **app/id-quiz.ts** - Quiz questions and logic (20 questions)
- **app/page.tsx** - Main quiz UI component
- **app/layout.tsx** - App layout wrapper
- **lib/story-data.mjs** - Category definitions and validation
- **db/schema.ts** - Database schema (visits table)

### API
- **app/api/visits/route.ts** - POST/GET endpoints for visitor management

### Styling
- **app/globals.css** - Global styles
- **app/page.module.css** - Component-specific styles

### Configuration
- **package.json** - Dependencies
- **tsconfig.json** - TypeScript config
- **next.config.ts** - Next.js config

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Navigate to project
cd ~/Desktop/visitor-id-system

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at: **http://localhost:3000**

## Gemini API setup

The visitor result uses Gemini to create a short hanakotoba phrase from the quiz selections. Only the selected quiz profile is sent to Gemini; the visitor's name is not included. Add a Gemini API key to the root `.env.local` file as `GEMINI_API_KEY`. You can optionally set `GEMINI_MODEL`; it defaults to `gemini-3.8-flash`.

Keep API keys server-side, do not prefix them with `NEXT_PUBLIC_`, and restart the development server after changing `.env.local`.

## 💡 Quiz Flow

```
Opening Screen
    ↓
Name Input
    ↓
Motivation Questions (Motivation-1, A, B, or C)
    ↓
Interest Questions (Interest-1, A, or C)
    ↓
Action Questions (Action-1, C)
    ↓
Quality Questions (Quality-1, A, B, or C)
    ↓
Review Screen (shows results)
    ↓
Create Visitor ID (generates unique code + flower language)
    ↓
Display QR Code
```

## 🎨 Categories

### Motivation (原動力) - 8 options
- 探究 (Inquiry)
- 表現 (Expression)
- 感動 (Emotion)
- 変革 (Change)
- 共感 (Empathy)
- 創造 (Creation)
- 貢献 (Contribution)
- 憧れ (Aspiration)

### Interest (興味・関心) - 5 options
- 人・気持ち (People)
- 形・美しさ (Aesthetics)
- 仕組み・構造 (Technology)
- 背景・成り立ち (Story)
- 変化・可能性 (Future)

### Action (思考・行動パターン) - 5 options
- 直感 (Intuitive)
- 分析 (Analytical)
- 慎重 (Observant)
- 相談 (Dialogue)
- 計画 (Structured)

### Quality (持ち味) - 6 options
- 挑戦 (Ideas)
- 柔軟 (Insight)
- 誠実 (Design)
- 継続 (Expression)
- 共感 (Realization)
- 先導 (Refinement)

## 📡 API Endpoints

### Create Visitor ID
```bash
POST /api/visits
Content-Type: application/json

{
  "selections": {
    "motivation": "inquiry",
    "interest": "people",
    "action": "intuitive",
    "quality": "ideas"
  },
  "name": "来場者",
  "requestKey": "uuid-string"
}

Response (200):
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

### Get Visitor Data
```bash
GET /api/visits?code=ABC123XYZ

Response (200):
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

## 🛠️ Development

### Build
```bash
npm run build
```

### Production Start
```bash
npm run start
```

### Linting
```bash
npm run lint
```

### Type Checking
```bash
npm run type-check
```

## 📱 Responsive Design

- ✅ Mobile optimized (< 768px)
- ✅ Tablet friendly (768px - 1024px)
- ✅ Desktop layout (> 1024px)
- ✅ Landscape orientation support

## 🧪 Testing

### Manual Test Flow
1. Open http://localhost:3000
2. Click "はじめる" to start
3. Enter name and proceed
4. Answer all 4 category questions
5. Review results on final screen
6. Click "QRコードを発行する" to create ID
7. ✅ Verify ID code generates

### Test Cases
- Empty name: "次へ" button disabled
- Quiz navigation: "戻る" goes back one step
- Multiple IDs: Each generates unique code
- Idempotency: Same requestKey returns same ID

## 🗄️ Database

Currently uses **in-memory storage** for demo purposes.

### Schema
```typescript
visits {
  id: string (UUID, primary key)
  code: string (unique visitor code)
  creationKey: string (unique, for idempotency)
  selections: JSON (quiz answers)
  revision: integer (default 0)
  visitorName: string (display name)
  hanakotaba: string (flower language result)
  flowers: string (flower names)
  createdAt: string (ISO timestamp)
}
```

### Database
Visitor records are stored in the Supabase `public."visitor_ID"` table. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor, then configure `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local`. Existing SQLite records are not migrated automatically.

## 🔄 State Management

### LocalStorage Keys
- `kakushin:visitor` - Current visitor code
- `kakushin:pending` - In-progress quiz state

### Browser Recovery
Quiz progress auto-saves to localStorage and can be recovered if page is refreshed.

## 🚨 Error Handling

| Error | Message | Status |
|-------|---------|--------|
| Invalid selections | "Invalid selections" | 400 |
| Missing name | "Name is required" | 400 |
| Missing requestKey | "Request key is required" | 400 |
| Visitor not found | "Visitor not found" | 404 |
| Server error | "Failed to create visitor ID" | 500 |

## 📦 Dependencies

### Runtime
- `react` - UI library
- `react-dom` - React DOM
- `next` - React framework
- `@supabase/supabase-js` - Supabase database client

### Dev
- `typescript` - Type safety
- `eslint` - Code linting
- `@types/*` - Type definitions

## 🔒 Security Considerations

- ✅ Supabase secret key stays on the server
- ✅ Input validation on all API endpoints
- ✅ No sensitive data in localStorage
- ✅ Type-safe selections validation

## 📝 File Structure

```
visitor-id-system/
├── app/
│   ├── api/
│   │   └── visits/
│   │       └── route.ts
│   ├── id-quiz.ts
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── page.module.css
├── lib/
│   └── story-data.mjs
├── db/
│   └── schema.ts
├── public/
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

## 🤝 Integration with Main Project

This is a **standalone extraction**. To integrate with the main Poem Generating project:

1. Copy files from this project to the main project (overwrite as needed)
2. Ensure API endpoints are compatible
3. Coordinate on database schema changes
4. Keep story-data.mjs in sync between projects

## 📚 Documentation

- **README.md** (this file) - Project overview
- **app/id-quiz.ts** - Quiz structure
- **db/schema.ts** - Database schema
- **app/page.tsx** - Main component

## 🐛 Known Limitations

- ✗ Existing SQLite records need to be migrated manually
- ✗ No authentication/admin features

## 🚀 Future Enhancements

- [ ] Admin dashboard
- [ ] Analytics/reporting
- [ ] Multi-language support
- [ ] Email notifications
- [ ] Dark mode

## 📞 Support

For issues or questions:
1. Check README-VISITOR-ID.md in original project
2. See TESTING-VISITOR-ID.md for test scenarios
3. Review HANDOFF-GUIDE.md for integration guidance

## 📄 License

Same as original Poem Generating project

## 🔗 Related Projects

- **Main Project:** `/Users/htetaung/Documents/poem_generating`
- **Student ID System:** See original project (separate system)
- **Second Chapter System:** See original project (separate system)

---

**Created:** 2026-12-08
**Status:** ✅ Standalone & Ready to Use
**Version:** 1.0.0
