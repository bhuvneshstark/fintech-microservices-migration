import { connectDB, isUsingFallback, jsonDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SEED_PRODUCTS = [
  {
    name: "Wireless Bluetooth Headphones",
    slug: "wireless-bluetooth-headphones",
    description: "Premium noise-cancelling wireless headphones with 30-hour battery life, deep bass, and crystal-clear audio. Features Bluetooth 5.3, foldable design, and built-in microphone for calls.",
    price: 6499,
    comparePrice: 10999,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=600&h=600&fit=crop"],
    category: "Electronics",
    tags: ["wireless", "bluetooth", "audio", "headphones"],
    brand: "SoundMax",
    highlights: ["Active Noise Cancellation (ANC) with 3 modes","30-hour battery life with quick charging (10 min = 3 hours)","Bluetooth 5.3 with 33ft range","Foldable design with premium memory foam ear cushions","Built-in microphone with AI noise reduction for calls","Multi-device pairing (connect to 2 devices simultaneously)"],
    specifications: {"Driver Size":"40mm Dynamic","Frequency Response":"20Hz - 20kHz",Impedance:"32 Ohms",Battery:"800mAh Lithium-ion",Charging:"USB-C (Quick Charge)",Weight:"250g","Bluetooth Version":"5.3","Noise Cancellation":"Active (ANC) + Passive","Water Resistance":"IPX4",Warranty:"1 Year Manufacturer"},
    warranty: "1 year manufacturer warranty. Free repair/replacement for manufacturing defects.",
    stock: 45, rating: 4.5, reviewCount: 128, featured: true, active: true,
  },
  {
    name: "Minimalist Leather Watch",
    slug: "minimalist-leather-watch",
    description: "Elegant minimalist watch with genuine leather strap, Japanese quartz movement, and water-resistant design. Perfect for both casual and formal occasions.",
    price: 3999, comparePrice: 6999,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=600&h=600&fit=crop"],
    category: "Accessories", tags: ["watch", "leather", "minimal", "fashion"], brand: "ChronoVogue",
    highlights: ["Japanese Quartz movement for accurate timekeeping","Genuine Italian leather strap (22mm width)","Scratch-resistant sapphire crystal glass","3ATM water resistance (splash-proof)","Minimalist dial with date window","Ultra-slim case at just 7.5mm thickness"],
    specifications: {Movement:"Japanese Quartz (Miyota)","Case Diameter":"40mm","Case Thickness":"7.5mm","Band Material":"Genuine Italian Leather","Band Width":"22mm",Crystal:"Sapphire (Scratch-resistant)","Water Resistance":"3ATM / 30m",Weight:"55g",Buckle:"Stainless Steel Pin",Warranty:"2 Years Manufacturer"},
    warranty: "2 year manufacturer warranty covering movement and hardware defects.",
    stock: 30, rating: 4.7, reviewCount: 89, featured: true, active: true,
  },
  {
    name: "Ergonomic Office Chair",
    slug: "ergonomic-office-chair",
    description: "Professional ergonomic office chair with lumbar support, adjustable height, breathable mesh back, and 360-degree swivel. Designed for long working hours.",
    price: 15999, comparePrice: 27999,
    image: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1589364235049-6485937817f3?w=600&h=600&fit=crop"],
    category: "Furniture", tags: ["chair", "ergonomic", "office", "furniture"], brand: "ComfortZone Pro",
    highlights: ["Dynamic lumbar support with 4-position adjustment","Breathable premium mesh back for all-day comfort","Adjustable seat height (18\"-22\") with tilt mechanism","4D adjustable armrests (height, width, depth, pivot)","360-degree smooth swivel with nylon base","Supports up to 300 lbs weight capacity"],
    specifications: {"Seat Material":"High-density foam with fabric cover","Back Material":"Premium Breathable Mesh",Frame:"Steel with chrome finish",Base:"Nylon 5-star with dual casters","Seat Height Range":"18\" - 22\"","Seat Width":"20 inches","Max Weight Capacity":"300 lbs / 136 kg","Tilt Lock":"Yes, 3-position lock",Armrests:"4D Adjustable (PU pad)",Warranty:"5 Years Manufacturer"},
    warranty: "5 year manufacturer warranty on frame and mechanisms. 2 year on upholstery and foam.",
    stock: 15, rating: 4.3, reviewCount: 56, featured: true, active: true,
  },
  {
    name: "Smart Fitness Tracker",
    slug: "smart-fitness-tracker",
    description: "Advanced fitness tracker with heart rate monitor, sleep tracking, GPS, water resistance, and 7-day battery life. Compatible with iOS and Android.",
    price: 3299, comparePrice: 5799,
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1510017803434-a899b57f6c67?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1557438159-51eec7a6c9e8?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1611241893603-3c359704e0ee?w=600&h=600&fit=crop"],
    category: "Electronics", tags: ["fitness", "tracker", "smart", "health"], brand: "FitPulse",
    highlights: ["24/7 continuous heart rate monitoring with alerts","Built-in GPS for outdoor running & cycling routes","Advanced sleep analysis (light, deep, REM stages)","20+ sport modes with auto-activity detection","IP68 water resistance (swim-proof up to 50m)","7-day battery life on a single 2-hour charge"],
    specifications: {Display:'1.47" AMOLED (368 x 194)',Sensors:"Heart Rate, SpO2, Accelerometer, Gyroscope",GPS:"Built-in (GPS + GLONASS)","Water Resistance":"IP68 (5ATM)","Battery Life":"7 days typical use",Charging:"Magnetic, 2 hours to full",Compatibility:"iOS 12+ / Android 6+",Connectivity:"Bluetooth 5.0","Strap Material":"Silicone (interchangeable)",Weight:"26g (without strap)"},
    warranty: "1 year manufacturer warranty with free firmware updates.",
    stock: 60, rating: 4.1, reviewCount: 203, featured: false, active: true,
  },
  {
    name: "Organic Cotton T-Shirt",
    slug: "organic-cotton-tshirt",
    description: "100% organic cotton t-shirt with a relaxed fit. Sustainably sourced, eco-friendly dyes, and pre-shrunk fabric for lasting comfort.",
    price: 1499, comparePrice: 2099,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1622445275463-afa2ab738c34?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&h=600&fit=crop"],
    category: "Clothing", tags: ["tshirt", "cotton", "organic", "clothing"], brand: "EcoWear",
    highlights: ["100% GOTS-certified organic cotton","Pre-shrunk fabric — maintains size after washing","Relaxed unisex fit with reinforced seams","Eco-friendly reactive dyes (no harmful chemicals)","Tagless comfort label — no itch","Available in 8 colors and 5 sizes (XS-XXL)"],
    specifications: {Material:"100% Organic Cotton (180 GSM)",Fit:"Relaxed / Unisex",Neck:"Crew Neck",Sleeve:"Short Sleeve",Certification:"GOTS (Global Organic Textile Standard)","Dye Type":"Reactive Eco-friendly Dyes",Care:"Machine wash cold, tumble dry low",Origin:"Made in India","Available Sizes":"XS, S, M, L, XL, XXL",Weight:"180g (size M)"},
    warranty: "30-day satisfaction guarantee. Free exchange if sizing doesn't fit.",
    stock: 100, rating: 4.4, reviewCount: 167, featured: false, active: true,
  },
  {
    name: "Portable Bluetooth Speaker",
    slug: "portable-bluetooth-speaker",
    description: "Compact waterproof Bluetooth speaker with 12-hour playtime, rich stereo sound, and built-in microphone. IPX7 rated for pool and beach use.",
    price: 2799, comparePrice: 4399,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1589003077984-894e133dabab?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1589405292365-043e6defab06?w=600&h=600&fit=crop"],
    category: "Electronics", tags: ["speaker", "bluetooth", "portable", "audio"], brand: "BassWave",
    highlights: ["360° immersive stereo sound with deep bass","IPX7 waterproof — fully submersible up to 1m","12-hour continuous playtime on single charge","Bluetooth 5.0 with 60ft wireless range","Built-in microphone for hands-free calls","Compact, lightweight design with carabiner clip"],
    specifications: {Driver:"52mm Full-range + Passive Bass Radiator","Output Power":"10W RMS","Frequency Range":"80Hz - 20kHz",Bluetooth:"5.0 (A2DP, AVRCP, HFP)","Waterproof Rating":"IPX7",Battery:"1500mAh Li-ion",Playtime:"Up to 12 hours",Charging:"USB-C, 2.5 hours to full",Dimensions:'7.1" x 2.7" x 2.7"',Weight:"354g"},
    warranty: "1 year manufacturer warranty. Water damage covered under IPX7 specification.",
    stock: 55, rating: 4.6, reviewCount: 312, featured: true, active: true,
  },
  {
    name: "Stainless Steel Water Bottle",
    slug: "stainless-steel-water-bottle",
    description: "Double-wall vacuum insulated water bottle. Keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, leak-proof, and sweat-proof design.",
    price: 1599, comparePrice: 2399,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1536939459926-301728717817?w=600&h=600&fit=crop"],
    category: "Accessories", tags: ["bottle", "steel", "water", "eco"], brand: "ThermoFlask",
    highlights: ["Double-wall vacuum insulation technology","Cold 24 hours / Hot 12 hours retention","18/8 food-grade stainless steel (BPA-free)","Leak-proof lid with one-hand push-button opening","Sweat-proof exterior — no condensation",'Fits standard cup holders (2.6" diameter)'],
    specifications: {Material:"18/8 Stainless Steel (Food Grade)",Insulation:"Double-wall Vacuum",Capacity:"24oz / 750ml","Cold Retention":"24 hours","Hot Retention":"12 hours",Lid:"Flip-top with lock (BPA-free)",Dimensions:'10.5" x 2.6"',Weight:"350g (empty)","Dishwasher Safe":"Lid only (hand wash bottle)","Colors Available":"Matte Black, Ocean Blue, Rose Gold, Arctic White"},
    warranty: "Lifetime warranty against manufacturing defects.",
    stock: 80, rating: 4.8, reviewCount: 445, featured: false, active: true,
  },
  {
    name: "Mechanical Keyboard RGB",
    slug: "mechanical-keyboard-rgb",
    description: "Full-size mechanical keyboard with hot-swappable switches, per-key RGB backlighting, and PBT keycaps. Ideal for gaming and typing enthusiasts.",
    price: 5499, comparePrice: 7999,
    image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&h=600&fit=crop"],
    category: "Electronics", tags: ["keyboard", "mechanical", "rgb", "gaming"], brand: "KeyCraft",
    highlights: ["Hot-swappable switches (compatible with Cherry MX style)","Per-key RGB with 16.8M colors and 20+ lighting effects","Double-shot PBT keycaps — never fade","N-key rollover (NKRO) and anti-ghosting","Detachable USB-C cable with braided design","Premium aluminum frame with adjustable feet"],
    specifications: {Layout:"Full-size (104 keys)",Switches:"Hot-swappable (3/5-pin)",Keycaps:"Double-shot PBT",Backlight:"Per-key RGB (16.8M colors)","Polling Rate":"1000Hz / 1ms",Connection:"USB-C (detachable braided cable)",Frame:"Aluminum alloy","Anti-ghosting":"Full NKRO",Dimensions:'17.5" x 5" x 1.5"',Weight:"950g"},
    warranty: "2 year manufacturer warranty. Switches covered for 50 million keystrokes.",
    stock: 35, rating: 4.4, reviewCount: 178, featured: false, active: true,
  },
  {
    name: "Canvas Backpack",
    slug: "canvas-backpack",
    description: "Durable canvas backpack with padded laptop compartment, multiple organizer pockets, and adjustable straps. Perfect for work, school, or travel.",
    price: 3499, comparePrice: 4999,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1581605405669-fcdf81165b94?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1589810264340-0ce27bfbf751?w=600&h=600&fit=crop"],
    category: "Accessories", tags: ["backpack", "canvas", "travel", "bags"], brand: "UrbanCarry",
    highlights: ['Padded laptop compartment fits up to 15.6" laptops',"Heavy-duty water-resistant waxed canvas","Multiple organizer pockets (14+ compartments)","Ergonomic padded shoulder straps with airflow channel","Side access zipper for quick laptop retrieval","RFID-blocking pocket for cards and passport"],
    specifications: {Material:"Waxed Canvas + Leather Trim","Laptop Compartment":'Up to 15.6" (padded)',Capacity:"25L",Dimensions:'18" x 12" x 6"',Pockets:"14+ (including RFID pocket)",Straps:"Padded with chest clip",Closure:"YKK Zipper + Magnetic buckles","Water Resistance":"Water-resistant (waxed canvas)",Weight:"890g","Available Colors":"Olive Green, Charcoal, Tan, Navy Blue"},
    warranty: "2 year manufacturer warranty on materials and workmanship.",
    stock: 40, rating: 4.2, reviewCount: 92, featured: false, active: true,
  },
  {
    name: "LED Desk Lamp",
    slug: "led-desk-lamp",
    description: "Modern LED desk lamp with 5 brightness levels, 3 color temperatures, USB charging port, and flexible gooseneck design. Eye-friendly flicker-free light.",
    price: 2499, comparePrice: 3999,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=600&h=600&fit=crop&sat=-100"],
    category: "Furniture", tags: ["lamp", "led", "desk", "lighting"], brand: "LumiCraft",
    highlights: ["5 brightness levels with smooth dimming","3 color temperatures (warm 3000K / neutral 4500K / cool 6500K)","Built-in USB-A charging port (5V/1A)","Flexible gooseneck for 360° angle adjustment","Eye-friendly flicker-free LED (no blue light hazard)","Touch control panel with memory function"],
    specifications: {"LED Power":"12W",Lumens:"1000 lm (max)","Color Temperature":"3000K / 4500K / 6500K","Brightness Levels":"5",CRI:">90 (High Color Rendering)","USB Output":"5V / 1A","Gooseneck Length":'14"',"Base Size":'6.7" diameter',"Power Source":"DC 12V Adapter (included)",Weight:"580g"},
    warranty: "3 year manufacturer warranty with 30-day money-back guarantee.",
    stock: 50, rating: 4.5, reviewCount: 134, featured: true, active: true,
  },
  {
    name: "Running Shoes Pro",
    slug: "running-shoes-pro",
    description: "Lightweight performance running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole. Designed for road and trail running.",
    price: 7499, comparePrice: 11499,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&h=600&fit=crop"],
    category: "Clothing", tags: ["shoes", "running", "sports", "footwear"], brand: "SwiftRun",
    highlights: ["Responsive EVA foam midsole for energy return","Breathable engineered mesh upper for airflow","Durable Continental rubber outsole for grip","Reflective accents for low-light visibility","Padded collar and tongue for comfort","Weighs only 280g (size 9) for natural stride"],
    specifications: {Upper:"Engineered Mesh (breathable)",Midsole:"EVA Foam (responsive cushioning)",Outsole:"Continental Rubber",Drop:"10mm (heel-to-toe)",Weight:"280g (US Size 9)",Closure:"Lace-up with reinforced eyelets","Arch Support":"Neutral","Available Sizes":"US 6 - 13","Available Colors":"Red/Black, Blue/White, Black/White, Grey/Green",Care:"Spot clean with mild soap, air dry"},
    warranty: "6 month warranty on manufacturing defects. Not covered for wear and tear.",
    stock: 25, rating: 4.6, reviewCount: 256, featured: true, active: true,
  },
  {
    name: "Wireless Charging Pad",
    slug: "wireless-charging-pad",
    description: "Ultra-slim 15W wireless charging pad compatible with all Qi-enabled devices. Features LED indicator, anti-slip surface, and overheat protection.",
    price: 1199, comparePrice: 1999,
    image: "https://images.unsplash.com/photo-1591815302525-756a9bcc3425?w=600&h=600&fit=crop",
    images: ["https://images.unsplash.com/photo-1591815302525-756a9bcc3425?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1615526675159-e248c3021d3f?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1621274147744-cfb5694bb828?w=600&h=600&fit=crop","https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600&h=600&fit=crop"],
    category: "Electronics", tags: ["charger", "wireless", "phone", "tech"], brand: "ChargeEase",
    highlights: ["15W fast wireless charging (compatible with Qi/EPP)","Ultra-slim profile at only 6.5mm thick","Built-in overheat, overcurrent, and short-circuit protection","Anti-slip silicone surface and base pad","LED breathing indicator (gentle, non-disturbing)","Works with phone cases up to 5mm thick"],
    specifications: {"Max Output":"15W (EPP) / 10W / 7.5W / 5W",Input:"USB-C (20W adapter recommended)",Compatibility:"Qi / EPP (all Qi-enabled devices)",Thickness:"6.5mm",Diameter:'3.9" / 100mm',"Safety Features":"Overheat, Overcurrent, Short-circuit, FOD","LED Indicator":"Breathing LED (green/amber)","Case Compatibility":"Up to 5mm thick cases","Cable Length":"3.3ft / 1m USB-C included",Weight:"80g"},
    warranty: "1 year manufacturer warranty with free replacement.",
    stock: 70, rating: 4.3, reviewCount: 189, featured: false, active: true,
  },
];

export async function POST() {
  try {
    if (isUsingFallback()) {
      await jsonDB.deleteManyOrders();
      await jsonDB.deleteManyProducts();
      await jsonDB.insertManyProducts(SEED_PRODUCTS as any);
      const count = await jsonDB.countProducts({});
      return NextResponse.json({ success: true, message: `Seeded ${count} products successfully` });
    }

    await connectDB();
    const { default: OrderModel } = await import("@/models/Order");
    const { default: ProductModel } = await import("@/models/Product");

    await OrderModel.deleteMany({});
    await ProductModel.deleteMany({});
    await ProductModel.insertMany(SEED_PRODUCTS);
    const count = await ProductModel.countDocuments();

    return NextResponse.json({ success: true, message: `Seeded ${count} products successfully` });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ success: false, error: "Failed to seed database" }, { status: 500 });
  }
}
