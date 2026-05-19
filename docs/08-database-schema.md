# Database Schema

## Recommended Database
PostgreSQL with Prisma.

---

## users
Stores basic user/contact information.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT,
  phone TEXT,
  email TEXT,
  city TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## cvs
Stores each CV record.

```sql
CREATE TABLE cvs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  language TEXT NOT NULL,
  target_job TEXT,
  template_id UUID,
  status TEXT DEFAULT 'draft',
  generated_summary TEXT,
  pdf_url TEXT,
  is_paid BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

Possible statuses:
- draft
- generated
- pending_payment
- paid
- exported

---

## cv_sections
Stores flexible CV sections.

```sql
CREATE TABLE cv_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID REFERENCES cvs(id),
  section_type TEXT NOT NULL,
  content JSONB NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

Section types:
- personal_info
- education
- experience
- skills
- languages
- certificates
- projects
- summary

---

## templates
Stores CV templates.

```sql
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  supports_rtl BOOLEAN DEFAULT TRUE,
  preview_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

Initial templates:
- fresh-graduate
- professional
- skilled-worker

---

## payments
Stores payment submissions.

```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  cv_id UUID REFERENCES cvs(id),
  amount_iqd INT NOT NULL,
  method TEXT NOT NULL,
  transaction_id TEXT,
  screenshot_url TEXT,
  status TEXT DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

Payment statuses:
- pending
- approved
- rejected
- refunded

---

## ai_generations
Optional but recommended for debugging and cost tracking.

```sql
CREATE TABLE ai_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID REFERENCES cvs(id),
  prompt_type TEXT NOT NULL,
  input JSONB,
  output TEXT,
  model TEXT,
  token_count INT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## Recommended MVP Simplification
For fastest development, you can start with:
- users
- cvs
- payments
- templates

Then add `cv_sections` and `ai_generations` later if needed.
