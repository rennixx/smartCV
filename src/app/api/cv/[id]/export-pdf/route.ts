import { NextResponse } from "next/server";

import {
  getSectionContent,
  type CertificateItem,
  type EducationItem,
  type ExperienceItem,
  type LanguageItem,
  type PersonalInfo,
  type ProjectItem,
  type SkillsState,
} from "@/lib/cv-data";
import { generateCvPdf } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{ id: string }>;
};

function buildLines(data: {
  summary: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: SkillsState;
  languages: LanguageItem[];
  certificates: CertificateItem[];
  projects: ProjectItem[];
}): string[] {
  const lines: string[] = [];
  if (data.summary) {
    lines.push("Summary");
    lines.push(data.summary);
    lines.push("");
  }

  if (data.education.length > 0) {
    lines.push("Education");
    for (const item of data.education) {
      lines.push(
        `${item.degree || ""} ${item.institution ? `- ${item.institution}` : ""} ${
          item.graduationYear || ""
        }`.trim(),
      );
    }
    lines.push("");
  }

  if (data.experience.length > 0) {
    lines.push("Experience");
    for (const item of data.experience) {
      lines.push(`${item.jobTitle || ""} ${item.companyName ? `- ${item.companyName}` : ""}`.trim());
      if (item.aiBullets && item.aiBullets.length > 0) {
        for (const bullet of item.aiBullets) lines.push(`- ${bullet}`);
      } else if (item.responsibilities) {
        lines.push(`- ${item.responsibilities}`);
      }
    }
    lines.push("");
  }

  const skills = [
    data.skills.technical ? `Technical: ${data.skills.technical}` : "",
    data.skills.soft ? `Soft: ${data.skills.soft}` : "",
    data.skills.industry ? `Industry: ${data.skills.industry}` : "",
  ].filter(Boolean);
  if (skills.length > 0) {
    lines.push("Skills");
    lines.push(...skills);
    lines.push("");
  }

  if (data.languages.length > 0) {
    lines.push("Languages");
    for (const item of data.languages) {
      lines.push(`${item.name || ""} ${item.level ? `- ${item.level}` : ""}`.trim());
    }
    lines.push("");
  }

  if (data.certificates.length > 0) {
    lines.push("Certificates");
    for (const item of data.certificates) {
      lines.push(`${item.name || ""} ${item.organization ? `- ${item.organization}` : ""}`.trim());
    }
    lines.push("");
  }

  if (data.projects.length > 0) {
    lines.push("Projects");
    for (const item of data.projects) {
      lines.push(`${item.name || ""} ${item.tools ? `- ${item.tools}` : ""}`.trim());
      if (item.description) lines.push(`- ${item.description}`);
    }
  }

  return lines;
}

export async function POST(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const cv = await prisma.cv.findUnique({
      where: { id },
      include: {
        user: true,
        sections: true,
      },
    });

    if (!cv) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }
    if (!cv.isPaid) {
      return NextResponse.json(
        { message: "Payment approval is required before export." },
        { status: 403 },
      );
    }

    const personal = getSectionContent<PersonalInfo>(cv.sections, "personal_info", {});
    const summary = getSectionContent<string>(cv.sections, "summary", cv.generatedSummary || "");
    const education = getSectionContent<EducationItem[]>(cv.sections, "education", []);
    const experience = getSectionContent<ExperienceItem[]>(cv.sections, "experience", []);
    const skills = getSectionContent<SkillsState>(cv.sections, "skills", {});
    const languages = getSectionContent<LanguageItem[]>(cv.sections, "languages", []);
    const certificates = getSectionContent<CertificateItem[]>(
      cv.sections,
      "certificates",
      [],
    );
    const projects = getSectionContent<ProjectItem[]>(cv.sections, "projects", []);

    const lines = buildLines({
      summary,
      education,
      experience,
      skills,
      languages,
      certificates,
      projects,
    });

    const pdfUrl = await generateCvPdf(
      {
        fullName: personal.fullName || cv.user.fullName || "Candidate CV",
        language: cv.language,
        targetJob: cv.targetJob,
        lines,
      },
      cv.id,
    );

    await prisma.cv.update({
      where: { id: cv.id },
      data: {
        pdfUrl,
        status: "exported",
      },
    });

    return NextResponse.json({
      message: "PDF generated successfully.",
      data: {
        pdfUrl,
      },
    });
  } catch (error) {
    console.error("POST /api/cv/[id]/export-pdf failed:", error);
    return NextResponse.json(
      { message: "Unable to generate PDF right now." },
      { status: 500 },
    );
  }
}
