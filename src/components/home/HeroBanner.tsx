"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStorefront } from "@/components/providers/StorefrontProvider";

interface HeroSlide {
  id: "exhibition" | "rental";
  tabLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  imageUrl: string;
  captionTitle: string;
  captionMeta: string;
  featuredArtworkId: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: "exhibition",
    tabLabel: "當期特展",
    eyebrow: "AUTUMN CURATION 2026 · 亞洲當代美術館策展",
    title: "靜水、山嵐與留白之間",
    subtitle:
      "精選台灣與東亞當代原創油畫、礦物水墨與二級釋出典藏。每一件作品皆擁有永久身分編號、完整流轉履歷與 14 天鑑賞期資金託管。",
    primaryCta: { label: "探索當期特展作品", href: "/explore" },
    secondaryCta: { label: "鑑賞焦點原作", href: "/artwork/ART-2026-00001" },
    imageUrl:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600",
    captionTitle: "晨霧中的淡海 · 林澄川",
    captionMeta: "油畫 90 × 120 cm · NT$ 128,000 · 支援虛擬試掛",
    featuredArtworkId: "ART-2026-00001",
  },
  {
    id: "rental",
    tabLabel: "企業與居家藝術租賃",
    eyebrow: "ART RENTAL & ANNUAL SWAP · 以租代買 100% 折抵",
    title: "讓真跡走入空間，每月自由換畫",
    subtitle:
      "無論是企業接待大廳、建築事務所或居家客廳主牆，皆可選擇單件彈性月租或年度換畫訂閱制；租期內隨時可將累積租金折抵買斷，讓收藏不再猶豫。",
    primaryCta: { label: "瀏覽可租賃與換畫作品", href: "/explore?rentable=1" },
    secondaryCta: {
      label: "檢視 48H 優先買斷範例",
      href: "/artwork/ART-2026-00004",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1600",
    captionTitle: "夜泊基隆港 · 林澄川",
    captionMeta: "月租 NT$ 5,800 起 · 年度換畫訂閱 · 48H 優先買斷保障",
    featuredArtworkId: "ART-2026-00004",
  },
];

export function HeroBanner() {
  const { openAiDrawerWithPrompt } = useStorefront();
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = SLIDES[activeIndex];

  return (
    <section className="border-b border-[#E7E5E4] bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        {/* 切換標籤 */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide border transition-colors cursor-pointer ${
                idx === activeIndex
                  ? "bg-[#1C1917] text-[#FAF9F6] border-[#1C1917]"
                  : "bg-[#FAF9F6] text-[#57534E] border-[#E7E5E4] hover:border-[#1C1917] hover:text-[#1C1917]"
              }`}
            >
              {idx === 0 ? "01 · " : "02 · "}
              {s.tabLabel}
            </button>
          ))}
        </div>

        {/* 主視覺雙欄留白構圖 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#9A3412] font-medium">
              {slide.eyebrow}
            </p>
            <h1 className="font-serif-gallery text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#1C1917] leading-[1.2]">
              {slide.title}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openAiDrawerWithPrompt()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#9A3412] px-6 py-3 text-sm font-medium text-white hover:bg-[#7C2D12] transition-colors cursor-pointer shadow-xs"
              >
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                <span>AI 線上協助 / 尋找畫作</span>
              </button>
              <Link
                href={slide.primaryCta.href}
                className="inline-flex items-center justify-center rounded-full border border-[#1C1917] px-5 py-3 text-sm font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
              >
                {slide.primaryCta.label}
              </Link>
              <Link
                href={slide.secondaryCta.href}
                className="inline-flex items-center justify-center text-xs font-medium text-[#57534E] hover:text-[#9A3412] underline underline-offset-4 transition-colors px-1 py-2"
              >
                {slide.secondaryCta.label} →
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E7E5E4]">
              <div>
                <p className="font-serif-gallery text-xl font-semibold text-[#1C1917]">
                  100%
                </p>
                <p className="text-[11px] text-[#57534E] mt-0.5">
                  永久作品履歷保留
                </p>
              </div>
              <div>
                <p className="font-serif-gallery text-xl font-semibold text-[#1C1917]">
                  14 天
                </p>
                <p className="text-[11px] text-[#57534E] mt-0.5">
                  鑑賞期資金託管
                </p>
              </div>
              <div>
                <p className="font-serif-gallery text-xl font-semibold text-[#1C1917]">
                  5–10%
                </p>
                <p className="text-[11px] text-[#57534E] mt-0.5">
                  二級轉售追續權版稅
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Link
              href={`/artwork/${slide.featuredArtworkId}`}
              className="group block relative rounded-2xl overflow-hidden bg-[#F5F3EE] border border-[#E7E5E4] shadow-[0_24px_60px_rgba(28,25,23,0.08)]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.imageUrl}
                  alt={slide.captionTitle}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="bg-white/95 backdrop-blur-sm px-5 py-3.5 border-t border-[#E7E5E4] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-serif-gallery text-sm font-semibold text-[#1C1917]">
                    {slide.captionTitle}
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">
                    {slide.captionMeta}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#9A3412] group-hover:translate-x-0.5 transition-transform">
                  前往作品永久頁 →
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
