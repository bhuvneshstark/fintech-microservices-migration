import { connectDB, Order, Product } from "@/lib/db";
import { redis } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await connectDB();

    const body = await request.json();

    // Create order with items
    const order = await Order.create({
      email: body.email,
      name: body.name,
      address: body.address,
      city: body.city,
      phone: body.phone,
      total: body.total,
      status: "confirmed",
      items: body.items.map(
        (item: {
          productId: string;
          name: string;
          price: number;
          quantity: number;
          image: string;
        }) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })
      ),
    });

    // Update stock for each item
    for (const item of body.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // Invalidate product caches
    await redis.invalidatePattern("product:*");
    await redis.invalidatePattern("search:*");

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Order POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDB();

    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
