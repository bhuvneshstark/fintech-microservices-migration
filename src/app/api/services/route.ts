import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const services = await prisma.serviceHealth.findMany();
    return NextResponse.json({
      success: true,
      services: services.map((s) => ({
        service: s.service,
        status: s.status,
        uptime: s.uptime,
        responseTime: s.responseTime,
        lastCheck: s.lastCheck.toISOString(),
        requestsToday: s.requestsToday,
        errorsToday: s.errorsToday,
      })),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
