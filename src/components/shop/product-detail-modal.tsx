"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  ShoppingCart,
  Heart,
  Share2,
  Truck,
  ShieldCheck,
  RotateCcw,
  Package,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Check,
  X,
  ThumbsUp,
  IndianRupee,
  Percent,
  Zap,
  MapPin,
  Clock,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";

/* ─────────── Types ─────────── */
export interface ProductDetailType {
  id: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  images?: string | string[];
  category: string;
  tags?: string | string[];
  brand?: string;
  highlights?: string | string[];
  specifications?: Record<string, string> | string;
  warranty?: string;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
}

interface ProductDetailModalProps {
  product: ProductDetailType;
  onClose: () => void;
  onAddToCart: (product: ProductDetailType, quantity: number) => void;
  onNavigateToProduct?: (product: ProductDetailType) => void;
  similarProducts?: ProductDetailType[];
}

/* ─────────── Review Data (generated) ─────────── */
function generateReviews(product: ProductDetailType) {
  const names = [
    "Rahul S.", "Priya M.", "Amit K.", "Sneha P.", "Vikram D.",
    "Anjali R.", "Rajesh T.", "Meera J.", "Suresh N.", "Divya L.",
  ];
  const reviews = [
    "Excellent quality! Exactly as described. Fast delivery and well-packaged. Highly recommend this product to everyone.",
    "Good value for money. The product meets my expectations. Battery life is impressive. Would buy again.",
    "Decent product for the price. Some minor issues with the finish but overall a good purchase. 4 stars from me.",
    "Absolutely love it! Premium build quality and great performance. My friends are already asking where I got it.",
    "Worth every penny. The features are exactly what I needed. Customer support was also very helpful.",
  ];
  const count = Math.min(5, product.reviewCount > 10 ? 5 : 3);
  return names.slice(0, count).map((name, i) => ({
    name,
    rating: product.rating + (Math.random() - 0.5) * 0.8,
    date: `${Math.floor(Math.random() * 28) + 1} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Math.floor(Math.random() * 12)]} ${2024 + Math.floor(Math.random() * 2)}`,
    title: ["Great Product!", "Very Happy", "Good Quality", "Love It!", "Worth It!"][i],
    body: reviews[i % reviews.length],
    helpful: Math.floor(Math.random() * 50) + 5,
    verified: Math.random() > 0.3,
  }));
}

function getRatingBreakdown(rating: number, reviewCount: number) {
  const total = reviewCount;
  const base = {
    5: Math.round(total * (rating / 5) * 0.6),
    4: Math.round(total * (rating / 5) * 0.25),
    3: Math.round(total * 0.08),
    2: Math.round(total * 0.04),
    1: Math.round(total * 0.03),
  };
  // Normalize to match total
  const sum = Object.values(base).reduce((a, b) => a + b, 0);
  if (sum > 0 && sum !== total) {
    base[5] += total - sum;
  }
  return base;
}

