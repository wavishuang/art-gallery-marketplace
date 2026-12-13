import type { Metadata } from "next";
import { getAllArtworksForStorefront } from "@/lib/artworks";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "銀行匯款託管結帳 | 墨白朱青｜ARTINTO",
  description:
    "墨白朱青｜ARTINTO 7 天鑑賞期履約託管（Escrow）結帳：支援銀行匯款（人工核帳託管），下單即為您專屬保留原創孤品 24 小時。",
};

interface CheckoutPageProps {
  searchParams: Promise<{ artworkId?: string }>;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const [artworks, params] = await Promise.all([
    getAllArtworksForStorefront(),
    searchParams,
  ]);

  return (
    <main className="min-h-screen bg-[#F7F5EF]">
      <CheckoutClient
        artworks={artworks}
        initialArtworkId={params.artworkId}
      />
    </main>
  );
}
