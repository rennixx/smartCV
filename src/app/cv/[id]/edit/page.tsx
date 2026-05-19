"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type SectionType =
  | "personal_info"
  | "education"
  | "experience"
  | "skills"
  | "languages"
  | "certificates"
  | "projects"
  | "summary";

type Section = {
  sectionType: SectionType;
  content: unknown;
  sortOrder: number;
};

type CvApiData = {
  id: string;
  language: "ku" | "en" | "ar";
  targetJob: string | null;
  status: string;
  isPaid: boolean;
  generatedSummary: string | null;
  template: { slug: string; name: string } | null;
  user: {
    fullName: string | null;
    phone: string | null;
    email: string | null;
    city: string | null;
  };
  sections: Section[];
};

type ApiResponse = {
  message: string;
  data?: CvApiData;
};

type EducationItem = {
  institution: string;
  degree: string;
  major: string;
  startYear: string;
  graduationYear: string;
  gpa: string;
  courses: string;
};

type ExperienceItem = {
  jobTitle: string;
  companyName: string;
  city: string;
  startDate: string;
  endDate: string;
  responsibilities: string;
  achievements: string;
  aiBullets?: string[];
};

type LanguageItem = {
  name: string;
  level: string;
};

type CertificateItem = {
  name: string;
  organization: string;
  year: string;
};

type ProjectItem = {
  name: string;
  description: string;
  tools: string;
  link: string;
};

type SkillsState = {
  technical: string;
  soft: string;
  industry: string;
};

type PersonalState = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  targetJob: string;
  cvGoal: string;
  industry: string;
  experienceLevel: string;
  writingStyle: string;
  summaryStyle: string;
  customInstructions: string;
  priorityFocus: string;
  preferredLanguage: "ku" | "en" | "ar";
  cvTone: string;
  templateSlug: string;
};

const steps = [
  "Personal",
  "Education",
  "Experience",
  "Skills",
  "Languages",
  "Certificates",
  "Projects",
  "Review + AI",
] as const;

const blankEducation = (): EducationItem => ({
  institution: "",
  degree: "",
  major: "",
  startYear: "",
  graduationYear: "",
  gpa: "",
  courses: "",
});

const blankExperience = (): ExperienceItem => ({
  jobTitle: "",
  companyName: "",
  city: "",
  startDate: "",
  endDate: "",
  responsibilities: "",
  achievements: "",
  aiBullets: [],
});

const blankLanguage = (): LanguageItem => ({
  name: "",
  level: "Intermediate",
});

const blankCertificate = (): CertificateItem => ({
  name: "",
  organization: "",
  year: "",
});

const blankProject = (): ProjectItem => ({
  name: "",
  description: "",
  tools: "",
  link: "",
});

function sectionContent<T>(sections: Section[], type: SectionType, fallback: T): T {
  const section = sections.find((item) => item.sectionType === type);
  if (!section || section.content === null || section.content === undefined) {
    return fallback;
  }
  return section.content as T;
}

function getTextDirection(language?: string): "ltr" | "rtl" {
  const normalized = (language || "").toLowerCase();
  return normalized === "en" ? "ltr" : "rtl";
}

function resolveLanguage(value: string | null | undefined): "ku" | "en" | "ar" | undefined {
  if (value === "ku" || value === "en" || value === "ar") return value;
  return undefined;
}

