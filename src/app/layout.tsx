import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ShopScale - Premium Online Shopping Platform",
  description:
    "Discover premium products at unbeatable prices. Shop electronics, clothing, accessories, furniture and more with free shipping, secure payments, and easy returns.",
  keywords: [
    "online shopping",
    "e-commerce",
    "ShopScale",
    "electronics",
    "fashion",
    "accessories",
    "buy online",
    "best deals",
  ],
  authors: [{ name: "Bhuvnesh Mahawar" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "ShopScale - Premium Online Shopping",
    description: "Shop the latest trends in electronics, fashion, and more with unbeatable prices.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
