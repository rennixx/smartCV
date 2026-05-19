import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { generateExperienceBullets } from "@/lib/ai";
import {
  getSectionContent,
  type ExperienceItem,
  type PersonalInfo,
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
      include: { sections: true },
    });

    if (!cv) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }

    const experiences = getSectionContent<ExperienceItem[]>(
      cv.sections,
      "experience",
      [],
    );
    const personal = getSectionContent<PersonalInfo>(cv.sections, "personal_info", {});
    if (experiences.length === 0) {
      return NextResponse.json(
        { message: "Please add at least one experience entry first." },
        { status: 400 },
      );
    }

    const generated = await generateExperienceBullets({
      language: "en",
      targetJob: cv.targetJob || "",
      experiences,
      cvGoal: personal.cvGoal,
      writingStyle: personal.writingStyle,
      customInstructions: personal.customInstructions,
      priorityFocus: personal.priorityFocus,
    });

    const improved = experiences.map((item, index) => {
      const matched = generated.find((entry) => entry.index === index);
      return {
        ...item,
        aiBullets: matched?.bullets || [],
      };
    });

    await prisma.cvSection.upsert({
      where: {
        cvId_sectionType: {
          cvId: id,
          sectionType: "experience",
        },
      },
      update: {
        content: improved as unknown as Prisma.InputJsonValue,
        sortOrder: 2,
      },
      create: {
        cvId: id,
        sectionType: "experience",
        content: improved as unknown as Prisma.InputJsonValue,
        sortOrder: 2,
      },
    });

    return NextResponse.json({
      message: "Experience bullets generated.",
      data: {
        experiences: improved,
      },
    });
  } catch (error) {
    console.error("POST /api/cv/[id]/generate-experience failed:", error);
    return NextResponse.json(
      { message: "Unable to generate experience bullets right now." },
      { status: 500 },
    );
  }
}