export default function EditCvPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const cvId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiBusy, setAiBusy] = useState<"" | "summary" | "experience" | "skills">("");
  const [error, setError] = useState<string | null>(null);
  const [cvStatus, setCvStatus] = useState("draft");
  const [isPaid, setIsPaid] = useState(false);
  const [step, setStep] = useState(0);
  const [summary, setSummary] = useState("");

  const [personal, setPersonal] = useState<PersonalState>({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    targetJob: "",
    cvGoal: "first_cv",
    industry: "",
    experienceLevel: "beginner",
    writingStyle: "professional",
    summaryStyle: "concise",
    customInstructions: "",
    priorityFocus: "",
    preferredLanguage: "ku",
    cvTone: "professional",
    templateSlug: "fresh-graduate",
  });
  const [education, setEducation] = useState<EducationItem[]>([blankEducation()]);
  const [experience, setExperience] = useState<ExperienceItem[]>([blankExperience()]);
  const [skills, setSkills] = useState<SkillsState>({
    technical: "",
    soft: "",
    industry: "",
  });
  const [languages, setLanguages] = useState<LanguageItem[]>([blankLanguage()]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([
    blankCertificate(),
  ]);
  const [projects, setProjects] = useState<ProjectItem[]>([blankProject()]);

  const dir = useMemo(
    () => getTextDirection(personal.preferredLanguage),
    [personal.preferredLanguage],
  );

  useEffect(() => {
    async function loadCv() {
      try {
        const response = await fetch(`/api/cv/${cvId}`);
        const json = (await response.json()) as ApiResponse;
        if (!response.ok || !json.data) {
          setError(json.message || "Failed to load CV draft.");
          setLoading(false);
          return;
        }

        const data = json.data;
        setCvStatus(data.status);
        setIsPaid(data.isPaid);

        const personalInfo = sectionContent<Record<string, string | null>>(
          data.sections,
          "personal_info",
          {},
        );
        setPersonal({
          fullName: personalInfo.fullName ?? data.user.fullName ?? "",
          phone: personalInfo.phone ?? data.user.phone ?? "",
          email: personalInfo.email ?? data.user.email ?? "",
          city: personalInfo.city ?? data.user.city ?? "",
          targetJob: data.targetJob ?? "",
          cvGoal: personalInfo.cvGoal ?? "first_cv",
          industry: personalInfo.industry ?? "",
          experienceLevel: personalInfo.experienceLevel ?? "beginner",
          writingStyle: personalInfo.writingStyle ?? "professional",
          summaryStyle: personalInfo.summaryStyle ?? "concise",
          customInstructions: personalInfo.customInstructions ?? "",
          priorityFocus: personalInfo.priorityFocus ?? "",
          preferredLanguage: resolveLanguage(personalInfo.preferredLanguage) ?? data.language,
          cvTone: personalInfo.cvTone ?? "professional",
          templateSlug: data.template?.slug ?? "fresh-graduate",
        });

        const sectionSummary = sectionContent<string>(data.sections, "summary", "");
        setSummary(sectionSummary || data.generatedSummary || "");

        const edu = sectionContent<EducationItem[]>(data.sections, "education", []);
        if (edu.length > 0) setEducation(edu);

        const exp = sectionContent<ExperienceItem[]>(data.sections, "experience", []);
        if (exp.length > 0) setExperience(exp);

        const sk = sectionContent<SkillsState>(data.sections, "skills", {
          technical: "",
          soft: "",
          industry: "",
        });
        setSkills(sk);

        const lang = sectionContent<LanguageItem[]>(data.sections, "languages", []);
        if (lang.length > 0) setLanguages(lang);

        const cert = sectionContent<CertificateItem[]>(data.sections, "certificates", []);
        if (cert.length > 0) setCertificates(cert);

        const proj = sectionContent<ProjectItem[]>(data.sections, "projects", []);
        if (proj.length > 0) setProjects(proj);
      } catch {
        setError("Network error while loading CV draft.");
      } finally {
        setLoading(false);
      }
    }

    if (cvId) void loadCv();
  }, [cvId]);

  async function patchCv(payload: Record<string, unknown>) {
    const response = await fetch(`/api/cv/${cvId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await response.json();
    if (!response.ok) {
      throw new Error(json.message || "Unable to save CV.");
    }
  }

  async function callAi(endpoint: "generate-summary" | "generate-experience" | "suggest-skills") {
    const map = {
      "generate-summary": "summary",
      "generate-experience": "experience",
      "suggest-skills": "skills",
    } as const;
    setAiBusy(map[endpoint]);
    setError(null);
    try {
      const response = await fetch(`/api/cv/${cvId}/${endpoint}`, { method: "POST" });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || "AI action failed.");
      }

      if (endpoint === "generate-summary") {
        setSummary(json.data.summary || "");
        setCvStatus("generated");
      }
      if (endpoint === "generate-experience" && json.data.experiences) {
        setExperience(json.data.experiences as ExperienceItem[]);
      }
      if (endpoint === "suggest-skills") {
        setSkills({
          technical: json.data.technical || "",
          soft: json.data.soft || "",
          industry: json.data.industry || "",
        });
      }
    } catch (aiError) {
      setError(aiError instanceof Error ? aiError.message : "AI action failed.");
    } finally {
      setAiBusy("");
    }
  }

  async function saveStep(nextStep = false) {
    setSaving(true);
    setError(null);

    try {
      if (step === 0) {
        await patchCv({
          language: "en",
          targetJob: personal.targetJob || undefined,
          templateSlug: personal.templateSlug,
          sectionType: "personal_info",
          sortOrder: 0,
          content: {
            fullName: personal.fullName,
            phone: personal.phone,
            email: personal.email || null,
            city: personal.city || null,
            preferredLanguage: personal.preferredLanguage,
            cvGoal: personal.cvGoal,
            writingStyle: personal.writingStyle,
            summaryStyle: personal.summaryStyle,
            customInstructions: personal.customInstructions || null,
            priorityFocus: personal.priorityFocus || null,
            industry: personal.industry || null,
            experienceLevel: personal.experienceLevel,
            cvTone: personal.cvTone,
          },
        });
      } else if (step === 1) {
        await patchCv({
          sectionType: "education",
          sortOrder: 1,
          content: education.filter((item) => item.institution || item.degree),
        });
      } else if (step === 2) {
        await patchCv({
          sectionType: "experience",
          sortOrder: 2,
          content: experience.filter((item) => item.jobTitle || item.companyName),
        });
      } else if (step === 3) {
        await patchCv({
          sectionType: "skills",
          sortOrder: 3,
          content: skills,
        });
      } else if (step === 4) {
        await patchCv({
          sectionType: "languages",
          sortOrder: 4,
          content: languages.filter((item) => item.name),
        });
      } else if (step === 5) {
        await patchCv({
          sectionType: "certificates",
          sortOrder: 5,
          content: certificates.filter((item) => item.name),
        });
      } else if (step === 6) {
        await patchCv({
          sectionType: "projects",
          sortOrder: 6,
          content: projects.filter((item) => item.name),
        });
      } else if (step === 7) {
        await patchCv({
          generatedSummary: summary,
          status: "generated",
          sectionType: "summary",
          sortOrder: 7,
          content: summary,
        });
        setCvStatus("generated");
      }

      if (nextStep && step < steps.length - 1) setStep((current) => current + 1);
    } catch (saveError) {
      const message =
        saveError instanceof Error ? saveError.message : "Failed to save step.";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
        <div className="mx-auto w-full max-w-4xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          Loading CV draft...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6" dir={dir}>
      <div className="mx-auto w-full max-w-4xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Build Your CV</h1>
            <p className="text-sm text-slate-800">
              Draft ID: {cvId} | Status: {cvStatus}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/cv/${cvId}/preview`}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 transition hover:border-slate-500"
            >
              Preview
            </Link>
            <Link
              href={`/cv/${cvId}/payment`}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 transition hover:border-slate-500"
            >
              Payment
            </Link>
            <Link
              href={`/cv/${cvId}/download`}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 transition hover:border-slate-500"
            >
              Download
            </Link>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-4 gap-2 text-xs sm:grid-cols-8">
          {steps.map((item, index) => (
            <div
              key={item}
              className={`rounded-md px-2 py-2 text-center ${
                index === step
                  ? "bg-slate-900 text-white"
                  : index < step
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-slate-100 text-slate-800"
              }`}
            >
              {item}
            </div>
          ))}
        </div>

        {error && (
          <p className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        {step === 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Personal and Target Job</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                placeholder="Full name"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.fullName}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, fullName: event.target.value }))
                }
              />
              <input
                placeholder="Phone"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.phone}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, phone: event.target.value }))
                }
              />
              <input
                placeholder="Email"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.email}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, email: event.target.value }))
                }
              />
              <input
                placeholder="City"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.city}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, city: event.target.value }))
                }
              />
              <input
                placeholder="Target job"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.targetJob}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, targetJob: event.target.value }))
                }
              />
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.cvGoal}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, cvGoal: event.target.value }))
                }
              >
                <option value="first_cv">First CV</option>
                <option value="improve_cv">Improve Existing CV</option>
                <option value="job_specific_cv">Job-Specific CV</option>
              </select>
              <input
                placeholder="Industry"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.industry}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, industry: event.target.value }))
                }
              />
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.experienceLevel}
                onChange={(event) =>
                  setPersonal((current) => ({
                    ...current,
                    experienceLevel: event.target.value,
                  }))
                }
              >
                <option value="student">Student</option>
                <option value="beginner">Beginner</option>
                <option value="experienced">Experienced</option>
              </select>
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.preferredLanguage}
                onChange={(event) =>
                  setPersonal((current) => ({
                    ...current,
                    preferredLanguage: event.target.value as "ku" | "en" | "ar",
                  }))
                }
              >
                <option value="ku">Kurdish</option>
                <option value="en">English</option>
                <option value="ar">Arabic</option>
              </select>
              <p className="text-xs text-slate-800 sm:col-span-2">
                CV content is generated in English. This language only controls form
                guidance direction.
              </p>
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.cvTone}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, cvTone: event.target.value }))
                }
              >
                <option value="simple">Simple</option>
                <option value="professional">Professional</option>
                <option value="modern">Modern</option>
              </select>
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.writingStyle}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, writingStyle: event.target.value }))
                }
              >
                <option value="professional">Professional</option>
                <option value="simple">Simple & clear</option>
                <option value="confident">Confident</option>
                <option value="formal">Formal</option>
              </select>
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.summaryStyle}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, summaryStyle: event.target.value }))
                }
              >
                <option value="concise">Concise summary</option>
                <option value="balanced">Balanced summary</option>
                <option value="detailed">Detailed summary</option>
              </select>
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={personal.templateSlug}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, templateSlug: event.target.value }))
                }
              >
                <option value="fresh-graduate">Fresh Graduate</option>
                <option value="professional">Professional</option>
                <option value="skilled-worker">Skilled Worker</option>
              </select>
              <input
                placeholder="Priority focus (e.g. customer service, leadership, sales)"
                className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
                value={personal.priorityFocus}
                onChange={(event) =>
                  setPersonal((current) => ({ ...current, priorityFocus: event.target.value }))
                }
              />
              <textarea
                placeholder="How do you want your CV to sound? (optional instructions)"
                className="min-h-24 rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
                value={personal.customInstructions}
                onChange={(event) =>
                  setPersonal((current) => ({
                    ...current,
                    customInstructions: event.target.value,
                  }))
                }
              />
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Education</h2>
            {education.map((item, index) => (
              <div
                key={`edu-${index}`}
                className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 p-4 sm:grid-cols-2"
              >
                {(
                  [
                    ["institution", "Institution"],
                    ["degree", "Degree"],
                    ["major", "Major"],
                    ["startYear", "Start year"],
                    ["graduationYear", "Graduation year"],
                    ["gpa", "GPA / Grade"],
                  ] as const
                ).map(([key, label]) => (
                  <input
                    key={key}
                    placeholder={label}
                    className="rounded-md border border-slate-300 px-3 py-2"
                    value={item[key]}
                    onChange={(event) =>
                      setEducation((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, [key]: event.target.value } : row,
                        ),
                      )
                    }
                  />
                ))}
                <textarea
                  placeholder="Relevant courses"
                  className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
                  value={item.courses}
                  onChange={(event) =>
                    setEducation((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, courses: event.target.value } : row,
                      ),
                    )
                  }
                />
              </div>
            ))}
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              onClick={() => setEducation((current) => [...current, blankEducation()])}
              type="button"
            >
              Add Education
            </button>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Work Experience</h2>
            {experience.map((item, index) => (
              <div
                key={`exp-${index}`}
                className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 p-4 sm:grid-cols-2"
              >
                {(
                  [
                    ["jobTitle", "Job title"],
                    ["companyName", "Company name"],
                    ["city", "City"],
                    ["startDate", "Start date"],
                    ["endDate", "End date"],
                  ] as const
                ).map(([key, label]) => (
                  <input
                    key={key}
                    placeholder={label}
                    className="rounded-md border border-slate-300 px-3 py-2"
                    value={item[key]}
                    onChange={(event) =>
                      setExperience((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, [key]: event.target.value } : row,
                        ),
                      )
                    }
                  />
                ))}
                <textarea
                  placeholder="Responsibilities"
                  className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
                  value={item.responsibilities}
                  onChange={(event) =>
                    setExperience((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index
                          ? { ...row, responsibilities: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
                <textarea
                  placeholder="Achievements"
                  className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
                  value={item.achievements}
                  onChange={(event) =>
                    setExperience((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index
                          ? { ...row, achievements: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
                {item.aiBullets && item.aiBullets.length > 0 && (
                  <div className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-900 sm:col-span-2">
                    <p className="mb-1 font-medium">AI Bullets:</p>
                    <ul className="list-disc ps-5">
                      {item.aiBullets.map((bullet, bulletIndex) => (
                        <li key={`${index}-${bulletIndex}`}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              onClick={() => setExperience((current) => [...current, blankExperience()])}
              type="button"
            >
              Add Experience
            </button>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Skills</h2>
            <textarea
              placeholder="Technical skills (comma separated)"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={skills.technical}
              onChange={(event) =>
                setSkills((current) => ({ ...current, technical: event.target.value }))
              }
            />
            <textarea
              placeholder="Soft skills (comma separated)"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={skills.soft}
              onChange={(event) =>
                setSkills((current) => ({ ...current, soft: event.target.value }))
              }
            />
            <textarea
              placeholder="Industry skills (comma separated)"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={skills.industry}
              onChange={(event) =>
                setSkills((current) => ({ ...current, industry: event.target.value }))
              }
            />
          </section>
        )}

        {step === 4 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Languages</h2>
            {languages.map((item, index) => (
              <div
                key={`lang-${index}`}
                className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 p-4 sm:grid-cols-2"
              >
                <input
                  placeholder="Language name"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={item.name}
                  onChange={(event) =>
                    setLanguages((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, name: event.target.value } : row,
                      ),
                    )
                  }
                />
                <select
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={item.level}
                  onChange={(event) =>
                    setLanguages((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, level: event.target.value } : row,
                      ),
                    )
                  }
                >
                  <option value="Basic">Basic</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Fluent">Fluent</option>
                </select>
              </div>
            ))}
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              onClick={() => setLanguages((current) => [...current, blankLanguage()])}
              type="button"
            >
              Add Language
            </button>
          </section>
        )}

        {step === 5 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Certificates and Courses</h2>
            {certificates.map((item, index) => (
              <div
                key={`cert-${index}`}
                className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 p-4 sm:grid-cols-3"
              >
                <input
                  placeholder="Certificate name"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={item.name}
                  onChange={(event) =>
                    setCertificates((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, name: event.target.value } : row,
                      ),
                    )
                  }
                />
                <input
                  placeholder="Organization"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={item.organization}
                  onChange={(event) =>
                    setCertificates((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index
                          ? { ...row, organization: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
                <input
                  placeholder="Year"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={item.year}
                  onChange={(event) =>
                    setCertificates((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, year: event.target.value } : row,
                      ),
                    )
                  }
                />
              </div>
            ))}
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              onClick={() => setCertificates((current) => [...current, blankCertificate()])}
              type="button"
            >
              Add Certificate
            </button>
          </section>
        )}

        {step === 6 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Projects</h2>
            {projects.map((item, index) => (
              <div
                key={`proj-${index}`}
                className="grid grid-cols-1 gap-3 rounded-md border border-slate-200 p-4 sm:grid-cols-2"
              >
                <input
                  placeholder="Project name"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={item.name}
                  onChange={(event) =>
                    setProjects((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, name: event.target.value } : row,
                      ),
                    )
                  }
                />
                <input
                  placeholder="Tools used"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={item.tools}
                  onChange={(event) =>
                    setProjects((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, tools: event.target.value } : row,
                      ),
                    )
                  }
                />
                <textarea
                  placeholder="Project description"
                  className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
                  value={item.description}
                  onChange={(event) =>
                    setProjects((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index
                          ? { ...row, description: event.target.value }
                          : row,
                      ),
                    )
                  }
                />
                <input
                  placeholder="Project link"
                  className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
                  value={item.link}
                  onChange={(event) =>
                    setProjects((current) =>
                      current.map((row, rowIndex) =>
                        rowIndex === index ? { ...row, link: event.target.value } : row,
                      ),
                    )
                  }
                />
              </div>
            ))}
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              onClick={() => setProjects((current) => [...current, blankProject()])}
              type="button"
            >
              Add Project
            </button>
          </section>
        )}

        {step === 7 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">AI Review and Finalization</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <button
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                onClick={() => callAi("generate-summary")}
                disabled={aiBusy.length > 0}
                type="button"
              >
                {aiBusy === "summary" ? "Generating..." : "Generate Summary"}
              </button>
              <button
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                onClick={() => callAi("generate-experience")}
                disabled={aiBusy.length > 0}
                type="button"
              >
                {aiBusy === "experience" ? "Improving..." : "Improve Experience"}
              </button>
              <button
                className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                onClick={() => callAi("suggest-skills")}
                disabled={aiBusy.length > 0}
                type="button"
              >
                {aiBusy === "skills" ? "Generating..." : "Suggest Skills"}
              </button>
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">
                Professional summary
              </span>
              <textarea
                className="min-h-32 w-full rounded-md border border-slate-300 px-3 py-2"
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                placeholder="Generate with AI or write manually."
              />
            </label>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800">
              <p>Next steps:</p>
              <p>1. Save this review step.</p>
              <p>2. Open Preview and check content.</p>
              <p>3. Submit payment proof.</p>
              <p>4. After admin approval, generate and download PDF.</p>
            </div>
          </section>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            className="rounded-md border border-slate-300 px-4 py-2 text-sm"
            disabled={step === 0 || saving}
            onClick={() => setStep((current) => Math.max(0, current - 1))}
            type="button"
          >
            Back
          </button>
          <div className="flex gap-2">
            <button
              className="rounded-md border border-slate-300 px-4 py-2 text-sm"
              disabled={saving}
              onClick={() => saveStep(false)}
              type="button"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:bg-slate-400"
              disabled={saving || step === steps.length - 1}
              onClick={() => saveStep(true)}
              type="button"
            >
              Save and Continue
            </button>
            <button
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm text-white"
              type="button"
              onClick={() => router.push(`/cv/${cvId}/preview`)}
            >
              Preview Now
            </button>
          </div>
        </div>

        {isPaid && (
          <p className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            This CV is approved for paid download.
          </p>
        )}
      </div>
    </main>
  );
}
