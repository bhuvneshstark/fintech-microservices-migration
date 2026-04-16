"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Star,
  Sparkles,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Package,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronRight,
  ShoppingCart,
  X,
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Settings,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCartStore } from "@/store/cart";
import StoreHeader from "@/components/shop/store-header";
import ProductCard, { ProductType } from "@/components/shop/product-card";
import CartDrawer from "@/components/shop/cart-drawer";
import Footer from "@/components/shop/footer";
import DashboardStats from "@/components/admin/dashboard-stats";
import ProductManagement from "@/components/admin/product-management";
import OrderManagement from "@/components/admin/order-management";

/* ─────────── Types ─────────── */
interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
}

interface AdminStats {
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

/* ─────────── Constants ─────────── */
const CATEGORIES = [
  {
    name: "Electronics",
    description: "Gadgets, audio, and smart devices",
    gradient: "from-emerald-500 to-teal-600",
    icon: "🎧",
    count: 5,
  },
  {
    name: "Clothing",
    description: "Apparel, shoes, and fashion essentials",
    gradient: "from-rose-500 to-pink-600",
    icon: "👕",
    count: 2,
  },
  {
    name: "Accessories",
    description: "Watches, bags, and daily carry items",
    gradient: "from-amber-500 to-orange-600",
    icon: "⌚",
    count: 3,
  },
  {
    name: "Furniture",
    description: "Home office and living essentials",
    gradient: "from-stone-500 to-neutral-600",
    icon: "🪑",
    count: 2,
  },
];

const TRUST_FEATURES = [
  { icon: Truck, label: "Free Shipping", desc: "On orders over $50" },
  { icon: ShieldCheck, label: "Secure Payment", desc: "256-bit SSL encryption" },
  { icon: RotateCcw, label: "Easy Returns", desc: "30-day return policy" },
  { icon: Package, label: "Fast Delivery", desc: "2-5 business days" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
];

const ADMIN_TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: ShoppingBag },
  { id: "orders", label: "Orders", icon: ClipboardList },
];

