import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromUserId, toUserId, amount, description } = body;

    if (!fromUserId || !toUserId || !amount || amount <= 0) {
      return NextResponse.json(
        { success: false, error: "fromUserId, toUserId, and a positive amount are required" },
        { status: 400 }
      );
    }

    if (fromUserId === toUserId) {
      return NextResponse.json({ success: false, error: "Cannot request money from yourself" }, { status: 400 });
    }

    const sender = await prisma.finUser.findUnique({ where: { id: fromUserId } });
    const receiver = await prisma.finUser.findUnique({ where: { id: toUserId } });

    if (!sender) return NextResponse.json({ success: false, error: "Request from user not found" }, { status: 404 });
    if (!receiver) return NextResponse.json({ success: false, error: "Request to user not found" }, { status: 404 });

    const requestAmount = Math.round(Number(amount) * 100) / 100;

    const moneyRequest = await prisma.moneyRequest.create({
      data: {
        fromUserId, toUserId, amount: requestAmount,
        currency: "INR",
        description: description || "Money request",
        status: "pending",
      },
    });

    await prisma.auditLog.create({
      data: {
        service: "payment-service", action: "request.create", userId: fromUserId,
        details: `Money request of ₹${requestAmount.toLocaleString("en-IN")} from ${sender.name} to ${receiver.name}`,
      },
    });

    return NextResponse.json({ success: true, request: moneyRequest });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
