# Technical Stack Recommendation

## Goal
Use a stack that is fast for a solo developer, easy to deploy, and good enough for AI + PDF generation.

---

## Recommended Stack

### Frontend
- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- Next.js API routes or server actions

### Database
- PostgreSQL
- Prisma ORM

### Auth
For MVP:
- Guest mode with phone/email

Later:
- Supabase Auth
- Clerk
- Magic link login

### AI Provider
- OpenAI API
- Or another LLM provider with good multilingual support

### PDF Generation
Options:
- React PDF
- Puppeteer
- Playwright
- HTML-to-PDF service

Recommended start:
- Build CV as HTML/CSS
- Convert to PDF with Puppeteer or Playwright

### File Storage
- Supabase Storage
- Cloudflare R2
- UploadThing

### Hosting
- Vercel for web app
- Supabase for database/storage

---

## Suggested Architecture

User browser → Next.js frontend → API routes → AI provider → database → PDF generator → storage → download link

---

## Important Technical Notes

### RTL Support
Kurdish and Arabic need right-to-left layout.

Use:
- `dir="rtl"`
- RTL-aware CSS
- Proper fonts
- Template testing with real Kurdish text

### Font Support
Choose fonts that support Kurdish Arabic script well.

Potential fonts:
- Noto Naskh Arabic
- Noto Sans Arabic
- Vazirmatn

Do not use fonts that break Kurdish characters.

### PDF Risk
PDF export is usually harder than expected. Test early.

### AI Cost Control
Add limits:
- Max generations per CV
- Max input length
- Store generated outputs
- Do not regenerate every page load

---

## MVP Build Order
1. Static CV template in HTML
2. PDF export from template
3. CV form
4. Save CV data
5. AI summary generation
6. AI experience bullet generation
7. Payment proof upload
8. Admin approval
9. Landing page
