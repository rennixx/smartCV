import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { submitPaymentSchema } from "@/lib/validation/payment";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = submitPaymentSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid payment payload.", errors: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { cvId, amountIqd, method, transactionId, screenshotUrl } = parsed.data;
    const cv = await prisma.cv.findUnique({
      where: { id: cvId },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!cv) {
      return NextResponse.json({ message: "CV not found." }, { status: 404 });
    }

    const payment = await prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          userId: cv.userId,
          cvId: cv.id,
          amountIqd,
          method,
          transactionId,
          screenshotUrl,
          status: "pending",
        },
      });

      await tx.cv.update({
        where: { id: cv.id },
        data: {
          status: "pending_payment",
        },
      });

      return created;
    });

    return NextResponse.json(
      {
        message: "Payment proof submitted. Awaiting admin approval.",
        data: {
          paymentId: payment.id,
          status: payment.status,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/payments/submit failed:", error);
    return NextResponse.json(
      { message: "Unable to submit payment right now." },
      { status: 500 },
    );
  }
}
