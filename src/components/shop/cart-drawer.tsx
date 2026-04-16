"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { useCartStore } from "@/store/cart";

const CATEGORY_GRADIENTS: Record<string, string> = {
  Electronics: "from-emerald-400 via-teal-400 to-cyan-400",
  Clothing: "from-rose-400 via-pink-400 to-fuchsia-400",
  Accessories: "from-amber-400 via-orange-400 to-yellow-400",
  Furniture: "from-stone-400 via-neutral-400 to-zinc-400",
};

const CATEGORY_ICONS: Record<string, string> = {
  Electronics: "🎧",
  Clothing: "👕",
  Accessories: "⌚",
  Furniture: "🪑",
};

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCheckout: () => void;
}

function getItemCategory(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("headphone") || n.includes("speaker") || n.includes("keyboard") || n.includes("tracker") || n.includes("charger")) return "Electronics";
  if (n.includes("shirt") || n.includes("shoes") || n.includes("running")) return "Clothing";
  if (n.includes("watch") || n.includes("bottle") || n.includes("backpack")) return "Accessories";
  return "Furniture";
}

export default function CartDrawer({ open, onOpenChange, onCheckout }: CartDrawerProps) {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const getTotal = useCartStore((s) => s.getTotal);
  const getItemCount = useCartStore((s) => s.getItemCount);

  const total = getTotal();
  const count = getItemCount();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-3">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="flex items-center gap-2 text-lg">
                <ShoppingBag className="h-5 w-5 text-emerald-600" />
                Shopping Cart
              </SheetTitle>
              <SheetDescription className="text-sm text-muted-foreground mt-1">
                {count === 0
                  ? "Your cart is empty"
                  : `${count} item${count !== 1 ? "s" : ""} in your cart`}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <Separator />

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 gap-4 px-6 py-12">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex h-24 w-24 items-center justify-center rounded-full bg-muted"
            >
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </motion.div>
            <div className="text-center space-y-1">
              <p className="font-semibold text-foreground">Your cart is empty</p>
              <p className="text-sm text-muted-foreground">
                Start shopping to add items to your cart
              </p>
            </div>
            <Button
              variant="outline"
              className="mt-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50"
              onClick={() => onOpenChange(false)}
            >
              Browse Products
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-4 py-3">
              <div className="space-y-3 pr-2">
                <AnimatePresence mode="popLayout">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.25 }}
                      className="flex gap-3 rounded-xl border border-border/50 bg-muted/30 p-3"
                    >
                      {/* Item Image */}
                      <div
                        className={`h-16 w-16 shrink-0 rounded-lg bg-gradient-to-br ${CATEGORY_GRADIENTS[getItemCategory(item.name)] || CATEGORY_GRADIENTS["Furniture"]} flex items-center justify-center`}
                      >
                        <span className="text-2xl select-none">
                          {CATEGORY_ICONS[getItemCategory(item.name)] || CATEGORY_ICONS["Furniture"]}
                        </span>
                      </div>

                      {/* Item Details */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{item.name}</p>
                        <p className="text-sm font-bold text-emerald-600 mt-0.5">
                          ${item.price.toFixed(2)}
                        </p>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 rounded-md"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity - 1)
                              }
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 rounded-md"
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity + 1)
                              }
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeItem(item.productId)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </ScrollArea>

            <Separator />

            <SheetFooter className="px-6 py-4 space-y-3">
              {/* Subtotal */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="text-lg font-bold">${total.toFixed(2)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Shipping and taxes calculated at checkout
              </p>

              {/* Checkout Button */}
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg transition-all h-12 text-base font-semibold"
                onClick={() => {
                  onOpenChange(false);
                  onCheckout();
                }}
              >
                Proceed to Checkout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
