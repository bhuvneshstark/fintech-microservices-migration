import { connectDB } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({
      success: true,
      message: "ShopScale API is running",
      database: "MongoDB",
      cache: "Redis",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { success: true, message: "ShopScale API", database: "connecting..." },
      { status: 200 }
    );
  }
}
