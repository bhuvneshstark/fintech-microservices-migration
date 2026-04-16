import { connectDB, isUsingFallback, jsonDB, redis } from "@/lib/db";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "";
    const featured = searchParams.get("featured") === "true";
    const sort = searchParams.get("sort") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    // Build filter
    const filter: Record<string, unknown> = { active: true };
    if (category) filter.category = category;
    if (featured) filter.featured = true;

    // Build sort
    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price-low") sortOption = { price: 1 };
    else if (sort === "price-high") sortOption = { price: -1 };
    else if (sort === "rating") sortOption = { rating: -1 };

    let products;

    if (isUsingFallback()) {
      products = await jsonDB.findProducts(filter, sortOption, (page - 1) * limit, limit);
    } else {
      await connectDB();
      products = await Product.find(filter).sort(sortOption).skip((page - 1) * limit).limit(limit).lean();
    }

    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error("Products GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (isUsingFallback()) {
      const product = await jsonDB.createProduct({
        name: body.name,
        slug: body.slug || body.name.toLowerCase().replace(/\s+/g, "-"),
        description: body.description,
        price: body.price,
        comparePrice: body.comparePrice,
        image: body.image,
        images: body.images || [],
        category: body.category,
        tags: body.tags || [],
        stock: body.stock || 0,
        featured: body.featured || false,
        active: true,
        rating: 0,
        reviewCount: 0,
      });
      return NextResponse.json({ success: true, product });
    }

    await connectDB();
    const product = await Product.create({
      name: body.name,
      slug: body.slug || body.name.toLowerCase().replace(/\s+/g, "-"),
      description: body.description,
      price: body.price,
      comparePrice: body.comparePrice,
      image: body.image,
      category: body.category,
      tags: body.tags || [],
      stock: body.stock || 0,
      featured: body.featured || false,
    });

    try { await redis.invalidatePattern("product:*"); } catch {}
    try { await redis.invalidatePattern("search:*"); } catch {}

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Products POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product" },
      { status: 500 }
    );
  }
}
