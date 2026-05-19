import { NextResponse } from "next/server";

import { isAdminAuthorized } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    if (!isAdminAuthorized(request)) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const url = new URL(request.url);
    const status = url.searchParams.get("status");

    const payments = await prisma.payment.findMany({
      where: status
        ? {
            status:
              status === "pending" ||
              status === "approved" ||
              status === "rejected" ||
              status === "refunded"
                ? status
                : undefined,
          }
        : undefined,
      include: {
        user: {
          select: {
            fullName: true,
            phone: true,
            email: true,
            city: true,
          },
        },
        cv: {
          select: {
            id: true,
            language: true,
            targetJob: true,
            status: true,
            isPaid: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      message: "Payments loaded.",
      data: payments,
    });
  } catch (error) {
    console.error("GET /api/admin/payments failed:", error);
    return NextResponse.json(
      { message: "Unable to load payments right now." },
      { status: 500 },
    );
  }
}
