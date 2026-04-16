import { connectDB, Product, CartItem, Order } from "@/lib/db";
import { redis } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    // Check Redis cache first
    const cached = await redis.get(`product:${id}`);
    if (cached) {
      return NextResponse.json({ success: true, product: cached, cached: true });
    }

    const product = await Product.findById(id).lean();

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Cache for 5 minutes
    await redis.set(`product:${id}`, product, 300);

    return NextResponse.json({ success: true, product, cached: false });
  } catch (error) {
    console.error("Product GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const existing = await Product.findById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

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

    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
    }).lean();

    // Invalidate all related caches
    await redis.invalidatePattern("product:*");
    await redis.invalidatePattern("search:*");

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product PUT error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const existing = await Product.findById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Delete related cart items
    await CartItem.deleteMany({ productId: id });

    // Delete from orders items (update orders)
    await Order.updateMany(
      { "items.productId": id },
      { $pull: { items: { productId: id } } }
    );

    await Product.findByIdAndDelete(id);

    // Invalidate caches
    await redis.invalidatePattern("product:*");
    await redis.invalidatePattern("search:*");

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch (error) {
    console.error("Product DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
