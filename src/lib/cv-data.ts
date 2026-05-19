import type { CvSectionType } from "@prisma/client";

export type PersonalInfo = {
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  preferredLanguage?: string | null;
  cvGoal?: string | null;
  writingStyle?: string | null;
  summaryStyle?: string | null;
  customInstructions?: string | null;
  priorityFocus?: string | null;
  industry?: string | null;
  experienceLevel?: string | null;
  cvTone?: string | null;
};

export type EducationItem = {
  institution?: string;
  degree?: string;
  major?: string;
  startYear?: string;
  graduationYear?: string;
  gpa?: string;
  courses?: string;
};

export type ExperienceItem = {
  jobTitle?: string;
  companyName?: string;
  city?: string;
  startDate?: string;
  endDate?: string;
  responsibilities?: string;
  achievements?: string;
  aiBullets?: string[];
};

export type SkillsState = {
  technical?: string;
  soft?: string;
  industry?: string;
};

export type LanguageItem = {
  name?: string;
  level?: string;
};

export type CertificateItem = {
  name?: string;
  organization?: string;
  year?: string;
};

export type ProjectItem = {
  name?: string;
  description?: string;
  tools?: string;
  link?: string;
};

type SectionRecord = {
  sectionType: CvSectionType;
  content: unknown;
};

export function getSectionContent<T>(
  sections: SectionRecord[],
  type: CvSectionType,
  fallback: T,
): T {
  const section = sections.find((item) => item.sectionType === type);
  if (!section || section.content === null || section.content === undefined) {
    return fallback;
  }
  return section.content as T;
}

export function splitCommaList(value?: string | null): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
