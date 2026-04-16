import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { format } from "date-fns";

export async function GET() {
  try {
    const transactions = db.findAll<{
      id: string; amount: number; status: string; type: string; createdAt: string;
    }>("transactions");
    const payments = db.findAll<{
      id: string; amount: number; method: string; status: string; createdAt: string;
    }>("payments");

    // Revenue over time (last 30 days)
    const now = new Date();
    const days: string[] = [];
    const revenueData: number[] = [];
    const transactionVolumeData: number[] = [];

    for (let i = 29; i >= 0; i--) {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      const dayStr = format(day, "MMM dd");
      days.push(dayStr);

      const dayTransactions = transactions.filter((t) => {
        const d = new Date(t.createdAt);
        return d.toDateString() === day.toDateString();
      });

      revenueData.push(
        dayTransactions.filter((t) => t.status === "completed").reduce((sum, t) => sum + t.amount, 0)
      );
      transactionVolumeData.push(dayTransactions.length);
    }

    // Payment methods breakdown
    const methodCounts: Record<string, number> = {};
    const methodAmounts: Record<string, number> = {};
    payments.forEach((p) => {
      methodCounts[p.method] = (methodCounts[p.method] || 0) + 1;
      if (p.status === "succeeded") {
        methodAmounts[p.method] = (methodAmounts[p.method] || 0) + p.amount;
      }
    });

    const paymentMethods = Object.keys(methodCounts).map((method) => ({
      method,
      count: methodCounts[method],
      amount: methodAmounts[method] || 0,
    }));

    // Transaction status breakdown
    const statusCounts: Record<string, number> = {};
    transactions.forEach((t) => {
      statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
    });

    const transactionStatuses = Object.keys(statusCounts).map((status) => ({
      status,
      count: statusCounts[status],
    }));

    // Transaction type breakdown
    const typeCounts: Record<string, number> = {};
    const typeAmounts: Record<string, number> = {};
    transactions.forEach((t) => {
      typeCounts[t.type] = (typeCounts[t.type] || 0) + 1;
      if (t.status === "completed") {
        typeAmounts[t.type] = (typeAmounts[t.type] || 0) + t.amount;
      }
    });

    const transactionTypes = Object.keys(typeCounts).map((type) => ({
      type,
      count: typeCounts[type],
      amount: typeAmounts[type] || 0,
    }));

    // Service latency (simulated)
    const serviceHealth = db.findAll<{ service: string; responseTime: number }>("serviceHealth");
    const serviceLatency = serviceHealth.map((s) => ({
      service: s.service,
      responseTime: s.responseTime,
    }));

    return NextResponse.json({
      success: true,
      revenue: {
        labels: days,
        data: revenueData,
      },
      transactionVolume: {
        labels: days,
        data: transactionVolumeData,
      },
      paymentMethods,
      transactionStatuses,
      transactionTypes,
      serviceLatency,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
