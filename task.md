# Venture School v2 Migration Tasks

## Setup & Foundation
- [x] Initialize Next.js project (App Router, Tailwind, TS)
- [x] Install dependencies (Clerk, Supabase, Framer Motion, Lucide, Zod)
- [x] Setup `.env.local` template
- [x] Configure Tailwind & global CSS to match exact UI clone

## Database & Authentication (Backend)
- [x] Set up Supabase Client (`src/lib/db/supabase.ts`)
- [x] Implement robust Clerk Middleware
- [x] Create API route skeletons with Zod validation
- [x] Copy UI components from original codebase

## Frontend Migration (UI Cloning)
- [x] Clone Welcome Screen / Routing
- [x] Clone Formal Applicant Flow (1000% Exact Replication)
- [x] Clone Admin Dashboard
- [/] Clone Syllabus & Workbooks
- [ ] Clone Venture Builder Dashboard
- [ ] Clone Pitch Module
- [ ] Clone Community Feed

## AI Integration
- [ ] Set up Vercel AI SDK (Gemini / Groq)
- [ ] Migrate AI Idea Generator Prompt
- [ ] Migrate AI Co-Founder Chat
- [ ] Migrate Pitch Deck Generator Logic

## Final Polish
- [ ] Security audit (CSP headers, robust validation)
- [ ] End-to-end testing of workflows
