import { connectDB, isUsingFallback, jsonDB } from "@/lib/db";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";

    if (!q) return NextResponse.json({ success: true, products: [] });

    if (isUsingFallback()) {
      const products = await jsonDB.findProducts({ active: true });
      const lower = q.toLowerCase();
      const filtered = products.filter((p: any) =>
        (p.name as string)?.toLowerCase().includes(lower) ||
        (p.description as string)?.toLowerCase().includes(lower) ||
        (p.category as string)?.toLowerCase().includes(lower) ||
        (p.brand as string)?.toLowerCase().includes(lower) ||
        (Array.isArray(p.tags) && p.tags.some((t: string) => t.toLowerCase().includes(lower)))
      );
      return NextResponse.json({ success: true, products: filtered.slice(0, 20), cached: false });
    }

    await connectDB();
    const products = await Product.find(
      { $text: { $search: q }, active: true },
      { score: { $meta: "textScore" } }
    ).sort({ score: { $meta: "textScore" } }).limit(20).lean();

    return NextResponse.json({ success: true, products, cached: false });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ success: false, error: "Search failed" }, { status: 500 });
  }
}
