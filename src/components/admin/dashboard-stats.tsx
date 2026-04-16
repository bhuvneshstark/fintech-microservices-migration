"use client";

import { motion } from "framer-motion";
import {
  IndianRupee,
  Package,
  ShoppingCart,
  AlertTriangle,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface StatsData {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  ordersByStatus: { status: string; count: number }[];
  productsByCategory: { category: string; count: number }[];
  recentProducts: {
    id: string;
    name: string;
    price: number;
    stock: number;
    category: string;
    featured: boolean;
    active: boolean;
  }[];
  recentOrders: {
    id: string;
    name: string;
    email: string;
    total: number;
    status: string;
    createdAt: string;
    items: { name: string; quantity: number; price: number }[];
  }[];
}

interface DashboardStatsProps {
  stats: StatsData;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function DashboardStats({ stats }: DashboardStatsProps) {
  const statCards = [
    {
      label: "Total Revenue",
      value: formatPrice(stats.totalRevenue),
      icon: IndianRupee,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders.toString(),
      icon: ShoppingCart,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Total Products",
      value: stats.totalProducts.toString(),
      icon: Package,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      label: "Low Stock Items",
      value: stats.lowStockProducts.toString(),
      icon: AlertTriangle,
      color: stats.lowStockProducts > 0 ? "text-amber-600" : "text-emerald-600",
      bg: stats.lowStockProducts > 0 ? "bg-amber-50" : "bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
          >
            <Card className="border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Orders by Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.35 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Orders by Status</h3>
              </div>
              <div className="space-y-3">
                {stats.ordersByStatus.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No orders yet</p>
                ) : (
                  stats.ordersByStatus.map((item) => {
                    const maxCount = Math.max(...stats.ordersByStatus.map((o) => o.count), 1);
                    return (
                      <div key={item.status} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[item.status] || "bg-gray-100 text-gray-800"}`}>
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </span>
                          <span className="font-semibold">{item.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${
                              item.status === "delivered"
                                ? "bg-emerald-500"
                                : item.status === "cancelled"
                                ? "bg-red-500"
                                : item.status === "pending"
                                ? "bg-yellow-500"
                                : "bg-blue-500"
                            }`}
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.count / maxCount) * 100}%` }}
                            transition={{ duration: 0.6, delay: 0.5 }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Products by Category */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold text-sm">Products by Category</h3>
              </div>
              <div className="space-y-3">
                {stats.productsByCategory.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No products yet</p>
                ) : (
                  stats.productsByCategory.map((item) => {
                    const maxCount = Math.max(...stats.productsByCategory.map((p) => p.count), 1);
                    return (
                      <div key={item.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">{item.category}</span>
                          <span className="font-semibold">{item.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-emerald-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.count / maxCount) * 100}%` }}
                            transition={{ duration: 0.6, delay: 0.5 }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.45 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-5">
              <h3 className="font-semibold text-sm mb-3">Recent Orders</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {stats.recentOrders.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No orders yet</p>
                ) : (
                  stats.recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between border-b border-border/30 pb-3 last:border-0 last:pb-0">
                      <div className="min-w-0 flex-1 mr-3">
                        <p className="text-sm font-medium truncate">{order.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{order.email}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-800"}`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <Card className="border-border/50">
            <CardContent className="p-5">
              <h3 className="font-semibold text-sm mb-3">Recent Products</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {stats.recentProducts.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No products yet</p>
                ) : (
                  stats.recentProducts.map((product) => (
                    <div key={product.id} className="flex items-center justify-between border-b border-border/30 pb-3 last:border-0 last:pb-0">
                      <div className="min-w-0 flex-1 mr-3">
                        <p className="text-sm font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.category} · {product.stock} in stock</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
                        {product.featured && (
                          <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-amber-100 text-amber-800">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
