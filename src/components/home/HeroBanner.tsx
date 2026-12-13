"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStorefront } from "@/components/providers/StorefrontProvider";

interface HeroSlide {
  id: "spatial" | "b2b";
  tabLabel: string;
  eyebrow: string;
  headlineZh: string;
  headlineEn: string;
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
    id: "spatial",
    tabLabel: "空間美學原創收藏",
    eyebrow: "ARTINTO · ONLINE SPATIAL ART GALLERY",
    headlineZh: "在留白的日常裡，點亮一抹朱青。",
    headlineEn: "Art into quiet spaces.",
    subtitle:
      "為空間尋找合適的視覺節奏。精選當代原創畫作與合作畫廊館藏，透明標價、雙語原創保證書（COA）、標準化防護包材盒與 7 天鑑賞期資金託管，陪您開啟第一件原創收藏。",
    primaryCta: { label: "探索原創作品", href: "/explore" },
    secondaryCta: {
      label: "提交空間詢價（B2B）",
      href: "/b2b-inquiry",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600",
    captionTitle: "晨霧中的淡海 · 林澄川",
    captionMeta: "油畫 90 × 120 cm · NT$ 128,000 · 原創現貨直購",
    featuredArtworkId: "ART-2026-00001",
  },
  {
    id: "b2b",
    tabLabel: "B2B 設計師與建案選畫專案",
    eyebrow: "FOR TRADE · COMMERCIAL & RESIDENTIAL SPACES",
    headlineZh: "讓原創畫作肌理，成為建築的靜謐焦點。",
    headlineEn: "Curated art for architecture & interiors.",
    subtitle:
      "專為室內設計師、建築事務所、飯店與建案公設打造的軟裝選畫媒合服務。上傳空間平面圖或牆面照片，由策展顧問為您配置專屬原創作品清單與藝術家風格委託提案。",
    primaryCta: { label: "提交空間專案詢價", href: "/b2b-inquiry" },
    secondaryCta: {
      label: "藝術家風格委託（Commission）",
      href: "/b2b-inquiry?type=commission",
    },
    imageUrl:
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1600",
    captionTitle: "夜泊基隆港 · 林澄川",
    captionMeta: "油畫 110 × 145 cm · 建案公設與接待大廳焦點配置",
    featuredArtworkId: "ART-2026-00004",
  },
];

export function HeroBanner() {
  const { openAiDrawerWithPrompt } = useStorefront();
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = SLIDES[activeIndex];

  return (
    <section className="border-b border-[#DDDAD3] bg-[#F7F5EF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        {/* 極簡策展視角切換 */}
        <div className="flex flex-wrap items-center gap-2.5 mb-8 sm:mb-10">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide border transition-colors cursor-pointer ${
                idx === activeIndex
                  ? "bg-[#0B3D36] text-[#F7F5EF] border-[#0B3D36]"
                  : "bg-white text-[#5C6360] border-[#DDDAD3] hover:border-[#0B3D36] hover:text-[#0B3D36]"
              }`}
            >
              {idx === 0 ? "01 · " : "02 · "}
              {s.tabLabel}
            </button>
          ))}
        </div>

        {/* 75% 雲白留白 × 15% 深墨綠 × 10% 朱青點綴 雙欄構圖 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#2A5C6A] font-medium">
              {slide.eyebrow}
            </p>

            <div className="space-y-3">
              <h1 className="font-serif-gallery text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#0B3D36] leading-[1.24] tracking-[0.05em]">
                {slide.headlineZh}
              </h1>
              <p className="font-serif-gallery italic text-xl sm:text-2xl font-medium text-[#5C6360] tracking-[0.04em]">
                {slide.headlineEn}
              </p>
            </div>

            <p className="text-sm sm:text-[15px] text-[#1E1E20]/85 leading-[1.8] max-w-xl">
              {slide.subtitle}
            </p>

            {/* Phase 1 MVP 主次行動按鈕：現代朱砂主 CTA ＋ 沉靜青瓷 B2B 次 CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={slide.primaryCta.href}
                className="inline-flex items-center justify-center rounded-full bg-[#C63D2F] px-6 py-3 text-sm font-medium text-[#F7F5EF] hover:bg-[#A83226] transition-colors"
              >
                {slide.primaryCta.label}
              </Link>
              <Link
                href={slide.secondaryCta.href}
                className="inline-flex items-center justify-center rounded-full bg-[#2A5C6A] px-6 py-3 text-sm font-medium text-[#F7F5EF] hover:bg-[#204854] transition-colors"
              >
                {slide.secondaryCta.label}
              </Link>
              <button
                type="button"
                onClick={() => openAiDrawerWithPrompt()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0B3D36] bg-white px-5 py-3 text-xs sm:text-sm font-medium text-[#0B3D36] hover:bg-[#0B3D36] hover:text-[#F7F5EF] transition-colors cursor-pointer"
              >
                <span>✨ AI 藝術顧問線上挑畫</span>
              </button>
            </div>

            {/* 關鍵履約保障指標（等寬數字對齊） */}
            <div className="grid grid-cols-3 gap-4 pt-7 border-t border-[#DDDAD3]">
              <div>
                <p className="font-serif-gallery text-2xl font-semibold text-[#0B3D36] font-tabular">
                  7 天
                </p>
                <p className="text-[11px] text-[#5C6360] mt-1">
                  鑑賞期履約資金託管
                </p>
              </div>
              <div>
                <p className="font-serif-gallery text-2xl font-semibold text-[#0B3D36] font-tabular">
                  COA
                </p>
                <p className="text-[11px] text-[#5C6360] mt-1">
                  雙語原創真品保證書
                </p>
              </div>
              <div>
                <p className="font-serif-gallery text-2xl font-semibold text-[#2A5C6A] font-tabular">
                  B2B
                </p>
                <p className="text-[11px] text-[#5C6360] mt-1">
                  商業與住宅軟裝選畫
                </p>
              </div>
            </div>
          </div>

          {/* 右側純淨原作視覺（無促銷角標遮擋畫作） */}
          <div className="lg:col-span-6">
            <Link
              href={`/artwork/${slide.featuredArtworkId}`}
              className="group block rounded-2xl overflow-hidden bg-white border border-[#DDDAD3] hover:border-[#0B3D36]/40 transition-colors"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8E6E1]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.imageUrl}
                  alt={slide.captionTitle}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                />
              </div>
              <div className="bg-white px-5 py-4 border-t border-[#DDDAD3] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-serif-gallery text-base font-semibold text-[#0B3D36]">
                    {slide.captionTitle}
                  </p>
                  <p className="text-xs text-[#5C6360] mt-0.5 font-tabular">
                    {slide.captionMeta}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#C63D2F] group-hover:translate-x-0.5 transition-transform">
                  鑑賞原作與履歷 →
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
