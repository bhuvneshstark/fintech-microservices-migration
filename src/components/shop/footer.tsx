"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  TrendingUp,
  Mail,
  MapPin,
  Phone,
  Truck,
  ShieldCheck,
  RotateCcw,
  Package,
  HelpCircle,
  Gift,
  Tag,
  TrendingUp as TrendingIcon,
  Clock,
  Star,
  Briefcase,
  Newspaper,
  Leaf,
  Info,
  FileText,
  Cookie,
  X,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface FooterProps {
  onCategoryClick?: (category: string) => void;
  onSortChange?: (sort: string) => void;
  onScrollToProducts?: () => void;
}

const CATEGORY_LINKS = ["Electronics", "Clothing", "Accessories", "Furniture"];

const SHOP_LINKS = [
  { label: "New Arrivals", sort: "newest", icon: Clock },
  { label: "Best Sellers", sort: "rating", icon: Star },
  { label: "On Sale", sort: "price-low", icon: Tag },
  { label: "Gift Cards", sort: "newest", icon: Gift },
];

const ABOUT_PAGES: { title: string; icon: typeof Info; content: string }[] = [
  {
    title: "Our Story",
    icon: TrendingUp,
    content:
      "ShopScale was founded in 2023 with a simple mission: make premium products accessible to everyone. What started as a small online store has grown into a trusted marketplace serving thousands of customers worldwide. We believe in quality, transparency, and putting our customers first. Every product on our platform is carefully curated and tested to ensure it meets our high standards.",
  },
  {
    title: "Careers",
    icon: Briefcase,
    content:
      "Join our growing team! We're always looking for talented individuals who are passionate about e-commerce and customer experience. Current open positions include: Frontend Developer, Product Designer, Marketing Manager, and Customer Support Specialist. Send your resume to careers@shopscale.com. We offer competitive salaries, remote work options, and a collaborative work culture.",
  },
  {
    title: "Press",
    icon: Newspaper,
    content:
      "ShopScale has been featured in TechCrunch, Forbes, and Business Insider. For press inquiries, interview requests, or media kits, please contact our PR team at press@shopscale.com. Download our brand assets and press kit from our media portal. We're happy to provide quotes, product samples for reviews, and high-resolution images.",
  },
  {
    title: "Sustainability",
    icon: Leaf,
    content:
      "We're committed to reducing our environmental impact. Our sustainability initiatives include: eco-friendly packaging made from recycled materials, carbon-neutral shipping options, partnerships with ethical suppliers, and a product recycling program. Since 2023, we've reduced packaging waste by 40% and offset over 500 tons of carbon emissions.",
  },
];

const CONTACT_PAGES: { title: string; icon: typeof Info; content: string }[] = [
  {
    title: "Help Center",
    icon: HelpCircle,
    content:
      "Our Help Center is here to assist you with any questions or issues. Browse our comprehensive FAQ section, submit a support ticket, or chat with our team live. Average response time is under 2 hours. For urgent issues, call us at +91 (11) 4567-8900. We're available Monday to Friday, 9 AM - 6 PM IST.",
  },
  {
    title: "Returns",
    icon: RotateCcw,
    content:
      "We offer a hassle-free 30-day return policy. If you're not completely satisfied with your purchase, return it within 30 days for a full refund. Items must be in their original condition with tags attached. To initiate a return, go to your order history and select 'Return Item'. Refunds are processed within 5-7 business days. Free return shipping is provided for all orders.",
  },
  {
    title: "Shipping Info",
    icon: Truck,
    content:
      "We ship across India! Standard shipping (5-7 business days) is free on orders over ₹499. Express shipping (2-3 business days) is available for ₹99. Next-day delivery is available in select cities for ₹149. All orders include tracking information sent via email. We currently deliver to all major cities and 28,000+ pin codes across India.",
  },
  {
    title: "FAQ",
    icon: FileText,
    content:
      "Frequently Asked Questions:\n\n• How do I track my order? Check your email for the tracking link or visit Order History.\n• What payment methods do you accept? We accept UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery.\n• Can I change my order after placing it? You can modify within 1 hour of placing the order.\n• Do you offer gift wrapping? Yes! Select gift wrapping at checkout for ₹49.\n• How do I contact support? Email support@shopscale.com or call +91 (11) 4567-8900.",
  },
];

