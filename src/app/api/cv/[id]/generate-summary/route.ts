import { NextResponse } from "next/server";

import { generateSummary } from "@/lib/ai";
import {
  getSectionContent,
  type EducationItem,
  type ExperienceItem,
  type PersonalInfo,
  type SkillsState,
} from "@/lib/cv-data";
import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const cv = await prisma.cv.findUnique({
      where: { id },
      include: {
        sections: true,
      },
    });

    if (!cv) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }

    const personal = getSectionContent<PersonalInfo>(cv.sections, "personal_info", {});
    const education = getSectionContent<EducationItem[]>(cv.sections, "education", []);
    const experiences = getSectionContent<ExperienceItem[]>(cv.sections, "experience", []);
    const skills = getSectionContent<SkillsState>(cv.sections, "skills", {});

    const summary = await generateSummary({
      language: "en",
      targetJob: cv.targetJob || "",
      personal,
      education,
      experiences,
      skills,
    });

    await prisma.$transaction(async (tx) => {
      await tx.cv.update({
        where: { id },
        data: {
          generatedSummary: summary,
          status: "generated",
        },
      });
      await tx.cvSection.upsert({
        where: {
          cvId_sectionType: {
            cvId: id,
            sectionType: "summary",
          },
        },
        update: {
          content: summary,
          sortOrder: 7,
        },
        create: {
          cvId: id,
          sectionType: "summary",
          content: summary,
          sortOrder: 7,
        },
      });
    });

    return NextResponse.json({
      message: "Professional summary generated.",
      data: { summary },
    });
  } catch (error) {
    console.error("POST /api/cv/[id]/generate-summary failed:", error);
    return NextResponse.json(
      { message: "Unable to generate summary right now." },
      { status: 500 },
    );
  }
}
