import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.finUser.findMany();
    const transactions = await prisma.finTransaction.findMany();
    const payments = await prisma.finPayment.findMany();
    const serviceHealth = await prisma.serviceHealth.findMany();
    const auditLogs = await prisma.auditLog.findMany({
      orderBy: { timestamp: "desc" },
      take: 10,
    });

    const activeUsers = users.filter((u) => u.status === "active").length;
    const totalRevenue = transactions
      .filter((t) => t.status === "completed")
      .reduce((sum, t) => sum + t.amount, 0);
    const activeServices = serviceHealth.filter((s) => s.status === "healthy").length;

    // Current user = admin or first user
    const currentUser = users.find((u) => u.role === "admin") || users[0];

    let recentWalletActivity: Array<{
      id: string; type: string; amount: number;
      description: string; method: string; createdAt: Date; balance: number;
    }> = [];
    let pendingRequestCount = 0;

    if (currentUser) {
      recentWalletActivity = (await prisma.walletTransaction.findMany({
        where: { userId: currentUser.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }));

      pendingRequestCount = await prisma.moneyRequest.count({
        where: {
          OR: [
            { fromUserId: currentUser.id },
            { toUserId: currentUser.id },
          ],
          status: "pending",
        },
      });
    }

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers: users.length,
        activeUsers,
        totalTransactions: transactions.length,
        totalPayments: payments.length,
        totalRevenue,
        activeServices,
        totalServices: serviceHealth.length,
      },
      recentActivity: auditLogs.map((log) => ({
        id: log.id,
        service: log.service,
        action: log.action,
        timestamp: log.timestamp.toISOString(),
        userId: log.userId,
      })),
      currentWallet: currentUser
        ? { balance: currentUser.walletBalance, userId: currentUser.id, name: currentUser.name }
        : null,
      pendingRequests: pendingRequestCount,
      recentWalletActivity: recentWalletActivity.map((w) => ({
        id: w.id,
        type: w.type,
        amount: w.amount,
        description: w.description,
        method: w.method,
        createdAt: w.createdAt.toISOString(),
        balance: w.balance,
      })),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
