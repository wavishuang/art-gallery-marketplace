import type { Metadata } from "next";
import Link from "next/link";
import { ArtintoLogo } from "@/components/brand/ArtintoLogo";
import { B2bInquiryClient } from "@/components/b2b/B2bInquiryClient";

export const metadata: Metadata = {
  title:
    "空間專案諮詢（For Trade / B2B）與藝術家風格委託｜墨白朱青 ARTINTO",
  description:
    "墨白朱青 ARTINTO 空間美學軟裝選畫專案：服務室內設計師、建築師、建案公設與飯店採購，提供空間牆面圖評估、原創選品提案與藝術家風格委託媒合。",
};

export default async function B2bInquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; artworkId?: string }>;
}) {
  const params = await searchParams;
  const initialMode = params.type === "commission" ? "commission" : "b2b";

  return (
    <main className="min-h-screen bg-[#F7F5EF] pb-20">
      {/* 頁首標語區（75% 雲白 ＋ 深墨綠標題 ＋ 沉靜青瓷 B2B 識別） */}
      <section className="border-b border-[#DDDAD3] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A5C6A]/35 bg-[#2A5C6A]/10 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-[#2A5C6A]">
                FOR TRADE · B2B 空間軟裝專案
              </span>
              <span className="text-xs text-[#5C6360]">
                室內設計師 · 建築事務所 · 建案公設 · 藝術家風格委託
              </span>
            </div>

            <h1 className="font-serif-gallery text-3xl sm:text-4xl font-semibold text-[#0B3D36] leading-tight">
              空間專案諮詢與藝術家風格委託
            </h1>
            <p className="font-serif-gallery italic text-lg text-[#5C6360]">
              Art into Space &amp; Art into Connection.
            </p>
            <p className="text-sm text-[#5C6360] leading-[1.8]">
              為空間尋找合適的視覺節奏。只要提供空間性質、牆面尺寸或平面圖／實拍照，墨白朱青 ARTINTO 策展顧問將於 1 個工作日內為您挑選適配原創現貨，或媒合藝術家量身訂製專屬風格委託作品。
            </p>
          </div>
        </div>
      </section>

      {/* 主表單 ＋ 右側 B2B 服務流程卡片 */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <B2bInquiryClient
            initialMode={initialMode}
            initialArtworkId={params.artworkId}
          />
        </div>

        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-[#0B3D36] bg-[#0B3D36] text-[#F7F5EF] p-6 space-y-4">
            <ArtintoLogo theme="dark" size="sm" />
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E8E6E1]/75 font-medium pt-1">
              TRADE PROGRAM BENEFITS
            </p>
            <h2 className="font-serif-gallery text-xl font-semibold text-[#F7F5EF]">
              設計師與企業專屬禮遇
            </h2>
            <ul className="space-y-3 text-xs text-[#E8E6E1]/90 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-[#C63D2F] font-semibold">01</span>
                <span>1 個工作日內提供精選原創提案與高解析空間實景示意。</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#C63D2F] font-semibold">02</span>
                <span>多件採購與建案公設專案享有專屬 Trade 報價與發票開立。</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#C63D2F] font-semibold">03</span>
                <span>每件皆附雙語 COA 保證書、標準防護包材盒（S/M/L）與全額藝術運輸險。</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#C63D2F] font-semibold">04</span>
                <span>支援藝術家風格委託（Art Commission），精準對應空間尺幅與色階。</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-3 text-xs text-[#5C6360]">
            <h3 className="font-serif-gallery text-base font-semibold text-[#0B3D36]">
              專屬顧問聯絡窗口
            </h3>
            <div className="space-y-1.5 font-mono">
              <p>
                B2B 專案：
                <a
                  href="mailto:b2b@artinto.art"
                  className="text-[#2A5C6A] font-semibold hover:text-[#C63D2F]"
                >
                  b2b@artinto.art
                </a>
              </p>
              <p>
                藏家顧問：
                <a
                  href="mailto:concierge@artinto.art"
                  className="text-[#0B3D36] font-semibold hover:text-[#C63D2F]"
                >
                  concierge@artinto.art
                </a>
              </p>
            </div>
            <p className="pt-2 border-t border-[#DDDAD3] text-[11px] leading-relaxed">
              服務時間：週一至週五 10:00 – 18:30（預約制台北私人展間可安排現場鑑賞原作肌理）。
            </p>
            <Link
              href="/explore"
              className="inline-block text-[#C63D2F] font-medium hover:underline pt-1"
            >
              先瀏覽原創現貨作品庫 →
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
