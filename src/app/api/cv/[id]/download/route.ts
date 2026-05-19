import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

type Params = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const cv = await prisma.cv.findUnique({
      where: { id },
      select: {
        id: true,
        isPaid: true,
        pdfUrl: true,
        status: true,
      },
    });

    if (!cv) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }
    if (!cv.isPaid) {
      return NextResponse.json(
        { message: "Payment approval is required before download." },
        { status: 403 },
      );
    }

    return NextResponse.json({
      message: "Download is available.",
      data: {
        cvId: cv.id,
        status: cv.status,
        pdfUrl: cv.pdfUrl,
      },
    });
  } catch (error) {
    console.error("GET /api/cv/[id]/download failed:", error);
    return NextResponse.json(
      { message: "Unable to load download details right now." },
      { status: 500 },
    );
  }
}
