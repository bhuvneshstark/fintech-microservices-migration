import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";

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

    // Validate both users exist and are active
    const sender = db.findById<Record<string, unknown>>("users", fromUserId);
    const receiver = db.findById<Record<string, unknown>>("users", toUserId);

    if (!sender) {
      return NextResponse.json({ success: false, error: "Request from user not found" }, { status: 404 });
    }
    if (!receiver) {
      return NextResponse.json({ success: false, error: "Request to user not found" }, { status: 404 });
    }

    const requestAmount = Math.round(Number(amount) * 100) / 100;

    const moneyRequest = {
      id: generateId("mrq"),
      fromUserId,
      toUserId,
      amount: requestAmount,
      currency: "INR",
      description: description || "Money request",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    db.insert("moneyRequests", moneyRequest);

    // Add audit log
    db.insert("auditLogs", {
      id: generateId("log"),
      service: "payment-service",
      action: "request.create",
      userId: fromUserId,
      details: `Money request of ₹${requestAmount.toLocaleString("en-IN")} from ${sender.name as string} to ${receiver.name as string}`,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, request: moneyRequest });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
