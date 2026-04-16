import { connectDB, isUsingFallback, jsonDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (isUsingFallback()) {
      const totalProducts = await jsonDB.countProducts({});
      const totalOrders = await jsonDB.countOrders();
      const recentProducts = await jsonDB.findProducts({}, { createdAt: -1 }, 0, 5);
      const recentOrders = await jsonDB.findOrders({ createdAt: -1 }, 5);
      const { totalRevenue, ordersByStatus } = await jsonDB.aggregateOrders();

      // Count by category
      const productsByCategory: Record<string, number> = {};
      const allProducts = await jsonDB.findProducts({});
      allProducts.forEach((p: any) => {
        productsByCategory[p.category] = (productsByCategory[p.category] || 0) + 1;
      });

      // Low stock count
      const lowStockProducts = allProducts.filter((p: any) => p.stock <= 10 && p.stock > 0).length;
      const outOfStockProducts = allProducts.filter((p: any) => p.stock <= 0).length;

      return NextResponse.json({
        success: true,
        stats: {
          totalProducts, totalOrders, totalRevenue,
          lowStockProducts, outOfStockProducts,
          ordersByStatus: Object.entries(ordersByStatus).map(([status, count]) => ({ status, count })),
          productsByCategory: Object.entries(productsByCategory).map(([category, count]) => ({ category, count })),
          recentProducts, recentOrders,
        },
      });
    }

    await connectDB();
    const Product = (await import("@/models/Product")).default;
    const OrderModel = (await import("@/models/Order")).default;

    const [totalProducts, totalOrders, products, orders] = await Promise.all([
      Product.countDocuments({}),
      OrderModel.countDocuments({}),
      Product.find().sort({ createdAt: -1 }).limit(5).select("id name price stock category featured active createdAt").lean(),
      OrderModel.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const totalRevenue = await OrderModel.aggregate([{ $group: { _id: null, total: { $sum: "$total" } } }]);
    const ordersByStatus = await OrderModel.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
    const productsByCategory = await Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]);
    const lowStockProducts = await Product.countDocuments({ stock: { $lte: 10, $gt: 0 } });
    const outOfStockProducts = await Product.countDocuments({ stock: { $lte: 0 } });

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts, totalOrders,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
        lowStockProducts, outOfStockProducts,
        ordersByStatus: ordersByStatus.map((o) => ({ status: o._id, count: o.count })),
        productsByCategory: productsByCategory.map((p) => ({ category: p._id, count: p.count })),
        recentProducts: products, recentOrders: orders,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch stats" }, { status: 500 });
  }
}
