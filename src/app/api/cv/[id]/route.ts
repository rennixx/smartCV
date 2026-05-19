import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { updateCvSchema } from "@/lib/validation/cv";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const cv = await prisma.cv.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
            city: true,
          },
        },
        template: {
          select: {
            id: true,
            slug: true,
            name: true,
          },
        },
        sections: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    if (!cv) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }

    return NextResponse.json({
      message: "CV loaded.",
      data: cv,
    });
  } catch (error) {
    console.error("GET /api/cv/[id] failed:", error);
    return NextResponse.json(
      { message: "Unable to load CV right now." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const payload = await request.json();
    const parsed = updateCvSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid CV update payload.", errors: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const cvExists = await prisma.cv.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!cvExists) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }

    const data = parsed.data;
    let templateId: string | undefined;
    if (data.templateSlug) {
      const template = await prisma.template.findFirst({
        where: { slug: data.templateSlug, isActive: true },
        select: { id: true },
      });
      if (!template) {
        return NextResponse.json(
          { message: `Template '${data.templateSlug}' was not found.` },
          { status: 404 },
        );
      }
      templateId = template.id;
    }

    const updateData: {
      language?: "ku" | "en" | "ar";
      targetJob?: string;
      generatedSummary?: string;
      status?: "draft" | "generated" | "pending_payment" | "paid" | "exported";
      templateId?: string;
    } = {};

    if (data.language) updateData.language = data.language;
    if (data.targetJob !== undefined) updateData.targetJob = data.targetJob;
    if (data.generatedSummary !== undefined) {
      updateData.generatedSummary = data.generatedSummary;
    }
    if (data.status) updateData.status = data.status;
    if (templateId) updateData.templateId = templateId;

    const updatedCv = await prisma.$transaction(async (tx) => {
      if (Object.keys(updateData).length > 0) {
        await tx.cv.update({
          where: { id },
          data: updateData,
        });
      }

      if (data.sectionType && data.content !== undefined) {
        const sectionContent =
          data.content === null
            ? Prisma.JsonNull
            : (data.content as Prisma.InputJsonValue);

        await tx.cvSection.upsert({
          where: {
            cvId_sectionType: {
              cvId: id,
              sectionType: data.sectionType,
            },
          },
          update: {
            content: sectionContent,
            sortOrder: data.sortOrder ?? 0,
          },
          create: {
            cvId: id,
            sectionType: data.sectionType,
            content: sectionContent,
            sortOrder: data.sortOrder ?? 0,
          },
        });
      }

      return tx.cv.findUnique({
        where: { id },
        include: {
          sections: {
            orderBy: { sortOrder: "asc" },
          },
        },
      });
    });

    return NextResponse.json({
      message: "CV draft updated.",
      data: updatedCv,
    });
  } catch (error) {
    console.error("PATCH /api/cv/[id] failed:", error);
    return NextResponse.json(
      { message: "Unable to update CV draft right now." },
      { status: 500 },
    );
  }
}
