# smartCV (KariCV MVP)

AI CV builder MVP for Kurdish, Arabic, and English job seekers.

Note: CV content output is English-only. Kurdish/Arabic/English selection is for interface guidance and form usability.

## Stack

- Next.js 16 + TypeScript + Tailwind CSS
- Prisma ORM + PostgreSQL
- API routes for CV draft creation/update

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Set database URL:

```bash
Copy-Item .env.example .env
```

Then update `DATABASE_URL` in `.env`.

Optional environment variables:

- `GLM_API_KEY` for live AI generations (without it, safe fallback generation is used)
- `GLM_BASE_URL` (default: `https://api.z.ai/api/paas/v4`)
- `GLM_MODEL` (default: `glm-4.6`)
- `OPENAI_API_KEY` still supported as fallback
- `ADMIN_KEY` for admin payment approval API/page (default local key: `admin123`)

3. Generate Prisma client:

```bash
npm run db:generate
```

4. Run development server:

```bash
npm run dev
```

App runs at [http://localhost:3000](http://localhost:3000).

## Database Utilities

- Format schema: `npm run db:format`
- Generate client: `npm run db:generate`
- Seed templates: `npm run db:seed`

## Implemented API Endpoints

- `POST /api/cv/create`
- `GET /api/cv/:id`
- `PATCH /api/cv/:id`
- `POST /api/cv/:id/generate-summary`
- `POST /api/cv/:id/generate-experience`
- `POST /api/cv/:id/suggest-skills`
- `POST /api/payments/submit`
- `GET /api/admin/payments?status=pending`
- `POST /api/admin/payments/:id/approve`
- `POST /api/admin/payments/:id/reject`
- `POST /api/cv/:id/export-pdf`
- `GET /api/cv/:id/download`

## Implemented Pages

- `/`
- `/cv/new`
- `/cv/:id/edit`
- `/cv/:id/preview`
- `/cv/:id/payment`
- `/cv/:id/download`
- `/admin/payments`
- `/privacy`
- `/terms`

## CV Form Customization

Both `/cv/new` and `/cv/:id/edit` now support:
- CV goal (`first_cv`, `improve_cv`, `job_specific_cv`)
- Writing style (`professional`, `simple`, `confident`, `formal`)
- Summary style (`concise`, `balanced`, `detailed`)
- Priority focus keywords
- Custom CV instructions
