import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const serviceHealth = db.findAll<Record<string, unknown>>("serviceHealth");

    const services = serviceHealth.map((s) => ({
      service: s.service,
      status: s.status,
      uptime: s.uptime,
      responseTime: s.responseTime,
      lastCheck: s.lastCheck,
      requestsToday: s.requestsToday,
      errorsToday: s.errorsToday,
    }));

    return NextResponse.json({ success: true, services });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
