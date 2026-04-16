import { db } from "@/lib/db";
import { cache } from "@/lib/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim().toLowerCase() || "";

    if (!q) {
      return NextResponse.json({ success: true, products: [] });
    }

    // Check cache (Redis pattern)
    const cacheKey = `search:${q}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return NextResponse.json({
        success: true,
        products: cached,
        cached: true,
      });
    }

    const products = await db.product.findMany({
      where: {
        active: true,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
          { category: { contains: q } },
          { tags: { contains: q } },
        ],
      },
      take: 20,
    });

    // Cache search results for 20 seconds
    cache.set(cacheKey, products, 20 * 1000);

    return NextResponse.json({ success: true, products, cached: false });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Search failed" },
      { status: 500 }
    );
  }
}
