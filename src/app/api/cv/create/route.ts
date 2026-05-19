import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createCvSchema } from "@/lib/validation/cv";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = createCvSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Invalid CV payload.",
          errors: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const {
      user: userInput,
      language,
      targetJob,
      templateSlug,
      preferences,
    } = parsed.data;
    const template = templateSlug
      ? await prisma.template.findFirst({
          where: { slug: templateSlug, isActive: true },
          select: { id: true, slug: true, name: true },
        })
      : null;

    if (templateSlug && !template) {
      return NextResponse.json(
        { message: `Template '${templateSlug}' was not found.` },
        { status: 404 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: userInput.fullName,
          phone: userInput.phone,
          email: userInput.email,
          city: userInput.city,
        },
      });

      const cv = await tx.cv.create({
        data: {
          userId: user.id,
          language: "en",
          targetJob,
          templateId: template?.id,
          sections: {
            create: {
              sectionType: "personal_info",
              content: {
                fullName: userInput.fullName,
                phone: userInput.phone,
                email: userInput.email ?? null,
                city: userInput.city ?? null,
                preferredLanguage: language,
                cvGoal: preferences?.cvGoal ?? "first_cv",
                writingStyle: preferences?.writingStyle ?? "professional",
                summaryStyle: preferences?.summaryStyle ?? "concise",
                priorityFocus: preferences?.priorityFocus ?? null,
                customInstructions: preferences?.customInstructions ?? null,
              },
              sortOrder: 0,
            },
          },
        },
      });

      return { user, cv };
    });

    return NextResponse.json(
      {
        message: "CV draft created.",
        data: {
          userId: result.user.id,
          cvId: result.cv.id,
          status: result.cv.status,
          language: result.cv.language,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/cv/create failed:", error);
    return NextResponse.json(
      { message: "Unable to create CV draft right now." },
      { status: 500 },
    );
  }
}
