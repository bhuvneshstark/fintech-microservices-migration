import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const fromDate = searchParams.get("fromDate");
    const toDate = searchParams.get("toDate");
    const userId = searchParams.get("userId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    let transactions = db.findAll<Record<string, unknown>>("transactions");

    if (status) transactions = transactions.filter((t) => t.status === status);
    if (type) transactions = transactions.filter((t) => t.type === type);
    if (userId) transactions = transactions.filter((t) => t.userId === userId);
    if (fromDate) {
      const from = new Date(fromDate);
      transactions = transactions.filter((t) => new Date(t.createdAt as string) >= from);
    }
    if (toDate) {
      const to = new Date(toDate);
      transactions = transactions.filter((t) => new Date(t.createdAt as string) <= to);
    }

    transactions.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());

    const paginated = db.paginate(transactions, page, limit);

    return NextResponse.json({ success: true, ...paginated });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, type, amount, from, to, description } = body;

    if (!userId || !type || !amount) {
      return NextResponse.json({ error: "userId, type, and amount are required" }, { status: 400 });
    }

    const transaction = {
      id: generateId("txn"),
      userId,
      type,
      amount: Number(amount),
      currency: "INR",
      status: "processing",
      from: from || { bank: "SBI", account: `****${String(Math.floor(1000 + Math.random() * 9000))}` },
      to: to || { bank: "HDFC", account: `****${String(Math.floor(1000 + Math.random() * 9000))}` },
      description: description || `${type} transaction`,
      referenceId: generateId("ref"),
      createdAt: new Date().toISOString(),
    };

    db.insert("transactions", transaction);

    return NextResponse.json({ success: true, transaction }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
