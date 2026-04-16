import { db } from "@/lib/db";
import { cache } from "@/lib/cache";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const order = await db.order.create({
      data: {
        email: body.email,
        name: body.name,
        address: body.address,
        city: body.city,
        phone: body.phone,
        total: body.total,
        status: "confirmed",
        items: {
          create: body.items.map(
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
        },
      },
    });

    // Update stock
    for (const item of body.items) {
      await db.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Invalidate product caches
    cache.invalidatePattern("product:");
    cache.invalidatePattern("search:");
    cache.invalidatePattern("products:");

    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const orders = await db.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
      take: 50,
    });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
