"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface HeroSlide {
  id: string;
  eyebrow: string;
  headlinePrimary: string;
  headlineSecondary: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
  caption: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "living-space",
    eyebrow: "Art into quiet spaces.",
    headlinePrimary: "在留白的日常裡，點亮一抹朱青。",
    headlineSecondary: "讓藝術走入空間，讓空間承載生活",
    subtitle:
      "Artinto 墨白朱青，連結藝術家、室內設計師與藝術收藏者，讓藝術成為空間的靈魂，為生活增添美感與溫度。",
    imageUrl:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1920&q=85",
    imageAlt: "自然日光灑落的當代客廳空間與主牆原創畫作",
    caption: "私宅起居軟裝實景・7 天鑑賞期履約託管",
    primaryCta: { label: "探索藝術作品 →", href: "/explore" },
    secondaryCta: { label: "空間專案諮詢 →", href: "/b2b-inquiry" },
  },
  {
    id: "b2b-hospitality",
    eyebrow: "Art into Space · For Trade & B2B",
    headlinePrimary: "為建築與商業場域，定調視覺節奏。",
    headlineSecondary: "室內設計師與建案公設專屬選畫提案",
    subtitle:
      "提供高解析空間比例實景示意、原創現貨精選與藝術家風格委託，1 個工作日內為住宅、飯店與接待大廳完成軟裝策展配置。",
    imageUrl:
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1920&q=85",
    imageAlt: "當代建築與飯店大廳空間原創藝術配置",
    caption: "B2B 商業空間與建案公設專屬方案",
    primaryCta: { label: "空間專案諮詢 →", href: "/b2b-inquiry" },
    secondaryCta: { label: "藝術家風格委託 →", href: "/b2b-inquiry?type=commission" },
  },
  {
    id: "curated-gallery",
    eyebrow: "Art into Connection · Original Artworks",
    headlinePrimary: "與原創筆觸相遇，開啟第一件收藏。",
    headlineSecondary: "雙語原創保證書・標準防護包材盒・全程託管",
    subtitle:
      "精選合作畫廊館藏與獨立創作者原創真跡，公開透明標價、雙重防偽履歷建檔，讓每一件畫作安心走入日常。",
    imageUrl:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1920&q=85",
    imageAlt: "溫潤木質居家牆面與當代原創藝術畫作",
    caption: "雙語 COA 原創保證・永久典藏履歷",
    primaryCta: { label: "探索藝術作品 →", href: "/explore" },
    secondaryCta: { label: "瀏覽精選策展 →", href: "/exhibitions" },
  },
];

export function HeroBanner() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[activeIndex];

  return (
    <section className="relative w-full overflow-hidden bg-[#0B3D36]">
      {/* 滿版建築與居家空間實景掛畫影像 */}
      <div className="relative min-h-[430px] sm:min-h-[500px] lg:min-h-[560px] flex items-center">
        {HERO_SLIDES.map((item, idx) => (
          <div
            key={item.id}
            aria-hidden={idx !== activeIndex}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === activeIndex ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl}
              alt={item.imageAlt}
              className="h-full w-full object-cover object-center"
            />
            {/* 深墨綠低調漸層遮罩，確保雲白字體清晰可讀同時保留右側日光空間質感 */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B3D36]/90 via-[#0B3D36]/62 to-[#0B3D36]/15 sm:to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B3D36]/70 via-transparent to-[#0B3D36]/20" />
          </div>
        ))}

        {/* 前景策展文字層級 */}
        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-4 sm:space-y-5">
            <p className="font-serif-gallery italic text-sm sm:text-base tracking-[0.14em] text-[#E8E6E1]/90">
              {slide.eyebrow}
            </p>

            <div className="space-y-2">
              <h1 className="font-serif-gallery text-[28px] sm:text-4xl lg:text-[46px] font-semibold text-[#F7F5EF] leading-[1.24] tracking-[0.05em]">
                {slide.headlinePrimary}
              </h1>
              <p className="font-serif-gallery text-lg sm:text-2xl font-medium text-[#E8E6E1] tracking-[0.06em]">
                {slide.headlineSecondary}
              </p>
            </div>

            <p className="text-xs sm:text-[15px] text-[#E8E6E1]/90 leading-[1.8] max-w-xl">
              {slide.subtitle}
            </p>

            {/* 雙藥丸形（rounded-full）CTA：現代朱砂實心 ＋ 透明雲白框 */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={slide.primaryCta.href}
                className="inline-flex items-center justify-center rounded-full bg-[#C63D2F] px-6 sm:px-7 py-3 text-xs sm:text-sm font-medium text-[#F7F5EF] hover:bg-[#A83226] transition-colors shadow-sm"
              >
                {slide.primaryCta.label}
              </Link>
              <Link
                href={slide.secondaryCta.href}
                className="inline-flex items-center justify-center rounded-full border border-[#F7F5EF]/75 bg-[#0B3D36]/35 backdrop-blur-xs px-6 sm:px-7 py-3 text-xs sm:text-sm font-medium text-[#F7F5EF] hover:bg-[#F7F5EF] hover:text-[#0B3D36] transition-colors"
              >
                {slide.secondaryCta.label}
              </Link>
            </div>
          </div>

          {/* 底部左側輪播指示圓點 ＋ 右側策展場景註記 */}
          <div className="mt-10 sm:mt-12 flex items-center justify-between gap-4">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="主視覺輪播切換"
            >
              {HERO_SLIDES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`切換至第 ${idx + 1} 張主視覺`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "w-7 bg-[#C63D2F]"
                      : "w-2 bg-[#F7F5EF]/50 hover:bg-[#F7F5EF]/80"
                  }`}
                />
              ))}
            </div>

            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#F7F5EF]/25 bg-[#0B3D36]/55 backdrop-blur-xs px-3.5 py-1 text-[11px] text-[#E8E6E1]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2A5C6A]" />
              {slide.caption}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
