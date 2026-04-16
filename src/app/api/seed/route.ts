import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateSeedData } from "@/lib/seed";

export async function POST() {
  try {
    const result = await generateSeedData(prisma);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
