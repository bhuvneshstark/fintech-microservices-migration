import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const status = searchParams.get("status");
    const method = searchParams.get("method");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    let payments = db.findAll<Record<string, unknown>>("payments");

    if (userId) payments = payments.filter((p) => p.userId === userId);
    if (status) payments = payments.filter((p) => p.status === status);
    if (method) payments = payments.filter((p) => p.method === method);

    payments.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());

    const paginated = db.paginate(payments, page, limit);

    return NextResponse.json({ success: true, ...paginated });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, amount, method, currency } = body;

    if (!userId || !amount || !method) {
      return NextResponse.json({ error: "userId, amount, and method are required" }, { status: 400 });
    }

    const validMethods = ["upi", "card", "netbanking", "wallet"];
    if (!validMethods.includes(method)) {
      return NextResponse.json({ error: `Invalid method. Valid: ${validMethods.join(", ")}` }, { status: 400 });
    }

    const succeeded = Math.random() > 0.1;

    const payment = {
      id: generateId("pay"),
      userId,
      amount: Number(amount),
      currency: currency || "INR",
      method,
      status: succeeded ? "succeeded" : "failed",
      stripePaymentId: `pi_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 10)}`,
      orderId: generateId("ord"),
      createdAt: new Date().toISOString(),
    };

    db.insert("payments", payment);

    return NextResponse.json({
      success: succeeded,
      payment,
      message: succeeded ? "Payment processed successfully" : "Payment processing failed",
    }, { status: succeeded ? 201 : 400 });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
