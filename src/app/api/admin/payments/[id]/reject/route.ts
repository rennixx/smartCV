import { NextResponse } from "next/server";

import { isAdminAuthorized } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { adminDecisionSchema } from "@/lib/validation/payment";

type Params = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: Params) {
  try {
    if (!isAdminAuthorized(request)) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const payload = await request.json().catch(() => ({}));
    const parsed = adminDecisionSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid admin payload.", errors: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id },
      select: { id: true, cvId: true },
    });
    if (!payment) {
      return NextResponse.json({ message: "Payment not found." }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id },
        data: {
          status: "rejected",
          adminNote: parsed.data.adminNote,
        },
      });
      await tx.cv.update({
        where: { id: payment.cvId },
        data: {
          isPaid: false,
          status: "generated",
        },
      });
    });

    return NextResponse.json({
      message: "Payment rejected. User must resubmit proof.",
    });
  } catch (error) {
    console.error("POST /api/admin/payments/[id]/reject failed:", error);
    return NextResponse.json(
      { message: "Unable to reject payment right now." },
      { status: 500 },
    );
  }
}
