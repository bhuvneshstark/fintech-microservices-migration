import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required" }, { status: 400 });
    }

    const user = await prisma.finUser.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    const walletTransactions = await prisma.walletTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const moneyRequests = await prisma.moneyRequest.findMany({
      where: { OR: [{ toUserId: userId }, { fromUserId: userId }] },
      orderBy: { createdAt: "desc" },
    });

    const pendingRequests = moneyRequests.filter((mr) => mr.status === "pending");

    return NextResponse.json({
      success: true,
      balance: user.walletBalance,
      userId,
      activity: walletTransactions.slice(0, 5).map((w) => ({
        id: w.id, type: w.type, amount: w.amount, description: w.description,
        method: w.method, createdAt: w.createdAt.toISOString(), balance: w.balance,
      })),
      walletTransactions: walletTransactions.map((w) => ({
        id: w.id, type: w.type, amount: w.amount, description: w.description,
        method: w.method, createdAt: w.createdAt.toISOString(), balance: w.balance,
      })),
      pendingRequests: pendingRequests.map((mr) => ({
        id: mr.id, fromUserId: mr.fromUserId, toUserId: mr.toUserId,
        amount: mr.amount, description: mr.description, status: mr.status,
        createdAt: mr.createdAt.toISOString(),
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

    // Use Prisma transaction for atomic balance updates
    const result = await prisma.$transaction(async (tx) => {
      const sender = await tx.finUser.findUnique({ where: { id: fromUserId } });
      const receiver = await tx.finUser.findUnique({ where: { id: toUserId } });

      if (!sender) throw new Error("Sender not found");
      if (!receiver) throw new Error("Recipient not found");
      if (sender.status !== "active") throw new Error("Sender account is not active");
      if (receiver.status !== "active") throw new Error("Recipient account is not active");
      if (sender.walletBalance < amount) {
        throw new Error(`Insufficient balance. You have ₹${sender.walletBalance.toLocaleString("en-IN")}`);
      }

      const transferAmount = Math.round(Number(amount) * 100) / 100;
      const newSenderBalance = Math.round((sender.walletBalance - transferAmount) * 100) / 100;
      const newReceiverBalance = Math.round((receiver.walletBalance + transferAmount) * 100) / 100;

      // Update balances atomically
      await tx.finUser.update({ where: { id: fromUserId }, data: { walletBalance: newSenderBalance } });
      await tx.finUser.update({ where: { id: toUserId }, data: { walletBalance: newReceiverBalance } });

      // Create transaction record
      const referenceId = `ref_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 8)}`;
      const transaction = await tx.finTransaction.create({
        data: {
          userId: fromUserId, type: "transfer", amount: transferAmount,
          currency: "INR", status: "completed",
          fromBank: sender.bank, fromAccount: `****${sender.accountLast4}`,
          toBank: receiver.bank, toAccount: `****${receiver.accountLast4}`,
          description: description || `Transfer to ${receiver.name}`,
          referenceId,
        },
      });

      // Create wallet transactions
      await tx.walletTransaction.create({
        data: {
          userId: fromUserId, type: "debit", amount: transferAmount,
          description: description || `Transfer to ${receiver.name}`,
          referenceTxnId: transaction.id, method: paymentMethod, balance: newSenderBalance,
        },
      });
      await tx.walletTransaction.create({
        data: {
          userId: toUserId, type: "credit", amount: transferAmount,
          description: description || `Received from ${sender.name}`,
          referenceTxnId: transaction.id, method: paymentMethod, balance: newReceiverBalance,
        },
      });

      // Audit log
      await tx.auditLog.create({
        data: {
          service: "payment-service", action: "transfer.execute", userId: fromUserId,
          details: `Transferred ₹${transferAmount.toLocaleString("en-IN")} to ${receiver.name} via ${paymentMethod}`,
        },
      });

      return { senderBalance: newSenderBalance, receiverBalance: newReceiverBalance, transaction };
    });

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