/* ─────────── Main Page ─────────── */
export default function HomePage() {
  /* State */
  const [products, setProducts] = useState<ProductType[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Admin state
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState("overview");
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [adminProducts, setAdminProducts] = useState<unknown[]>([]);
  const [adminOrders, setAdminOrders] = useState<unknown[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);

  // Cart drawer
  const [cartOpen, setCartOpen] = useState(false);

  // Checkout
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState<CheckoutForm>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
  });
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Success
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  // Product Detail Dialog
  const [detailProduct, setDetailProduct] = useState<ProductType | null>(null);

  // Cart store
  const items = useCartStore((s) => s.items);
  const getTotal = useCartStore((s) => s.getTotal);
  const clearCart = useCartStore((s) => s.clearCart);
  const addItem = useCartStore((s) => s.addItem);

  const total = getTotal();

  /* Fetch products */
  const fetchProducts = useCallback(async (sort: string, category?: string | null) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (sort) params.set("sort", sort);
      if (category) params.set("category", category);

      const [productsRes, featuredRes] = await Promise.all([
        fetch(`/api/products?${params.toString()}`),
        fetch("/api/products?featured=true"),
      ]);
      const productsData = await productsRes.json();
      const featuredData = await featuredRes.json();

      if (productsData.success) setProducts(productsData.products);
      if (featuredData.success) setFeaturedProducts(featuredData.products);
    } catch {
      // Silently handle
    } finally {
      setLoading(false);
    }
  }, []);

  /* Fetch admin data */
  const fetchAdminData = useCallback(async (tab: string) => {
    setAdminLoading(true);
    try {
      const promises: Promise<void>[] = [];

      if (tab === "overview" || !adminStats) {
        promises.push(
          fetch("/api/admin/stats")
            .then((r) => r.json())
            .then((data) => {
              if (data.success) {
                setAdminStats(data.stats);
                setAdminProducts(data.stats.recentProducts);
                setAdminOrders(data.stats.recentOrders);
              }
            })
            .catch(() => {})
        );
      }

      if (tab === "products" && adminProducts.length === 0) {
        promises.push(
          fetch("/api/products?limit=100")
            .then((r) => r.json())
            .then((data) => {
              if (data.success) setAdminProducts(data.products);
            })
            .catch(() => {})
        );
      }

      if (tab === "orders" && adminOrders.length === 0) {
        promises.push(
          fetch("/api/orders")
            .then((r) => r.json())
            .then((data) => {
              if (data.success) setAdminOrders(data.orders);
            })
            .catch(() => {})
        );
      }

      await Promise.all(promises);
    } catch {
      // silent
    } finally {
      setAdminLoading(false);
    }
  }, [adminStats, adminProducts.length, adminOrders.length]);

  /* Seed & fetch on mount */
  useEffect(() => {
    async function init() {
      try {
        await fetch("/api/seed", { method: "POST" });
      } catch {
        // Already seeded
      }
      await fetchProducts("newest");
    }
    init();
  }, [fetchProducts]);

  /* Re-fetch on sort/category change */
  useEffect(() => {
    fetchProducts(sortBy, activeCategory);
  }, [sortBy, activeCategory, fetchProducts]);

  /* Fetch admin data when tab changes */
  useEffect(() => {
    if (isAdmin) fetchAdminData(adminTab);
  }, [isAdmin, adminTab, fetchAdminData]);

  /* Scroll to success */
  useEffect(() => {
    if (orderSuccess && successRef.current) {
      successRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [orderSuccess]);

  /* Handle checkout */
  const handleCheckout = async () => {
    if (!checkoutForm.name || !checkoutForm.email || !checkoutForm.phone || !checkoutForm.address || !checkoutForm.city) {
      setCheckoutError("Please fill in all fields");
      return;
    }
    if (items.length === 0) return;

    setCheckoutLoading(true);
    setCheckoutError("");

    try {
      const payRes = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, currency: "usd" }),
      });
      const payData = await payRes.json();

      if (!payData.success) {
        setCheckoutError(payData.error || "Payment failed. Please try again.");
        setCheckoutLoading(false);
        return;
      }

      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: checkoutForm.name,
          email: checkoutForm.email,
          phone: checkoutForm.phone,
          address: checkoutForm.address,
          city: checkoutForm.city,
          total,
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
        }),
      });
      const orderData = await orderRes.json();

      if (orderData.success) {
        setOrderId(orderData.order.id);
        clearCart();
        setCheckoutOpen(false);
        setOrderSuccess(true);
        setCheckoutForm({ name: "", email: "", phone: "", address: "", city: "" });
      } else {
        setCheckoutError("Failed to create order. Please try again.");
      }
    } catch {
      setCheckoutError("Something went wrong. Please try again.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const scrollToProducts = () => {
    document.getElementById("all-products")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* ─── Header ─── */}
      <StoreHeader
        onCartClick={() => setCartOpen(true)}
        onSearchSelect={(product) => {
          setDetailProduct(product);
        }}
      />

      {/* ─── Admin Toggle Bar ─── */}
      <div className="border-b border-border/40 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-11">
            <div className="flex items-center gap-2">
              {isAdmin ? (
                <>
                  {ADMIN_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setAdminTab(tab.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                        adminTab === tab.id
                          ? "bg-emerald-100 text-emerald-700"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      <tab.icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  ))}
                </>
              ) : null}
            </div>
            <Button
              variant={isAdmin ? "default" : "ghost"}
              size="sm"
              className={`text-xs h-8 ${isAdmin ? "bg-foreground text-background hover:bg-foreground/90" : "hover:bg-muted"}`}
              onClick={() => {
                setIsAdmin(!isAdmin);
                if (!isAdmin) setAdminTab("overview");
              }}
            >
              {isAdmin ? (
                <>
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  Exit Admin
                </>
              ) : (
                <>
                  <Settings className="h-3.5 w-3.5 mr-1.5" />
                  Admin Panel
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {isAdmin ? (
            /* ═══════════ ADMIN DASHBOARD ═══════════ */
            <motion.section
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
            >
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground mt-1">Manage your store products and orders</p>
              </div>

              {adminLoading && !adminStats && !adminProducts.length && !adminOrders.length ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-28 w-full rounded-xl" />
                      </div>
                    ))}
                  </div>
                  <Skeleton className="h-64 w-full rounded-xl" />
                </div>
              ) : (
                <>
                  {adminTab === "overview" && adminStats && (
                    <DashboardStats stats={adminStats} />
                  )}

                  {adminTab === "products" && (
                    <ProductManagement initialProducts={adminProducts as Parameters<typeof ProductManagement>[0]["initialProducts"]} />
                  )}

                  {adminTab === "orders" && (
                    <OrderManagement initialOrders={adminOrders as Parameters<typeof OrderManagement>[0]["initialOrders"]} />
                  )}
                </>
              )}
            </motion.section>
          ) : (
            /* ═══════════ STORE FRONT ═══════════ */
            <motion.div
              key="store"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* ─── Hero Section ─── */}
              <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700">
                {/* Background decoration */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
                  <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-emerald-400/10 blur-3xl" />
                </div>

                <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
                  <div className="max-w-3xl">
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6 }}
                    >
                      <Badge className="mb-4 bg-white/20 text-white border-white/30 hover:bg-white/25 backdrop-blur-sm px-3 py-1 text-sm">
                        <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                        New Collection Available
                      </Badge>
                    </motion.div>

                    <motion.h1
                      className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.1 }}
                    >
                      Shop the Latest
                      <span className="block text-emerald-200">Trends</span>
                    </motion.h1>

                    <motion.p
                      className="mt-4 max-w-xl text-lg text-emerald-100/90 sm:mt-6"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    >
                      Discover premium products at unbeatable prices. From tech gadgets to fashion essentials — find everything you need.
                    </motion.p>

                    <motion.div
                      className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.3 }}
                    >
                      <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          placeholder="Search products..."
                          className="pl-11 h-12 bg-white/95 backdrop-blur-sm border-0 shadow-lg text-base focus-visible:ring-white/30"
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && e.currentTarget.value.trim()) {
                              scrollToProducts();
                            }
                          }}
                        />
                      </div>
                      <Button
                        size="lg"
                        className="h-12 bg-white text-emerald-700 hover:bg-emerald-50 shadow-lg font-semibold px-8"
                        onClick={scrollToProducts}
                      >
                        Explore Now
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </section>

              {/* ─── Trust Features Bar ─── */}
              <section className="border-b border-border/40 bg-muted/30">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
                    {TRUST_FEATURES.map((feature, i) => (
                      <motion.div
                        key={feature.label}
                        className="flex items-center gap-3"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.5 + i * 0.08 }}
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                          <feature.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{feature.label}</p>
                          <p className="text-xs text-muted-foreground hidden sm:block">{feature.desc}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              {/* ─── Featured Products ─── */}
              <section className="py-12 sm:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <motion.div
                    className="flex items-center justify-between mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="h-5 w-5 text-amber-500" />
                        <span className="text-sm font-semibold uppercase tracking-wider text-amber-600">
                          Featured
                        </span>
                      </div>
                      <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                        Trending Products
                      </h2>
                    </div>
                    <Button
                      variant="ghost"
                      className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 hidden sm:flex"
                      onClick={scrollToProducts}
                    >
                      View All
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </motion.div>

                  {loading ? (
                    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="space-y-3">
                          <Skeleton className="aspect-square w-full rounded-xl" />
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-10 w-full" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                      {featuredProducts.slice(0, 4).map((product, i) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          index={i}
                          onViewDetail={(p) => setDetailProduct(p)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* ─── Categories ─── */}
              <section className="py-12 sm:py-16 bg-muted/30">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <motion.div
                    className="text-center mb-10"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                  >
                    <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                      Shop by Category
                    </h2>
                    <p className="mt-2 text-muted-foreground">
                      Browse our curated collections across all categories
                    </p>
                  </motion.div>

                  <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
                    {CATEGORIES.map((cat, i) => (
                      <motion.button
                        key={cat.name}
                        initial={{ opacity: 0, y: 25 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: i * 0.08 }}
                        whileHover={{ y: -4 }}
                        onClick={() => {
                          setActiveCategory(activeCategory === cat.name ? null : cat.name);
                          scrollToProducts();
                        }}
                        className={`group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 shadow-sm hover:shadow-lg ${
                          activeCategory === cat.name
                            ? "ring-2 ring-emerald-500 ring-offset-2"
                            : ""
                        }`}
                      >
                        <div
                          className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-90 group-hover:opacity-100 transition-opacity`}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                        <div className="relative z-10">
                          <span className="text-4xl mb-3 block drop-shadow">{cat.icon}</span>
                          <h3 className="text-lg font-bold text-white">{cat.name}</h3>
                          <p className="mt-1 text-sm text-white/80">{cat.description}</p>
                          <div className="mt-3 flex items-center gap-1 text-sm font-medium text-white/90 group-hover:text-white">
                            {cat.count} products
                            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>

                  {activeCategory && (
                    <motion.div
                      className="mt-6 flex justify-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                        onClick={() => setActiveCategory(null)}
                      >
                        <X className="h-3.5 w-3.5 mr-1.5" />
                        Clear filter: {activeCategory}
                      </Button>
                    </motion.div>
                  )}
                </div>
              </section>

              {/* ─── All Products ─── */}
              <section id="all-products" className="py-12 sm:py-16 scroll-mt-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <motion.div
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                  >
                    <div>
                      <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                        {activeCategory ? activeCategory : "All Products"}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {loading ? "Loading..." : `${products.length} products found`}
                      </p>
                    </div>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="w-full sm:w-[200px]">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        {SORT_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </motion.div>

                  {loading ? (
                    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="space-y-3">
                          <Skeleton className="aspect-square w-full rounded-xl" />
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="h-10 w-full" />
                        </div>
                      ))}
                    </div>
                  ) : products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
                        <Search className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold">No products found</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Try a different category or sort option
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
                      {products.map((product, i) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          index={i}
                          onViewDetail={(p) => setDetailProduct(p)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* ─── Order Success ─── */}
              <AnimatePresence>
                {orderSuccess && (
                  <motion.section
                    ref={successRef}
                    className="py-12 sm:py-16 bg-emerald-50"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="mx-auto max-w-lg px-4 sm:px-6">
                      <motion.div
                        className="text-center space-y-4"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                      >
                        <motion.div
                          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 200,
                            damping: 15,
                            delay: 0.3,
                          }}
                        >
                          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                        </motion.div>
                        <div>
                          <h2 className="text-2xl font-bold text-emerald-800">
                            Order Placed Successfully!
                          </h2>
                          <p className="mt-2 text-emerald-700">
                            Thank you for your purchase. Your order has been confirmed.
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800">
                          Order ID: {orderId.slice(0, 8).toUpperCase()}
                        </div>
                        <p className="text-sm text-emerald-600/80">
                          You will receive a confirmation email shortly.
                        </p>
                        <Button
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => setOrderSuccess(false)}
                        >
                          Continue Shopping
                        </Button>
                      </motion.div>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ─── Cart Drawer ─── */}
      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        onCheckout={() => {
          if (items.length === 0) return;
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* ─── Product Detail Dialog ─── */}
      <Dialog open={!!detailProduct} onOpenChange={(open) => !open && setDetailProduct(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          {detailProduct && (
            <>
              <div
                className={`aspect-video w-full rounded-lg bg-gradient-to-br ${
                  detailProduct.category === "Electronics"
                    ? "from-emerald-400 via-teal-400 to-cyan-400"
                    : detailProduct.category === "Clothing"
                    ? "from-rose-400 via-pink-400 to-fuchsia-400"
                    : detailProduct.category === "Accessories"
                    ? "from-amber-400 via-orange-400 to-yellow-400"
                    : "from-stone-400 via-neutral-400 to-zinc-400"
                } flex items-center justify-center`}
              >
                <span className="text-8xl select-none drop-shadow-lg">
                  {detailProduct.category === "Electronics"
                    ? "🎧"
                    : detailProduct.category === "Clothing"
                    ? "👕"
                    : detailProduct.category === "Accessories"
                    ? "⌚"
                    : "🪑"}
                </span>
              </div>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {detailProduct.category}
                  </Badge>
                  {detailProduct.featured && (
                    <Badge className="bg-amber-500 text-white border-0 text-xs">
                      Featured
                    </Badge>
                  )}
                </div>
                <DialogTitle className="text-xl">{detailProduct.name}</DialogTitle>
                <DialogDescription className="text-sm leading-relaxed">
                  {detailProduct.description}
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.round(detailProduct.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-transparent text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {detailProduct.rating} ({detailProduct.reviewCount} reviews)
                </span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold">
                  ${detailProduct.price.toFixed(2)}
                </span>
                {detailProduct.comparePrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${detailProduct.comparePrice.toFixed(2)}
                  </span>
                )}
                {detailProduct.comparePrice && (
                  <Badge className="bg-emerald-600 text-white border-0">
                    Save ${(detailProduct.comparePrice - detailProduct.price).toFixed(2)}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Package className="h-4 w-4" />
                {detailProduct.stock > 0 ? (
                  <span>{detailProduct.stock} in stock</span>
                ) : (
                  <span className="text-red-500 font-medium">Out of stock</span>
                )}
              </div>
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11"
                disabled={detailProduct.stock <= 0}
                onClick={() => {
                  addItem({
                    productId: detailProduct.id,
                    name: detailProduct.name,
                    price: detailProduct.price,
                    image: detailProduct.image,
                    quantity: 1,
                  });
                  setDetailProduct(null);
                }}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart — ${detailProduct.price.toFixed(2)}
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Checkout Modal ─── */}
      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Checkout
            </DialogTitle>
            <DialogDescription>
              Complete your purchase by filling in your details
            </DialogDescription>
          </DialogHeader>

          {/* Order Summary */}
          <div className="rounded-xl border border-border/50 bg-muted/30 p-4 space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Order Summary</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="truncate flex-1 mr-2">
                    {item.name} <span className="text-muted-foreground">x{item.quantity}</span>
                  </span>
                  <span className="font-medium shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span className="text-emerald-600 text-lg">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={checkoutForm.name}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={checkoutForm.email}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, email: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={checkoutForm.phone}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                placeholder="123 Main St, Apt 4B"
                value={checkoutForm.address}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, address: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                placeholder="New York"
                value={checkoutForm.city}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, city: e.target.value })}
              />
            </div>
          </div>

          {checkoutError && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-red-500 bg-red-50 rounded-lg px-3 py-2"
            >
              {checkoutError}
            </motion.p>
          )}

          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11 font-semibold text-base"
            disabled={checkoutLoading}
            onClick={handleCheckout}
          >
            {checkoutLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                Pay ${total.toFixed(2)}
                <ShieldCheck className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </DialogContent>
      </Dialog>

      {/* ─── Footer ─── */}
      <Footer
        onCategoryClick={(cat) => setActiveCategory(cat)}
        onSortChange={setSortBy}
        onScrollToProducts={scrollToProducts}
      />
    </div>
  );
}
