import { db } from "@/lib/db";
import { NextResponse } from "next/server";

const SEED_PRODUCTS = [
  {
    name: "Wireless Bluetooth Headphones",
    slug: "wireless-bluetooth-headphones",
    description: "Premium noise-cancelling wireless headphones with 30-hour battery life, deep bass, and crystal-clear audio. Features Bluetooth 5.3, foldable design, and built-in microphone for calls.",
    price: 79.99,
    comparePrice: 129.99,
    image: "/products/headphones.jpg",
    images: '["/products/headphones.jpg"]',
    category: "Electronics",
    tags: '["wireless","bluetooth","audio","headphones"]',
    stock: 45,
    rating: 4.5,
    reviewCount: 128,
    featured: true,
  },
  {
    name: "Minimalist Leather Watch",
    slug: "minimalist-leather-watch",
    description: "Elegant minimalist watch with genuine leather strap, Japanese quartz movement, and water-resistant design. Perfect for both casual and formal occasions.",
    price: 49.99,
    comparePrice: 89.99,
    image: "/products/watch.jpg",
    images: '["/products/watch.jpg"]',
    category: "Accessories",
    tags: '["watch","leather","minimal","fashion"]',
    stock: 30,
    rating: 4.7,
    reviewCount: 89,
    featured: true,
  },
  {
    name: "Ergonomic Office Chair",
    slug: "ergonomic-office-chair",
    description: "Professional ergonomic office chair with lumbar support, adjustable height, breathable mesh back, and 360-degree swivel. Designed for long working hours.",
    price: 199.99,
    comparePrice: 349.99,
    image: "/products/chair.jpg",
    images: '["/products/chair.jpg"]',
    category: "Furniture",
    tags: '["chair","ergonomic","office","furniture"]',
    stock: 15,
    rating: 4.3,
    reviewCount: 56,
    featured: true,
  },
  {
    name: "Smart Fitness Tracker",
    slug: "smart-fitness-tracker",
    description: "Advanced fitness tracker with heart rate monitor, sleep tracking, GPS, water resistance, and 7-day battery life. Compatible with iOS and Android.",
    price: 39.99,
    comparePrice: 69.99,
    image: "/products/tracker.jpg",
    images: '["/products/tracker.jpg"]',
    category: "Electronics",
    tags: '["fitness","tracker","smart","health"]',
    stock: 60,
    rating: 4.1,
    reviewCount: 203,
    featured: false,
  },
  {
    name: "Organic Cotton T-Shirt",
    slug: "organic-cotton-tshirt",
    description: "100% organic cotton t-shirt with a relaxed fit. Sustainably sourced, eco-friendly dyes, and pre-shrunk fabric for lasting comfort.",
    price: 24.99,
    comparePrice: 34.99,
    image: "/products/tshirt.jpg",
    images: '["/products/tshirt.jpg"]',
    category: "Clothing",
    tags: '["tshirt","cotton","organic","clothing"]',
    stock: 100,
    rating: 4.4,
    reviewCount: 167,
    featured: false,
  },
  {
    name: "Portable Bluetooth Speaker",
    slug: "portable-bluetooth-speaker",
    description: "Compact waterproof Bluetooth speaker with 12-hour playtime, rich stereo sound, and built-in microphone. IPX7 rated for pool and beach use.",
    price: 34.99,
    comparePrice: 54.99,
    image: "/products/speaker.jpg",
    images: '["/products/speaker.jpg"]',
    category: "Electronics",
    tags: '["speaker","bluetooth","portable","audio"]',
    stock: 55,
    rating: 4.6,
    reviewCount: 312,
    featured: true,
  },
  {
    name: "Stainless Steel Water Bottle",
    slug: "stainless-steel-water-bottle",
    description: "Double-wall vacuum insulated water bottle. Keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, leak-proof, and sweat-proof design.",
    price: 19.99,
    comparePrice: 29.99,
    image: "/products/bottle.jpg",
    images: '["/products/bottle.jpg"]',
    category: "Accessories",
    tags: '["bottle","steel","water","eco"]',
    stock: 80,
    rating: 4.8,
    reviewCount: 445,
    featured: false,
  },
  {
    name: "Mechanical Keyboard RGB",
    slug: "mechanical-keyboard-rgb",
    description: "Full-size mechanical keyboard with hot-swappable switches, per-key RGB backlighting, and PBT keycaps. Ideal for gaming and typing enthusiasts.",
    price: 69.99,
    comparePrice: 99.99,
    image: "/products/keyboard.jpg",
    images: '["/products/keyboard.jpg"]',
    category: "Electronics",
    tags: '["keyboard","mechanical","rgb","gaming"]',
    stock: 35,
    rating: 4.4,
    reviewCount: 178,
    featured: false,
  },
  {
    name: "Canvas Backpack",
    slug: "canvas-backpack",
    description: "Durable canvas backpack with padded laptop compartment, multiple organizer pockets, and adjustable straps. Perfect for work, school, or travel.",
    price: 44.99,
    comparePrice: 64.99,
    image: "/products/backpack.jpg",
    images: '["/products/backpack.jpg"]',
    category: "Accessories",
    tags: '["backpack","canvas","travel","bags"]',
    stock: 40,
    rating: 4.2,
    reviewCount: 92,
    featured: false,
  },
  {
    name: "LED Desk Lamp",
    slug: "led-desk-lamp",
    description: "Modern LED desk lamp with 5 brightness levels, 3 color temperatures, USB charging port, and flexible gooseneck design. Eye-friendly flicker-free light.",
    price: 29.99,
    comparePrice: 49.99,
    image: "/products/lamp.jpg",
    images: '["/products/lamp.jpg"]',
    category: "Furniture",
    tags: '["lamp","led","desk","lighting"]',
    stock: 50,
    rating: 4.5,
    reviewCount: 134,
    featured: true,
  },
  {
    name: "Running Shoes Pro",
    slug: "running-shoes-pro",
    description: "Lightweight performance running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole. Designed for road and trail running.",
    price: 89.99,
    comparePrice: 139.99,
    image: "/products/shoes.jpg",
    images: '["/products/shoes.jpg"]',
    category: "Clothing",
    tags: '["shoes","running","sports","footwear"]',
    stock: 25,
    rating: 4.6,
    reviewCount: 256,
    featured: true,
  },
  {
    name: "Wireless Charging Pad",
    slug: "wireless-charging-pad",
    description: "Ultra-slim 15W wireless charging pad compatible with all Qi-enabled devices. Features LED indicator, anti-slip surface, and overheat protection.",
    price: 14.99,
    comparePrice: 24.99,
    image: "/products/charger.jpg",
    images: '["/products/charger.jpg"]',
    category: "Electronics",
    tags: '["charger","wireless","phone","tech"]',
    stock: 70,
    rating: 4.3,
    reviewCount: 189,
    featured: false,
  },
];

export async function POST() {
  try {
    // Clear existing data
    await db.orderItem.deleteMany();
    await db.order.deleteMany();
    await db.cartItem.deleteMany();
    await db.product.deleteMany();

    // Seed products
    for (const product of SEED_PRODUCTS) {
      await db.product.create({ data: product });
    }

    const count = await db.product.count();

    return NextResponse.json({
      success: true,
      message: `Seeded ${count} products successfully`,
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to seed database" },
      { status: 500 }
    );
  }
}