/* ─────────── Star Rating Component ─────────── */
function StarRating({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" | "lg" }) {
  const cls = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${cls} ${
            star <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : star <= rating
              ? "fill-amber-400/50 text-amber-400"
              : "fill-transparent text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

/* ─────────── Main Component ─────────── */
export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onNavigateToProduct,
  similarProducts = [],
}: ProductDetailModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [imgErrors, setImgErrors] = useState<Set<number>>(new Set());

  const allImages = useMemo(() => {
    try {
      let parsed: string[] = [];
      if (product.images) {
        if (Array.isArray(product.images)) {
          parsed = product.images;
        } else {
          parsed = JSON.parse(product.images);
        }
      }
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure primary image is first
        const images = [product.image, ...parsed.filter((img: string) => img !== product.image)];
        return [...new Set(images)]; // Deduplicate
      }
    } catch { /* ignore */ }
    return [product.image];
  }, [product.image, product.images]);

  const highlights = useMemo(() => {
    try {
      if (!product.highlights) return [];
      return Array.isArray(product.highlights) ? product.highlights : JSON.parse(product.highlights);
    }
    catch { return []; }
  }, [product.highlights]);

  const specifications = useMemo((): Record<string, string> => {
    try {
      if (!product.specifications) return {};
      if (typeof product.specifications === "object" && !Array.isArray(product.specifications)) {
        return product.specifications as Record<string, string>;
      }
      if (typeof product.specifications === "string") {
        return JSON.parse(product.specifications);
      }
    }
    catch { /* ignore */ }
    return {};
  }, [product.specifications]);

  const reviews = useMemo(() => generateReviews(product), [product]);
  const ratingBreakdown = useMemo(() => getRatingBreakdown(product.rating, product.reviewCount), [product.rating, product.reviewCount]);

  const hasDiscount = product.comparePrice && product.comparePrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)
    : 0;
  const savings = hasDiscount ? (product.comparePrice! - product.price) : 0;

  const deliveryDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3 + Math.floor(Math.random() * 3));
    return d.toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" });
  }, []);

  const handlePrevImage = () => {
    setSelectedImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  const handleImageError = (index: number) => {
    setImgErrors((prev) => new Set(prev).add(index));
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="relative w-full min-h-screen sm:min-h-0 sm:max-w-6xl sm:my-6 bg-background sm:rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-50 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur-sm border border-border/50 shadow-sm hover:bg-muted transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="sm:p-6 lg:p-8">
            {/* ─── Breadcrumb ─── */}
            <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground mb-4 pt-2">
              <span className="hover:text-foreground cursor-pointer">Home</span>
              <ChevronRight className="h-3 w-3" />
              <span className="hover:text-foreground cursor-pointer">{product.category}</span>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
            </div>

            {/* ─── Main Content: 2 Column Layout ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
              {/* LEFT: Image Gallery */}
              <div className="lg:col-span-5 xl:col-span-5">
                <div className="sticky top-4 space-y-3">
                  {/* Main Image */}
                  <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border/30">
                    {!imgErrors.has(selectedImageIndex) ? (
                      <img
                        src={allImages[selectedImageIndex]}
                        alt={`${product.name} - Image ${selectedImageIndex + 1}`}
                        className="w-full h-full object-cover"
                        onError={() => handleImageError(selectedImageIndex)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-100">
                        <Package className="h-16 w-16 text-emerald-300" />
                      </div>
                    )}

                    {/* Navigation Arrows */}
                    {allImages.length > 1 && (
                      <>
                        <button
                          onClick={handlePrevImage}
                          className="absolute left-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur-sm shadow-md hover:bg-background transition-colors"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          onClick={handleNextImage}
                          className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur-sm shadow-md hover:bg-background transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}

                    {/* Image Counter */}
                    {allImages.length > 1 && (
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium">
                        {selectedImageIndex + 1} / {allImages.length}
                      </div>
                    )}

                    {/* Discount Badge */}
                    {hasDiscount && (
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white border-0 font-bold text-sm px-3 py-1">
                          {discountPercent}% OFF
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Thumbnails */}
                  {allImages.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {allImages.map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedImageIndex(i)}
                          className={`relative shrink-0 h-16 w-16 sm:h-20 sm:w-20 rounded-xl overflow-hidden border-2 transition-all ${
                            i === selectedImageIndex
                              ? "border-emerald-500 ring-2 ring-emerald-500/30"
                              : "border-border/50 hover:border-border"
                          }`}
                        >
                          {!imgErrors.has(i) ? (
                            <img
                              src={img}
                              alt={`Thumbnail ${i + 1}`}
                              className="w-full h-full object-cover"
                              onError={() => handleImageError(i)}
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <Package className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: Product Info */}
              <div className="lg:col-span-7 xl:col-span-7 space-y-5">
                {/* Brand */}
                {product.brand && (
                  <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wider">
                    {product.brand}
                  </p>
                )}

                {/* Title */}
                <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-tight">
                  {product.name}
                </h1>

                {/* Rating & Reviews */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-md">
                    <span className="text-sm font-bold text-emerald-700">{product.rating}</span>
                    <Star className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {product.reviewCount.toLocaleString()} Ratings & {Math.floor(product.reviewCount * 0.6).toLocaleString()} Reviews
                  </span>
                  <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50/50 text-xs">
                    <BadgeCheck className="h-3 w-3 mr-1" />
                    {product.brand || "ShopScale"} Assured
                  </Badge>
                </div>

                <Separator className="bg-border/50" />

                {/* Price Section */}
                <div className="space-y-2">
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-3xl font-bold text-foreground">
                      {formatPrice(product.price)}
                    </span>
                    {hasDiscount && (
                      <>
                        <span className="text-lg text-muted-foreground line-through">
                          {formatPrice(product.comparePrice!)}
                        </span>
                        <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                          {discountPercent}% off
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Inclusive of all taxes
                  </p>
                  {hasDiscount && (
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm font-semibold text-emerald-700">
                        You save {formatPrice(savings)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Offers Section */}
                <div className="rounded-xl border border-border/50 bg-muted/20 p-4 space-y-2.5">
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                    <Percent className="h-4 w-4 text-emerald-600" />
                    Available Offers
                  </h3>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-emerald-600 font-medium shrink-0">Bank Offer</span>
                      10% off on XYZ Credit Cards, up to ₹1,500. On orders of ₹5,000 and above
                    </p>
                    <p className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-emerald-600 font-medium shrink-0">Bank Offer</span>
                      5% Cashback on ABC Debit Card, max ₹500
                    </p>
                    <p className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-emerald-600 font-medium shrink-0">Special Price</span>
                      Get extra {Math.max(discountPercent - 5, 5)}% off (price inclusive of cashback/coupon)
                    </p>
                    <p className="text-sm text-muted-foreground flex gap-2">
                      <span className="text-emerald-600 font-medium shrink-0">No Cost EMI</span>
                      starting from {formatPrice(Math.ceil(product.price / 3))}/month
                    </p>
                  </div>
                </div>

                {/* Delivery */}
                <div className="rounded-xl border border-border/50 bg-muted/20 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div className="flex-1">
                      <span className="text-sm font-semibold">Deliver to:</span>
                      <span className="text-sm text-muted-foreground ml-1">New Delhi 110001</span>
                    </div>
                    <Button variant="link" className="text-emerald-600 p-0 h-auto text-xs">Change</Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">FREE Delivery <span className="font-normal text-muted-foreground">{deliveryDate}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-600 shrink-0" />
                    <p className="text-sm text-muted-foreground">
                      {product.stock > 10
                        ? `In Stock — Usually ships within 24 hours`
                        : product.stock > 0
                        ? `Only ${product.stock} left in stock — order soon!`
                        : "Out of Stock"
                      }
                    </p>
                  </div>
                </div>

                {/* Highlights */}
                {highlights.length > 0 && (
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-bold text-foreground">Key Highlights</h3>
                    <ul className="space-y-1.5">
                      {highlights.map((h: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Quantity + Actions */}
                <div className="space-y-4 pt-2">
                  {/* Quantity Selector */}
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold">Qty:</span>
                    <div className="flex items-center border border-border/50 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="flex h-9 w-9 items-center justify-center hover:bg-muted transition-colors"
                        disabled={quantity <= 1}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="flex h-9 w-10 items-center justify-center border-x border-border/50 text-sm font-medium">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        className="flex h-9 w-9 items-center justify-center hover:bg-muted transition-colors"
                        disabled={quantity >= product.stock}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {product.stock} available
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white h-12 text-base font-semibold shadow-lg shadow-emerald-600/20"
                      disabled={product.stock <= 0}
                      onClick={() => {
                        onAddToCart(product, quantity);
                        setQuantity(1);
                      }}
                    >
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Add to Cart
                    </Button>
                    <Button
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-white h-12 text-base font-semibold shadow-lg shadow-amber-500/20"
                      disabled={product.stock <= 0}
                      onClick={() => {
                        onAddToCart(product, quantity);
                        onClose();
                      }}
                    >
                      <Zap className="h-5 w-5 mr-2" />
                      Buy Now
                    </Button>
                  </div>

                  {/* Wishlist + Share */}
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      size="sm"
                      className={`rounded-full px-4 ${wishlisted ? "text-red-500 border-red-200 bg-red-50" : ""}`}
                      onClick={() => setWishlisted(!wishlisted)}
                    >
                      <Heart className={`h-4 w-4 mr-1.5 ${wishlisted ? "fill-red-500 text-red-500" : ""}`} />
                      {wishlisted ? "Wishlisted" : "Add to Wishlist"}
                    </Button>
                    <Button variant="ghost" size="sm" className="rounded-full px-4">
                      <Share2 className="h-4 w-4 mr-1.5" />
                      Share
                    </Button>
                  </div>
                </div>

                {/* Trust Badges */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/30 text-center">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    <span className="text-[11px] font-medium text-muted-foreground">Genuine Product</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/30 text-center">
                    <RotateCcw className="h-5 w-5 text-emerald-600" />
                    <span className="text-[11px] font-medium text-muted-foreground">7-Day Returns</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/30 text-center">
                    <Truck className="h-5 w-5 text-emerald-600" />
                    <span className="text-[11px] font-medium text-muted-foreground">Free Delivery</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ─── Tabs: Specifications / Reviews ─── */}
            <div className="mt-8 mb-4">
              <Tabs defaultValue="specs" className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0 h-auto">
                  <TabsTrigger
                    value="specs"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-3 text-sm font-semibold data-[state=active]:text-emerald-600"
                  >
                    Specifications
                  </TabsTrigger>
                  <TabsTrigger
                    value="reviews"
                    className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-3 text-sm font-semibold data-[state=active]:text-emerald-600"
                  >
                    Ratings & Reviews
                  </TabsTrigger>
                  {product.warranty && (
                    <TabsTrigger
                      value="warranty"
                      className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-3 text-sm font-semibold data-[state=active]:text-emerald-600"
                    >
                      Warranty
                    </TabsTrigger>
                  )}
                </TabsList>

                {/* Specifications Tab */}
                <TabsContent value="specs" className="mt-6">
                  <div className="rounded-xl border border-border/50 overflow-hidden">
                    <table className="w-full text-sm">
                      <tbody>
                        {Object.entries(specifications).map(([key, value], i) => (
                          <tr
                            key={key}
                            className={i % 2 === 0 ? "bg-muted/30" : "bg-background"}
                          >
                            <td className="px-4 py-3 font-medium text-muted-foreground w-2/5 sm:w-1/3 border-r border-border/30">
                              {key}
                            </td>
                            <td className="px-4 py-3 text-foreground">
                              {String(value)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>

                {/* Ratings & Reviews Tab */}
                <TabsContent value="reviews" className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Rating Summary */}
                    <div className="md:col-span-4">
                      <div className="text-center p-6 rounded-xl bg-muted/30 border border-border/50">
                        <div className="text-5xl font-bold text-foreground">{product.rating}</div>
                        <div className="mt-2 flex justify-center">
                          <StarRating rating={product.rating} size="md" />
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {product.reviewCount.toLocaleString()} ratings
                        </p>
                      </div>

                      {/* Rating Bars */}
                      <div className="mt-4 space-y-2">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const count = ratingBreakdown[star as keyof typeof ratingBreakdown] || 0;
                          const pct = product.reviewCount > 0 ? (count / product.reviewCount) * 100 : 0;
                          return (
                            <div key={star} className="flex items-center gap-2 text-sm">
                              <span className="w-3 text-right font-medium text-muted-foreground">{star}</span>
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
                              <Progress value={pct} className="h-2 flex-1" />
                              <span className="w-8 text-right text-xs text-muted-foreground">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Reviews List */}
                    <div className="md:col-span-8 space-y-4">
                      {reviews.map((review, i) => (
                        <div key={i} className="p-4 rounded-xl border border-border/50 bg-background space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold">
                                {review.name.charAt(0)}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold">{review.name}</span>
                                  {review.verified && (
                                    <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px] px-1.5 py-0 h-4">
                                      Verified
                                    </Badge>
                                  )}
                                </div>
                                <span className="text-xs text-muted-foreground">{review.date}</span>
                              </div>
                            </div>
                            <StarRating rating={review.rating} size="sm" />
                          </div>
                          <h4 className="text-sm font-semibold">{review.title}</h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <button className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted transition-colors">
                              <ThumbsUp className="h-3 w-3" />
                              Helpful ({review.helpful})
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Warranty Tab */}
                {product.warranty && (
                  <TabsContent value="warranty" className="mt-6">
                    <div className="p-6 rounded-xl border border-border/50 bg-muted/20 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                          <ShieldCheck className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">Manufacturer Warranty</h3>
                          <p className="text-sm text-muted-foreground">{product.brand || product.name}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {product.warranty}
                      </p>
                      <div className="flex gap-3 flex-wrap">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          Manufacturing defects covered
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          Free repair/replacement
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          No registration required
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                )}
              </Tabs>
            </div>

            {/* ─── Similar Products ─── */}
            {similarProducts.length > 0 && (
              <div className="mb-8 mt-8">
                <h3 className="text-lg font-bold mb-4">Similar Products</h3>
                <div className="flex gap-4 overflow-x-auto pb-3 -mx-2 px-2">
                  {similarProducts.map((sp) => (
                    <button
                      key={sp.id}
                      onClick={() => {
                        if (onNavigateToProduct) {
                          onNavigateToProduct(sp);
                        }
                      }}
                      className="shrink-0 w-40 sm:w-48 group"
                    >
                      <div className="aspect-square rounded-xl overflow-hidden bg-muted border border-border/30 mb-2">
                        <img
                          src={sp.image}
                          alt={sp.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                      <p className="text-xs font-medium text-foreground truncate group-hover:text-emerald-600 transition-colors">
                        {sp.name}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-sm font-bold">{formatPrice(sp.price)}</span>
                        {sp.comparePrice && (
                          <span className="text-xs text-muted-foreground line-through">{formatPrice(sp.comparePrice)}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {sp.rating}★
                        </span>
                        <span className="text-[11px] text-muted-foreground">({sp.reviewCount})</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
