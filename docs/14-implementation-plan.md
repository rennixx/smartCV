# Implementation Plan (MVP)

Last updated: 2026-05-19

## 1) Scope Lock (V1)

Build only what is required to validate demand:
- Guest-mode CV creation (no full auth)
- Kurdish + English first (Arabic can be enabled once RTL quality is stable)
- AI summary + experience bullets + skills suggestions
- 3 templates (fresh graduate, professional, skilled worker)
- Watermarked preview before payment
- Manual payment proof submission
- Admin approve/reject payment
- Final PDF download after approval

Out of scope for MVP:
- Subscription billing
- Mobile app
- Employer dashboard
- Job board
- Advanced ATS scoring

## 2) Product Flow to Implement

1. Landing page
2. Start CV flow
3. Language + CV goal selection
4. Multi-step form (personal, education, experience, skills, languages, certificates, target job)
5. AI generation + editable review
6. Template selection
7. Watermarked preview
8. Payment submission (manual proof)
9. Admin review
10. Approved download

## 3) Technical Decisions

- Frontend: Next.js + TypeScript + Tailwind + shadcn/ui
- Backend: Next.js route handlers/server actions
- Database: PostgreSQL + Prisma
- Storage: Supabase Storage (payment screenshots + generated PDFs)
- AI: OpenAI API (multilingual prompts with strict anti-fabrication rules)
- PDF: Render CV HTML + export via Playwright

## 4) Data Model (Initial)

Start with these tables:
- `users`
- `cvs`
- `payments`
- `templates`

Add in phase 2:
- `cv_sections`
- `ai_generations`

Key enums:
- CV status: `draft`, `generated`, `pending_payment`, `paid`, `exported`
- Payment status: `pending`, `approved`, `rejected`, `refunded`
- Language: `ku`, `en`, `ar`

## 5) API Surface (MVP)

- `POST /api/cv/create`
- `PATCH /api/cv/:id`
- `POST /api/cv/:id/generate-summary`
- `POST /api/cv/:id/generate-experience`
- `POST /api/cv/:id/suggest-skills`
- `GET /api/cv/:id/preview`
- `POST /api/payments/submit`
- `GET /api/admin/payments?status=pending`
- `POST /api/admin/payments/:id/approve`
- `POST /api/admin/payments/:id/reject`
- `POST /api/cv/:id/export-pdf`
- `GET /api/cv/:id/download`

## 6) Frontend Pages (MVP)

Public:
- `/` landing page
- `/cv/new` CV flow container
- `/cv/:id/edit` form + AI generation
- `/cv/:id/preview` watermarked/unwatermarked preview
- `/cv/:id/payment` manual payment submission
- `/cv/:id/download` final file access
- `/privacy`
- `/terms`

Admin:
- `/admin/payments`
- `/admin/payments/:id`

## 7) Milestones (4-Week Plan)

### Week 1 (2026-05-19 to 2026-05-25)
- Scaffold Next.js app + TypeScript + Tailwind + shadcn/ui
- Setup Prisma + PostgreSQL + initial migrations
- Implement base CV flow UI (no AI yet)
- Seed templates

Exit criteria:
- User can create and save CV draft in guest mode

### Week 2 (2026-05-26 to 2026-06-01)
- Implement AI endpoints (summary, experience bullets, skills)
- Add review/edit screen for generated text
- Add language handling (`dir=ltr|rtl`) and bilingual QA samples

Exit criteria:
- AI generation works with anti-fabrication constraints and editable output

### Week 3 (2026-06-02 to 2026-06-08)
- Build 3 CV templates in HTML/CSS
- Implement preview watermark logic
- Implement Playwright PDF export with font checks (Kurdish/Arabic compatible fonts)

Exit criteria:
- Stable preview and PDF output for English + Kurdish

### Week 4 (2026-06-09 to 2026-06-15)
- Manual payment submission flow (transaction id + screenshot)
- Admin approval/rejection panel
- Download permission gating
- Add privacy/terms pages + launch checklist validation

Exit criteria:
- End-to-end paid download flow works in production-like environment

## 8) Quality Gates

Before launch:
- Mobile form usability check
- RTL/LTR visual check across templates
- AI honesty guardrails verified (no fake data generation)
- 10 internal/external pilot runs completed
- At least 1 successful payment-to-download cycle

## 9) Risks and Mitigations

- PDF rendering issues:
  - Mitigation: build/test PDF in week 3, not late
- RTL font/layout breakage:
  - Mitigation: enforce compatible fonts and real-language fixture tests
- AI cost spikes:
  - Mitigation: generation limits per CV and cached outputs
- Payment abuse:
  - Mitigation: strict pending/approved gating and proof storage

## 10) Immediate Next Tasks (Start Now)

1. Initialize Next.js project and baseline tooling
2. Define Prisma schema + run first migration
3. Build multi-step CV form shell and draft save endpoint
4. Seed template metadata
5. Prepare AI prompt templates in code from docs/06
