import { z } from "zod";

export const cvLanguageSchema = z.enum(["ku", "en", "ar"]);
export const cvStatusSchema = z.enum([
  "draft",
  "generated",
  "pending_payment",
  "paid",
  "exported",
]);
export const cvSectionTypeSchema = z.enum([
  "personal_info",
  "education",
  "experience",
  "skills",
  "languages",
  "certificates",
  "projects",
  "summary",
]);

export const createCvSchema = z.object({
  user: z.object({
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(7).max(40),
    email: z.string().trim().email().max(160).optional(),
    city: z.string().trim().min(2).max(80).optional(),
  }),
  language: cvLanguageSchema,
  targetJob: z.string().trim().max(120).optional(),
  templateSlug: z.string().trim().max(80).optional(),
  preferences: z
    .object({
      cvGoal: z
        .enum(["first_cv", "improve_cv", "job_specific_cv"])
        .optional(),
      writingStyle: z.enum(["professional", "simple", "confident", "formal"]).optional(),
      summaryStyle: z.enum(["concise", "balanced", "detailed"]).optional(),
      priorityFocus: z.string().trim().max(180).optional(),
      customInstructions: z.string().trim().max(500).optional(),
    })
    .optional(),
});

export const updateCvSchema = z.object({
  language: cvLanguageSchema.optional(),
  targetJob: z.string().trim().max(120).optional(),
  generatedSummary: z.string().trim().max(5000).optional(),
  status: cvStatusSchema.optional(),
  templateSlug: z.string().trim().max(80).optional(),
  sectionType: cvSectionTypeSchema.optional(),
  content: z.unknown().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});
