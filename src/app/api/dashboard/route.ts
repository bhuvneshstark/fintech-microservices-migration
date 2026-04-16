import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const users = db.findAll<{ id: string; status: string; walletBalance: number; name: string; role: string }>("users");
    const transactions = db.findAll<{ id: string; amount: number; status: string; createdAt: string }>("transactions");
    const payments = db.findAll<{ id: string; amount: number; status: string; createdAt: string }>("payments");
    const serviceHealth = db.findAll<{ service: string; status: string; uptime: number; responseTime: number }>("serviceHealth");
    const auditLogs = db.findAll<{ id: string; service: string; action: string; timestamp: string; userId: string | null }>("auditLogs");

    const activeUsers = users.filter((u) => u.status === "active").length;
    const totalRevenue = transactions
      .filter((t) => t.status === "completed")
      .reduce((sum, t) => sum + t.amount, 0);
    const activeServices = serviceHealth.filter((s) => s.status === "healthy").length;

    const recentActivity = auditLogs.slice(0, 10).map((log) => ({
      id: log.id,
      service: log.service,
      action: log.action,
      timestamp: log.timestamp,
      userId: log.userId,
    }));

    const serviceUptime = serviceHealth.map((s) => ({
      service: s.service,
      uptime: s.uptime,
      status: s.status,
      responseTime: s.responseTime,
    }));

    // ─── Wallet & Money Request Data (for current user = first admin) ───
    const currentUser = users.find((u) => u.role === "admin") || users[0];

    const walletTransactions = db.findAll<Record<string, unknown>>("walletTransactions")
      .filter((wt) => wt.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());

    const moneyRequests = db.findAll<Record<string, unknown>>("moneyRequests")
      .filter((mr) => mr.toUserId === currentUser.id || mr.fromUserId === currentUser.id);

    const pendingRequests = moneyRequests.filter((mr) => mr.status === "pending");
    const recentWalletActivity = walletTransactions.slice(0, 5);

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
      recentActivity,
      serviceUptime,
      currentWallet: {
        balance: currentUser.walletBalance || 0,
        userId: currentUser.id,
        name: currentUser.name,
      },
      pendingRequests: pendingRequests.length,
      recentWalletActivity: recentWalletActivity.map((wa) => ({
        id: wa.id,
        type: wa.type,
        amount: wa.amount,
        description: wa.description,
        method: wa.method,
        createdAt: wa.createdAt,
        balance: wa.balance,
      })),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
