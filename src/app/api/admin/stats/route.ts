import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [totalProducts, totalOrders, products, orders] = await Promise.all([
      db.product.count(),
      db.order.count(),
      db.product.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, price: true, stock: true, category: true, featured: true, active: true },
      }),
      db.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { items: true },
      }),
    ]);

    const totalRevenue = await db.order.aggregate({
      _sum: { total: true },
    });

    const ordersByStatus = await db.order.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    const productsByCategory = await db.product.groupBy({
      by: ["category"],
      _count: { category: true },
    });

    const lowStockProducts = await db.product.count({
      where: { stock: { lte: 10 } },
    });

    const outOfStockProducts = await db.product.count({
      where: { stock: { lte: 0 } },
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue: totalRevenue._sum.total || 0,
        lowStockProducts,
        outOfStockProducts,
        ordersByStatus: ordersByStatus.map((o) => ({
          status: o.status,
          count: o._count.status,
        })),
        productsByCategory: productsByCategory.map((p) => ({
          category: p.category,
          count: p._count.category,
        })),
        recentProducts: products,
        recentOrders: orders,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
