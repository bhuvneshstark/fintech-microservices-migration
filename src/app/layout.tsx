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
  title: "Student Result Portal - Check Exam Results Online",
  description:
    "Access student test scores instantly. Search by roll number or name to view detailed subject-wise performance analysis, class rankings, and academic statistics.",
  keywords: [
    "student results",
    "exam results",
    "result portal",
    "academic performance",
    "online results",
    "student grades",
  ],
  authors: [{ name: "Bhuvnesh Mahawar" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Student Result Portal",
    description: "Check exam results online - Search by roll number or name",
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
