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

    cache.set(`product:${id}`, product);

    return NextResponse.json({ success: true, product, cached: false });
  } catch (error) {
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
    const { id } = await params;
    const body = await request.json();

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    const product = await db.product.update({
      where: { id },
      data: {
        name: body.name ?? existing.name,
        slug: body.slug ?? existing.slug,
        description: body.description ?? existing.description,
        price: body.price ?? existing.price,
        comparePrice: body.comparePrice ?? existing.comparePrice,
        image: body.image ?? existing.image,
        category: body.category ?? existing.category,
        tags: body.tags !== undefined ? JSON.stringify(body.tags) : existing.tags,
        stock: body.stock ?? existing.stock,
        rating: body.rating ?? existing.rating,
        reviewCount: body.reviewCount ?? existing.reviewCount,
        featured: body.featured ?? existing.featured,
        active: body.active ?? existing.active,
      },
    });

    // Invalidate caches
    cache.invalidatePattern("product:");
    cache.invalidatePattern("search:");
    cache.invalidatePattern("products:");

    return NextResponse.json({ success: true, product });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Delete related cart items and order items
    await db.cartItem.deleteMany({ where: { productId: id } });
    await db.orderItem.deleteMany({ where: { productId: id } });

    await db.product.delete({ where: { id } });

    // Invalidate caches
    cache.invalidatePattern("product:");
    cache.invalidatePattern("search:");
    cache.invalidatePattern("products:");

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
