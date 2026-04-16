import { connectDB, isUsingFallback, jsonDB, redis } from "@/lib/db";
import Order from "@/models/Product";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (isUsingFallback()) {
      const order = await jsonDB.createOrder({
        email: body.email, name: body.name, address: body.address,
        city: body.city, phone: body.phone, total: body.total, status: "confirmed",
        items: body.items,
      });
      // Update stock
      for (const item of body.items) {
        const product = await jsonDB.findProductById(item.productId);
        if (product) {
          await jsonDB.updateProduct(item.productId, { stock: (product.stock as number) - item.quantity });
        }
      }
      return NextResponse.json({ success: true, order });
    }

    await connectDB();
    const { default: OrderModel } = await import("@/models/Order");
    const order = await OrderModel.create({
      email: body.email, name: body.name, address: body.address,
      city: body.city, phone: body.phone, total: body.total, status: "confirmed",
      items: body.items,
    });
    for (const item of body.items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
    }
    try { await redis.invalidatePattern("product:*"); } catch {}

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Order POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to create order" }, { status: 500 });
  }
}

export async function GET() {
  try {
    if (isUsingFallback()) {
      const orders = await jsonDB.findOrders();
      return NextResponse.json({ success: true, orders });
    }

    await connectDB();
    const { default: OrderModel } = await import("@/models/Order");
    const orders = await OrderModel.find().sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch orders" }, { status: 500 });
  }
}
