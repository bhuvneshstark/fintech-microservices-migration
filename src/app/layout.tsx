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
  title: "FineTech - Microservices Migration Dashboard | NestJS • PostgreSQL • Docker",
  description:
    "Enterprise fintech microservices migration dashboard built with NestJS, TypeScript, PostgreSQL (Prisma ORM), Docker, Redis, and Stripe API. Features real-time transaction monitoring, payment processing, wallet management, and analytics.",
  keywords: [
    "fintech", "microservices", "NestJS", "PostgreSQL", "Docker", "TypeScript",
    "Prisma ORM", "Redis", "Stripe API", "dashboard", "payments", "transactions", "analytics",
  ],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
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
