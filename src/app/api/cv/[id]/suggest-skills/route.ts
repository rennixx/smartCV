import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { generateSkillsSuggestions } from "@/lib/ai";
import { getSectionContent, type PersonalInfo, type SkillsState } from "@/lib/cv-data";
import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const cv = await prisma.cv.findUnique({
      where: { id },
      include: { sections: true },
    });

    if (!cv) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }

    const personal = getSectionContent<PersonalInfo>(cv.sections, "personal_info", {});
    const skills = getSectionContent<SkillsState>(cv.sections, "skills", {});

    const suggestions = await generateSkillsSuggestions({
      language: "en",
      targetJob: cv.targetJob || "",
      experienceLevel: personal.experienceLevel,
      skills,
      cvGoal: personal.cvGoal,
      writingStyle: personal.writingStyle,
      priorityFocus: personal.priorityFocus,
    });

    await prisma.cvSection.upsert({
      where: {
        cvId_sectionType: {
          cvId: id,
          sectionType: "skills",
        },
      },
      update: {
        content: suggestions as unknown as Prisma.InputJsonValue,
        sortOrder: 3,
      },
      create: {
        cvId: id,
        sectionType: "skills",
        content: suggestions as unknown as Prisma.InputJsonValue,
        sortOrder: 3,
      },
    });

    return NextResponse.json({
      message: "Skills suggestions generated.",
      data: suggestions,
    });
  } catch (error) {
    console.error("POST /api/cv/[id]/suggest-skills failed:", error);
    return NextResponse.json(
      { message: "Unable to suggest skills right now." },
      { status: 500 },
    );
  }
}
