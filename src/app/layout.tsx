import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Art Gallery Marketplace | 商業畫廊開放、二級流通與藝術租賃市集",
  description:
    "整合藝術家直售、畫廊與藏家二級流通、永久作品履歷與彈性藝術租賃的現代藝術市集平台。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body className="antialiased">{children}</body>
    </html>
  );
}
