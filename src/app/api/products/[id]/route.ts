import { connectDB, isUsingFallback, jsonDB, redis } from "@/lib/db";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (isUsingFallback()) {
      const product = await jsonDB.findProductById(id);
      if (!product) {
        return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, product, cached: false });
    }

    await connectDB();

    const cached = await redis.get(`product:${id}`);
    if (cached) {
      return NextResponse.json({ success: true, product: cached, cached: true });
    }

    const product = await Product.findById(id).lean();
    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    try { await redis.set(`product:${id}`, product, 300); } catch {}

    return NextResponse.json({ success: true, product, cached: false });
  } catch (error) {
    console.error("Product GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> } ) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (isUsingFallback()) {
      const existing = await jsonDB.findProductById(id);
      if (!existing) return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
      const product = await jsonDB.updateProduct(id, body);
      return NextResponse.json({ success: true, product });
    }

    await connectDB();
    const existing = await Product.findById(id);
    if (!existing) return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });

    const updateData: Record<string, unknown> = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.slug !== undefined) updateData.slug = body.slug;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.price !== undefined) updateData.price = body.price;
    if (body.comparePrice !== undefined) updateData.comparePrice = body.comparePrice;
    if (body.image !== undefined) updateData.image = body.image;
    if (body.category !== undefined) updateData.category = body.category;
    if (body.tags !== undefined) updateData.tags = body.tags;
    if (body.stock !== undefined) updateData.stock = body.stock;
    if (body.rating !== undefined) updateData.rating = body.rating;
    if (body.reviewCount !== undefined) updateData.reviewCount = body.reviewCount;
    if (body.featured !== undefined) updateData.featured = body.featured;
    if (body.active !== undefined) updateData.active = body.active;

    const product = await Product.findByIdAndUpdate(id, updateData, { new: true }).lean();

    try { await redis.invalidatePattern("product:*"); } catch {}
    try { await redis.invalidatePattern("search:*"); } catch {}

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product PUT error:", error);
    return NextResponse.json({ success: false, error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    if (isUsingFallback()) {
      const existing = await jsonDB.findProductById(id);
      if (!existing) return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
      await jsonDB.deleteProduct(id);
      return NextResponse.json({ success: true, message: "Product deleted" });
    }

    await connectDB();
    const existing = await Product.findById(id);
    if (!existing) return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });

    await Product.findByIdAndDelete(id);

    try { await redis.invalidatePattern("product:*"); } catch {}
    try { await redis.invalidatePattern("search:*"); } catch {}

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch (error) {
    console.error("Product DELETE error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete product" }, { status: 500 });
  }
}
