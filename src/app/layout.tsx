import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StorefrontProvider } from "@/components/providers/StorefrontProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { PageTransitionLoader } from "@/components/layout/PageTransitionLoader";
import { ArtAdvisorWidget } from "@/components/ai/ArtAdvisorWidget";

export const viewport: Viewport = {
  themeColor: "#0B3D36",
};

export const metadata: Metadata = {
  title:
    "墨白朱青｜空間美學線上藝廊 — Artinto｜Online Spatial Art Gallery",
  description:
    "在留白的日常裡，點亮一抹朱青。Art into quiet spaces. 墨白朱青 ARTINTO 專注於空間美學軟裝選畫（B2B Trade）、原創現貨直購、7 天鑑賞期履約託管與藝術家風格委託。",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/artinto-symbol-flat.svg", type: "image/svg+xml" },
      {
        url: "/icons/artinto-symbol-flat-16.png",
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: "/icons/artinto-symbol-flat-32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/icons/artinto-symbol-flat-64.png",
        sizes: "64x64",
        type: "image/png",
      },
      {
        url: "/icons/artinto-symbol-flat-128.png",
        sizes: "128x128",
        type: "image/png",
      },
      {
        url: "/icons/artinto-symbol-flat-256.png",
        sizes: "256x256",
        type: "image/png",
      },
      {
        url: "/icons/artinto-symbol-flat-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    shortcut: "/icons/favicon.ico",
    apple: [
      {
        url: "/icons/artinto-icon-180.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;600;700&family=Noto+Serif+TC:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-[#F7F5EF] text-[#1E1E20]">
        <StorefrontProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <Suspense fallback={null}>
            <MobileBottomNav />
          </Suspense>
          <ArtAdvisorWidget />
          <PageTransitionLoader />
        </StorefrontProvider>
      </body>
    </html>
  );
}
