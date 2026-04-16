import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required" }, { status: 400 });
    }

    const user = db.findById<Record<string, unknown>>("users", userId);
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const allUsers = db.findAll<Record<string, unknown>>("users");
    const walletTransactions = db.findAll<Record<string, unknown>>("walletTransactions")
      .filter((wt) => wt.userId === userId)
      .sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());

    const moneyRequests = db.findAll<Record<string, unknown>>("moneyRequests")
      .filter((mr) => mr.toUserId === userId || mr.fromUserId === userId)
      .sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());

    const pendingRequests = moneyRequests.filter((mr) => mr.status === "pending");
    const recentActivity = walletTransactions.slice(0, 5);

    return NextResponse.json({
      success: true,
      balance: user.walletBalance as number,
      userId,
      activity: recentActivity.map((wa) => ({
        id: wa.id,
        type: wa.type,
        amount: wa.amount,
        description: wa.description,
        method: wa.method,
        createdAt: wa.createdAt,
        balance: wa.balance,
      })),
      walletTransactions: walletTransactions.map((wa) => ({
        id: wa.id,
        type: wa.type,
        amount: wa.amount,
        description: wa.description,
        method: wa.method,
        createdAt: wa.createdAt,
        balance: wa.balance,
      })),
      moneyRequests: moneyRequests.map((mr) => ({
        id: mr.id,
        fromUserId: mr.fromUserId,
        toUserId: mr.toUserId,
        amount: mr.amount,
        description: mr.description,
        status: mr.status,
        createdAt: mr.createdAt,
      })),
      pendingRequests: pendingRequests.map((mr) => ({
        id: mr.id,
        fromUserId: mr.fromUserId,
        toUserId: mr.toUserId,
        amount: mr.amount,
        description: mr.description,
        status: mr.status,
        createdAt: mr.createdAt,
      })),
      allUsers: allUsers.map((u) => ({
        id: u.id,
        name: u.name,
        bank: u.bank,
        accountLast4: u.accountLast4,
        status: u.status,
      })),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromUserId, toUserId, amount, method, description } = body;

    if (!fromUserId || !toUserId || !amount || amount <= 0) {
      return NextResponse.json(
        { success: false, error: "fromUserId, toUserId, and a positive amount are required" },
        { status: 400 }
      );
    }

    if (fromUserId === toUserId) {
      return NextResponse.json({ success: false, error: "Cannot transfer to yourself" }, { status: 400 });
    }

    const validMethods = ["upi", "bank_transfer", "wallet"];
    const paymentMethod = validMethods.includes(method) ? method : "upi";

    // Find both users
    const allUsers = db.readDb();
    const usersArr = (allUsers.users || []) as Array<Record<string, unknown>>;
    const senderIndex = usersArr.findIndex((u) => u.id === fromUserId);
    const receiverIndex = usersArr.findIndex((u) => u.id === toUserId);

    if (senderIndex === -1) {
      return NextResponse.json({ success: false, error: "Sender not found" }, { status: 404 });
    }
    if (receiverIndex === -1) {
      return NextResponse.json({ success: false, error: "Recipient not found" }, { status: 404 });
    }

    const sender = usersArr[senderIndex];
    const receiver = usersArr[receiverIndex];

    // Validate both users are active
    if (sender.status !== "active") {
      return NextResponse.json({ success: false, error: "Sender account is not active" }, { status: 400 });
    }
    if (receiver.status !== "active") {
      return NextResponse.json({ success: false, error: "Recipient account is not active" }, { status: 400 });
    }

    // Check sufficient balance
    const senderBalance = (sender.walletBalance as number) || 0;
    if (senderBalance < amount) {
      return NextResponse.json(
        { success: false, error: `Insufficient balance. You have ₹${senderBalance.toLocaleString("en-IN")}` },
        { status: 400 }
      );
    }

    const transferAmount = Math.round(Number(amount) * 100) / 100;
    const newSenderBalance = Math.round((senderBalance - transferAmount) * 100) / 100;
    const newReceiverBalance = Math.round(((receiver.walletBalance as number) + transferAmount) * 100) / 100;

    // Update sender balance
    db.update("users", fromUserId, { walletBalance: newSenderBalance });
    // Update receiver balance
    db.update("users", toUserId, { walletBalance: newReceiverBalance });

    // Create transaction record
    const transactionId = generateId("txn");
    const transaction = {
      id: transactionId,
      userId: fromUserId,
      type: "transfer",
      amount: transferAmount,
      currency: "INR",
      status: "completed",
      from: { bank: sender.bank as string, account: `****${sender.accountLast4 as string}` },
      to: { bank: receiver.bank as string, account: `****${receiver.accountLast4 as string}` },
      description: description || `Transfer to ${receiver.name as string}`,
      referenceId: generateId("ref"),
      createdAt: new Date().toISOString(),
    };
    db.insert("transactions", transaction);

    // Create sender wallet transaction (debit)
    const senderWalletTxn = {
      id: generateId("wtx"),
      userId: fromUserId,
      type: "debit",
      amount: transferAmount,
      currency: "INR",
      description: description || `Transfer to ${receiver.name as string}`,
      referenceTxnId: transactionId,
      method: paymentMethod,
      createdAt: new Date().toISOString(),
      balance: newSenderBalance,
    };
    db.insert("walletTransactions", senderWalletTxn);

    // Create receiver wallet transaction (credit)
    const receiverWalletTxn = {
      id: generateId("wtx"),
      userId: toUserId,
      type: "credit",
      amount: transferAmount,
      currency: "INR",
      description: description || `Received from ${sender.name as string}`,
      referenceTxnId: transactionId,
      method: paymentMethod,
      createdAt: new Date().toISOString(),
      balance: newReceiverBalance,
    };
    db.insert("walletTransactions", receiverWalletTxn);

    // Add audit log
    db.insert("auditLogs", {
      id: generateId("log"),
      service: "payment-service",
      action: "transfer.execute",
      userId: fromUserId,
      details: `Transferred ₹${transferAmount.toLocaleString("en-IN")} to ${receiver.name as string} via ${paymentMethod}`,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      transaction,
      senderBalance: newSenderBalance,
      receiverBalance: newReceiverBalance,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
