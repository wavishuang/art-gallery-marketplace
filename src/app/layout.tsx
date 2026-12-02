import type { Metadata } from "next";
import "./globals.css";
import { StorefrontProvider } from "@/components/providers/StorefrontProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ArtAdvisorWidget } from "@/components/ai/ArtAdvisorWidget";

export const metadata: Metadata = {
  title: "墨境畫廊 MOJING GALLERY | 亞洲當代商業畫廊、二級流通與藝術租賃市集",
  description:
    "整合原創藝術家直售、畫廊與藏家透明二級流通、永久作品履歷存證與彈性藝術租賃換畫的亞洲當代藝術市集。",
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Noto+Sans+TC:wght@300;400;500;600;700&family=Noto+Serif+TC:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
        <StorefrontProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
          <ArtAdvisorWidget />
        </StorefrontProvider>
      </body>
    </html>
  );
}
