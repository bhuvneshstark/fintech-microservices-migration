"use client";

import { motion } from "framer-motion";
import { TrendingUp, Mail, MapPin, Phone } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const FOOTER_LINKS = {
  Shop: ["New Arrivals", "Best Sellers", "On Sale", "Gift Cards"],
  Categories: ["Electronics", "Clothing", "Accessories", "Furniture"],
  About: ["Our Story", "Careers", "Press", "Sustainability"],
  Contact: ["Help Center", "Returns", "Shipping Info", "FAQ"],
};

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-muted/30">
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
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                <span>support@shopscale.com</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                <span>+1 (555) 123-4567</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>New York, NY</span>
              </div>
            </div>
          </motion.div>

          {/* Link Columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links], colIdx) => (
            <motion.div
              key={title}
              className="space-y-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (colIdx + 1) * 0.08 }}
            >
              <h4 className="text-sm font-semibold text-foreground">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <button className="text-sm text-muted-foreground hover:text-emerald-600 transition-colors">
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <Separator />

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
          <p className="text-xs text-muted-foreground text-center sm:text-left">
            &copy; {new Date().getFullYear()} ShopScale. All rights reserved. Made by{" "}
            <span className="font-medium text-foreground">Bhuvnesh Mahawar</span>
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <button className="hover:text-emerald-600 transition-colors">Privacy Policy</button>
            <button className="hover:text-emerald-600 transition-colors">Terms of Service</button>
            <button className="hover:text-emerald-600 transition-colors">Cookie Policy</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
