import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const auditLogs = db.findAll<Record<string, unknown>>("auditLogs");

    const logs = auditLogs.map((log) => ({
      id: log.id,
      service: log.service,
      action: log.action,
      userId: log.userId,
      details: log.details,
      timestamp: log.timestamp,
    }));

    return NextResponse.json({ success: true, logs, total: logs.length });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
