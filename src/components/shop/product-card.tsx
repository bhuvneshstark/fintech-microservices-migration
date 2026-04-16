"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, Star, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useCartStore } from "@/store/cart";

export interface ProductType {
  id: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  images?: string;
  category: string;
  tags?: string;
  brand?: string;
  highlights?: string;
  specifications?: string;
  warranty?: string;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
}

interface ProductCardProps {
  product: ProductType;
  onViewDetail?: (product: ProductType) => void;
  index?: number;
}

const CATEGORY_FALLBACK: Record<string, string> = {
  Electronics: "from-emerald-400 via-teal-400 to-cyan-400",
  Clothing: "from-rose-400 via-pink-400 to-fuchsia-400",
  Accessories: "from-amber-400 via-orange-400 to-yellow-400",
  Furniture: "from-stone-400 via-neutral-400 to-zinc-400",
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${
            star <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "fill-transparent text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

export default function ProductCard({ product, onViewDetail, index = 0 }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const isOutOfStock = product.stock <= 0;
  const hasDiscount = product.comparePrice && product.comparePrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)
    : 0;

  const [imgError, setImgError] = useState(false);
  const fallbackGradient =
    CATEGORY_FALLBACK[product.category] || "from-emerald-400 to-teal-500";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Card className="group relative overflow-hidden border-border/50 bg-card shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={() => onViewDetail?.(product)}>
        {/* Image Area */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              onError={() => setImgError(true)}
              loading="lazy"
            />
          ) : (
            <div
              className={`absolute inset-0 bg-gradient-to-br ${fallbackGradient} flex items-center justify-center`}
            >
              <span className="text-4xl font-bold text-white/60">
                {product.name.charAt(0)}
              </span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-10">
            {hasDiscount && (
              <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white border-0 text-xs font-semibold px-2 py-0.5">
                {discountPercent}% OFF
              </Badge>
            )}
            {product.featured && (
              <Badge className="bg-amber-500 hover:bg-amber-600 text-white border-0 text-xs font-semibold px-2 py-0.5">
                Featured
              </Badge>
            )}
            {isOutOfStock && (
              <Badge className="bg-red-500 hover:bg-red-600 text-white border-0 text-xs font-semibold px-2 py-0.5">
                Out of Stock
              </Badge>
            )}
          </div>

          {/* Quick Actions on Hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
            {onViewDetail && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.05 }}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              >
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-10 w-10 rounded-full bg-white/90 shadow-lg hover:bg-white text-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetail(product);
                  }}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </div>

          {/* Out of stock overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/40 flex items-center justify-center z-10">
              <span className="text-sm font-bold text-red-600 bg-white/90 px-4 py-1.5 rounded-full shadow">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <CardContent className="p-4 space-y-2.5">
          {/* Category */}
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {product.category}
          </p>

          {/* Name */}
          <h3 className="font-semibold text-sm leading-tight line-clamp-2 min-h-[2.5rem] group-hover:text-emerald-700 transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5">
            <StarRating rating={product.rating} />
            <span className="text-xs text-muted-foreground">
              ({product.reviewCount})
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-foreground">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.comparePrice!)}
              </span>
            )}
          </div>

          {/* Add to Cart */}
          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow-md transition-all duration-200"
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              addItem({
                productId: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1,
              });
            }}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
