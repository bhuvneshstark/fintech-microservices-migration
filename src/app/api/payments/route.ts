import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    const payments = await prisma.finPayment.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json({
      success: true,
      items: payments.map((p) => ({
        id: p.id,
        userId: p.userId,
        amount: p.amount,
        currency: p.currency,
        method: p.method,
        status: p.status,
        stripePaymentId: p.stripePaymentId,
        orderId: p.orderId,
        createdAt: p.createdAt.toISOString(),
      })),
      total: payments.length,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
