import { connectDB, Product, Order } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    // Run all queries in parallel for performance
    const [
      totalProducts,
      totalOrders,
      products,
      orders,
      revenueResult,
      ordersByStatus,
      productsByCategory,
      lowStockProducts,
      outOfStockProducts,
    ] = await Promise.all([
      Product.countDocuments({}),
      Order.countDocuments({}),
      Product.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("id name price stock category featured active createdAt")
        .lean(),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: "$total" } } }]),
      Order.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Product.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
      Product.countDocuments({ stock: { $lte: 10, $gt: 0 } }),
      Product.countDocuments({ stock: { $lte: 0 } }),
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue,
        lowStockProducts,
        outOfStockProducts,
        ordersByStatus: ordersByStatus.map((o) => ({
          status: o._id,
          count: o.count,
        })),
        productsByCategory: productsByCategory.map((p) => ({
          category: p._id,
          count: p.count,
        })),
        recentProducts: products,
        recentOrders: orders,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
