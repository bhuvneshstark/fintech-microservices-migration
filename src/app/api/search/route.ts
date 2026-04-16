import { connectDB, Product } from "@/lib/db";
import { redis } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";

    if (!q) {
      return NextResponse.json({ success: true, products: [] });
    }

    // Check Redis cache first
    const cacheKey = `search:${q}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        success: true,
        products: cached,
        cached: true,
      });
    }

    // Use MongoDB text search
    const products = await Product.find(
      {
        $text: { $search: q },
        active: true,
      },
      { score: { $meta: "textScore" } }
    )
      .sort({ score: { $meta: "textScore" } })
      .limit(20)
      .lean();

    // Cache search results for 20 seconds
    await redis.set(cacheKey, products, 20);

    return NextResponse.json({ success: true, products, cached: false });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { success: false, error: "Search failed" },
      { status: 500 }
    );
  }
}
