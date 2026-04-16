import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const users = db.findAll<{ id: string; status: string }>("users");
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
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
