import { db } from "@/lib/db";
import { cache } from "@/lib/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check cache first (Redis pattern)
    const cached = cache.get(`product:${id}`);
    if (cached) {
      return NextResponse.json({ success: true, product: cached, cached: true });
    }

    const product = await db.product.findUnique({ where: { id } });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Store in cache for 30 seconds
    cache.set(`product:${id}`, product);

    return NextResponse.json({ success: true, product, cached: false });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}