const LEGAL_PAGES = [
  {
    title: "Privacy Policy",
    icon: ShieldCheck,
    content:
      "Your privacy is important to us. This Privacy Policy explains how we collect, use, and protect your personal information. We collect data to process orders, improve our services, and personalize your experience. We never sell your data to third parties. We use industry-standard encryption (SSL/TLS) to protect your information. You can request data deletion at any time by contacting privacy@shopscale.com. Last updated: January 2025.",
  },
  {
    title: "Terms of Service",
    icon: FileText,
    content:
      "By using ShopScale, you agree to these Terms of Service. These terms govern your use of our website, purchases, and interactions. Key points: You must be 18+ to make purchases; All prices are in Indian Rupees (₹); We reserve the right to refuse service; Product availability is subject to change; Intellectual property on this site belongs to ShopScale. For disputes, we prefer arbitration. Full terms available upon request. Last updated: January 2025.",
  },
  {
    title: "Cookie Policy",
    icon: Cookie,
    content:
      "We use cookies to enhance your browsing experience. Essential cookies are required for the website to function properly. Analytics cookies help us understand how visitors interact with our site. Marketing cookies are used to deliver relevant advertisements. You can manage your cookie preferences through your browser settings. We use cookies for: cart persistence, user authentication, analytics (Google Analytics), and targeted advertising. Last updated: January 2025.",
  },
];

export default function Footer({ onCategoryClick, onSortChange, onScrollToProducts }: FooterProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoTitle, setInfoTitle] = useState("");
  const [infoContent, setInfoContent] = useState("");

  const openInfoPage = (title: string, content: string) => {
    setInfoTitle(title);
    setInfoContent(content);
    setInfoOpen(true);
  };

  return (
    <>
      <footer className="border-t border-border/40 bg-muted/30 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Main Footer */}
          <div className="grid grid-cols-2 gap-8 py-10 sm:py-12 md:grid-cols-5">
            {/* Brand Column */}
            <motion.div
              className="col-span-2 md:col-span-1 space-y-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight">
                  Shop<span className="text-emerald-600">Scale</span>
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your premium destination for quality products at unbeatable prices. Shop with confidence.
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>support@shopscale.com</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>+91 (11) 4567-8900</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>New Delhi, India</span>
                </div>
              </div>
            </motion.div>

            {/* Shop Column */}
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.08 }}
            >
              <h4 className="text-sm font-semibold text-foreground">Shop</h4>
              <ul className="space-y-2">
                {SHOP_LINKS.map((item) => (
                  <li key={item.label}>
                    <button
                      className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors text-left flex items-center gap-1.5"
                      onClick={() => {
                        if (item.label === "Gift Cards") {
                          openInfoPage("Gift Cards", "ShopScale Gift Cards are the perfect present! Available in denominations of ₹500, ₹1,000, ₹2,000, and ₹5,000. Gift cards never expire and can be used on any product in our store. Purchase gift cards at checkout or contact us at support@shopscale.com. Digital gift cards are delivered instantly via email. Physical gift cards ship within 2-3 business days.");
                        } else {
                          onSortChange?.(item.sort);
                          onScrollToProducts?.();
                        }
                      }}
                    >
                      <item.icon className="h-3 w-3 shrink-0" />
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Categories Column */}
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.16 }}
            >
              <h4 className="text-sm font-semibold text-foreground">Categories</h4>
              <ul className="space-y-2">
                {CATEGORY_LINKS.map((cat) => (
                  <li key={cat}>
                    <button
                      className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors text-left"
                      onClick={() => {
                        onCategoryClick?.(cat);
                        onScrollToProducts?.();
                      }}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* About Column */}
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.24 }}
            >
              <h4 className="text-sm font-semibold text-foreground">About</h4>
              <ul className="space-y-2">
                {ABOUT_PAGES.map((page) => (
                  <li key={page.title}>
                    <button
                      className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors text-left flex items-center gap-1.5"
                      onClick={() => openInfoPage(page.title, page.content)}
                    >
                      <page.icon className="h-3 w-3 shrink-0" />
                      {page.title}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Contact Column */}
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.32 }}
            >
              <h4 className="text-sm font-semibold text-foreground">Contact</h4>
              <ul className="space-y-2">
                {CONTACT_PAGES.map((page) => (
                  <li key={page.title}>
                    <button
                      className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors text-left flex items-center gap-1.5"
                      onClick={() => openInfoPage(page.title, page.content)}
                    >
                      <page.icon className="h-3 w-3 shrink-0" />
                      {page.title}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          <Separator />

          {/* Bottom Bar */}
          <div className="flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
            <p className="text-xs text-muted-foreground text-center sm:text-left">
              &copy; {new Date().getFullYear()} ShopScale. All rights reserved. Made by{" "}
              <span className="font-medium text-foreground">Bhuvnesh Mahawar</span>
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              {LEGAL_PAGES.map((page) => (
                <button
                  key={page.title}
                  className="hover:text-emerald-600 transition-colors"
                  onClick={() => openInfoPage(page.title, page.content)}
                >
                  {page.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* Info Page Dialog */}
      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">{infoTitle}</DialogTitle>
            <DialogDescription>ShopScale Information</DialogDescription>
          </DialogHeader>
          <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {infoContent}
          </div>
          <div className="flex justify-end pt-2">
            <button
              className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
              onClick={() => setInfoOpen(false)}
            >
              Close
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
