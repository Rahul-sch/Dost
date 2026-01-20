# DOST - AI Study Platform

🎓 Your AI study buddy that uses the Socratic method to help you actually learn.

## What is DOST?

DOST (meaning "friend" in Hindi/Urdu) is an AI study companion that:
- **Never does your homework** - Asks guiding questions to help you discover answers
- **Creates adaptive study plans** - Based on your exam dates and confidence levels
- **Reschedules automatically** - When life happens and you miss sessions
- **Checks in like a friend** - Encouragement and accountability

## Tech Stack

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Database**: PostgreSQL (via Prisma)
- **Auth**: Supabase Auth (planned)
- **AI**: Anthropic Claude + Groq (switchable)

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL (local or Supabase)
- AI API keys (Anthropic and/or Groq)

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your API keys
   ```

3. **Setup database**
   ```bash
   # Start PostgreSQL (Docker example)
   docker run --name dost-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
   docker exec -it dost-db psql -U postgres -c "CREATE DATABASE dost;"

   # Run migrations
   npx prisma migrate dev
   ```

4. **Start dev server**
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `ANTHROPIC_API_KEY` | One of | Claude API key |
| `GROQ_API_KEY` | One of | Groq API key |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Supabase anon key |

## Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── (auth)/         # Auth pages (login, signup)
│   ├── (dashboard)/    # Main app pages
│   └── api/            # API routes
├── components/
│   ├── ui/             # shadcn/ui components
│   ├── chat/           # Chat components
│   ├── plans/          # Study plan components
│   └── dashboard/      # Dashboard components
├── lib/
│   ├── ai/             # AI client & prompts
│   ├── scheduler/      # Plan generation
│   └── supabase/       # Auth client
├── hooks/              # React hooks
├── stores/             # Zustand stores
└── types/              # TypeScript types
```

## Commands

```bash
npm run dev       # Start dev server
npm run build     # Build for production
npm run lint      # Run ESLint
npx prisma studio # Open Prisma Studio
```

## Build Schedule

This project follows a 15-day MVP sprint. See `dost-spec/06-BUILD-SCHEDULE.md` for the full plan.

## License

MIT

---

Built with 💜 for students who want to actually learn.
