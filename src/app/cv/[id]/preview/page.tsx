import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

type EducationItem = {
  institution?: string;
  degree?: string;
  major?: string;
  startYear?: string;
  graduationYear?: string;
  gpa?: string;
  courses?: string;
};

type ExperienceItem = {
  jobTitle?: string;
  companyName?: string;
  city?: string;
  startDate?: string;
  endDate?: string;
  responsibilities?: string;
  achievements?: string;
  aiBullets?: string[];
};

type SkillsState = {
  technical?: string;
  soft?: string;
  industry?: string;
};

type LanguageItem = {
  name?: string;
  level?: string;
};

type CertificateItem = {
  name?: string;
  organization?: string;
  year?: string;
};

type ProjectItem = {
  name?: string;
  description?: string;
  tools?: string;
  link?: string;
};

type Params = {
  params: Promise<{ id: string }>;
};

function parseList<T>(value: unknown): T[] {
  if (!Array.isArray(value)) return [];
  return value as T[];
}

function parseObject<T>(value: unknown, fallback: T): T {
  if (!value || typeof value !== "object") return fallback;
  return value as T;
}

function getTextDirection(language?: string): "ltr" | "rtl" {
  const normalized = (language || "").toLowerCase();
  return normalized === "en" ? "ltr" : "rtl";
}

export default async function PreviewPage({ params }: Params) {
  const { id } = await params;
  const cv = await prisma.cv.findUnique({
    where: { id },
    include: {
      user: true,
      template: true,
      sections: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!cv) notFound();

  const sectionByType = new Map(cv.sections.map((item) => [item.sectionType, item.content]));

  const personalInfo = parseObject<Record<string, string | null>>(
    sectionByType.get("personal_info"),
    {},
  );
  const education = parseList<EducationItem>(sectionByType.get("education"));
  const experience = parseList<ExperienceItem>(sectionByType.get("experience"));
  const skills = parseObject<SkillsState>(sectionByType.get("skills"), {});
  const languages = parseList<LanguageItem>(sectionByType.get("languages"));
  const certificates = parseList<CertificateItem>(sectionByType.get("certificates"));
  const projects = parseList<ProjectItem>(sectionByType.get("projects"));
  const summaryRaw = sectionByType.get("summary");
  const summary =
    typeof summaryRaw === "string" ? summaryRaw : cv.generatedSummary || "";

  const baseLanguage =
    typeof personalInfo.preferredLanguage === "string" &&
    personalInfo.preferredLanguage.length > 0
      ? personalInfo.preferredLanguage
      : cv.language;
  const dir = getTextDirection(baseLanguage);
  const primaryName = personalInfo.fullName || cv.user.fullName || "Unnamed Candidate";

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6">
      <div className="mx-auto mb-4 flex w-full max-w-4xl items-center justify-between gap-3">
        <Link href={`/cv/${cv.id}/edit`} className="text-sm text-slate-800 underline">
          Back to Edit
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-800">
          <p>Template: {cv.template?.name ?? "Not selected"}</p>
          <p>| Status: {cv.status}</p>
          <Link href={`/cv/${cv.id}/payment`} className="underline">
            Payment
          </Link>
          <Link href={`/cv/${cv.id}/download`} className="underline">
            Download
          </Link>
        </div>
      </div>

      <div
        className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm"
        dir={dir}
      >
        {!cv.isPaid && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/40">
            <p className="-rotate-12 border border-slate-400 bg-white/80 px-6 py-3 text-xl font-bold tracking-wide text-slate-500">
              UNPAID PREVIEW
            </p>
          </div>
        )}

        <div className="space-y-6 p-8">
          <header className="border-b border-slate-200 pb-4">
            <h1 className="text-3xl font-bold text-slate-900">{primaryName}</h1>
            <p className="mt-1 text-sm text-slate-800">
              {personalInfo.phone || cv.user.phone || "-"} |{" "}
              {personalInfo.email || cv.user.email || "-"} |{" "}
              {personalInfo.city || cv.user.city || "-"}
            </p>
            <p className="mt-2 text-sm text-slate-800">
              Target Job: {cv.targetJob || "Not provided"}
            </p>
          </header>

          {summary && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Professional Summary</h2>
              <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-800">{summary}</p>
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Education</h2>
              <div className="space-y-3">
                {education.map((item, index) => (
                  <article key={`edu-${index}`} className="rounded-md bg-slate-50 p-3">
                    <p className="font-medium text-slate-900">
                      {item.degree || "Degree"} - {item.institution || "Institution"}
                    </p>
                    <p className="text-sm text-slate-800">
                      {item.major || ""} {item.startYear || ""} {item.graduationYear || ""}
                    </p>
                    {item.courses && <p className="mt-1 text-sm text-slate-800">{item.courses}</p>}
                  </article>
                ))}
              </div>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Work Experience</h2>
              <div className="space-y-3">
                {experience.map((item, index) => (
                  <article key={`exp-${index}`} className="rounded-md bg-slate-50 p-3">
                    <p className="font-medium text-slate-900">
                      {item.jobTitle || "Role"} - {item.companyName || "Company"}
                    </p>
                    <p className="text-sm text-slate-800">
                      {item.city || ""} {item.startDate || ""} {item.endDate || ""}
                    </p>
                    {item.responsibilities && (
                      <p className="mt-1 text-sm text-slate-800">{item.responsibilities}</p>
                    )}
                    {item.achievements && (
                      <p className="mt-1 text-sm text-slate-800">{item.achievements}</p>
                    )}
                    {item.aiBullets && item.aiBullets.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-800">
                        {item.aiBullets.map((bullet, bulletIndex) => (
                          <li key={`exp-${index}-ai-${bulletIndex}`}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {(skills.technical || skills.soft || skills.industry) && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Skills</h2>
              <div className="space-y-2 text-sm text-slate-800">
                {skills.technical && <p>Technical: {skills.technical}</p>}
                {skills.soft && <p>Soft: {skills.soft}</p>}
                {skills.industry && <p>Industry: {skills.industry}</p>}
              </div>
            </section>
          )}

          {languages.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Languages</h2>
              <ul className="space-y-1 text-sm text-slate-800">
                {languages.map((item, index) => (
                  <li key={`lang-${index}`}>
                    {item.name || "Language"} - {item.level || "Level"}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {certificates.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Certificates</h2>
              <ul className="space-y-1 text-sm text-slate-800">
                {certificates.map((item, index) => (
                  <li key={`cert-${index}`}>
                    {item.name || "Certificate"} - {item.organization || "Organization"}{" "}
                    {item.year || ""}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {projects.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-slate-900">Projects</h2>
              <div className="space-y-3">
                {projects.map((item, index) => (
                  <article key={`proj-${index}`} className="rounded-md bg-slate-50 p-3">
                    <p className="font-medium text-slate-900">{item.name || "Project"}</p>
                    {item.description && <p className="text-sm text-slate-800">{item.description}</p>}
                    {item.tools && <p className="text-sm text-slate-800">Tools: {item.tools}</p>}
                    {item.link && <p className="text-sm text-slate-800">Link: {item.link}</p>}
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
