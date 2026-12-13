"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { AiFilterStatusBar } from "@/components/ai/AiFilterStatusBar";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import type { ArtworkDTO } from "@/types/artwork";

interface HomeGalleryShowcaseProps {
  artworks: ArtworkDTO[];
  /** Hero 與四大服務承諾橫幅（置於精選推薦複合展區上方） */
  heroSlot: React.ReactNode;
  /** 下半段品牌生態區（認選藝術家、服務與合作、三大敘事支柱與策展） */
  children: React.ReactNode;
}

const MEDIUM_FILTERS = [
  { id: "all", label: "全部" },
  { id: "油畫", label: "油畫" },
  { id: "水彩", label: "水彩" },
  { id: "壓克力", label: "壓克力" },
  { id: "水墨", label: "水墨設色" },
  { id: "複合媒材", label: "複合媒材" },
  { id: "攝影", label: "攝影" },
  { id: "雕塑", label: "雕塑" },
] as const;

export function HomeGalleryShowcase({
  artworks,
  heroSlot,
  children,
}: HomeGalleryShowcaseProps) {
  const { aiRecommendation, isAiDrawerOpen } = useStorefront();
  const [selectedMedium, setSelectedMedium] = useState<string>("all");

  const liveSectionRef = useRef<HTMLElement | null>(null);
  const lastScrolledSeqRef = useRef<number>(0);

  // 依據 AI 推薦排序過濾出真實館藏 ArtworkDTO
  const recommendedArtworks = useMemo(() => {
    if (!aiRecommendation || aiRecommendation.artworkIds.length === 0) {
      return [];
    }
    const byId = new Map(artworks.map((aw) => [aw.artwork_id, aw]));
    const ordered: ArtworkDTO[] = [];
    for (const id of aiRecommendation.artworkIds) {
      const found = byId.get(id);
      if (found) ordered.push(found);
    }
    return ordered;
  }, [artworks, aiRecommendation]);

  useEffect(() => {
    if (
      aiRecommendation &&
      aiRecommendation.updatedSeq > 0 &&
      aiRecommendation.updatedSeq !== lastScrolledSeqRef.current
    ) {
      lastScrolledSeqRef.current = aiRecommendation.updatedSeq;
      liveSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [aiRecommendation]);

  // 依媒材篩選「精選推薦」作品（優先展示 Available，其次依人氣排序）
  const filteredFeatured = useMemo(() => {
    const sorted = [...artworks].sort((a, b) => {
      const aAvail = a.current_status === "Available" ? 0 : 1;
      const bAvail = b.current_status === "Available" ? 0 : 1;
      if (aAvail !== bAvail) return aAvail - bAvail;
      return b.watchlistCount - a.watchlistCount;
    });

    if (selectedMedium === "all") return sorted.slice(0, 4);

    const matched = sorted.filter(
      (aw) =>
        aw.medium.includes(selectedMedium) ||
        aw.title.includes(selectedMedium)
    );
    return matched.slice(0, 4);
  }, [artworks, selectedMedium]);

  const hasActiveAiFilter =
    Boolean(aiRecommendation) && recommendedArtworks.length > 0;

  return (
    <div
      className={`transition-[padding] duration-300 ease-out ${
        isAiDrawerOpen ? "md:pr-[420px] lg:pr-[440px]" : ""
      }`}
    >
      {/* AI 推薦即時連動展牆 */}
      {hasActiveAiFilter && (
        <section
          ref={liveSectionRef}
          className="scroll-mt-24 border-b border-[#DDDAD3] bg-[#F7F5EF]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
            <AiFilterStatusBar
              matchedCount={recommendedArtworks.length}
              totalCatalogCount={artworks.length}
            />

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="h-6 w-1 rounded-full bg-[#C63D2F]" />
                <div>
                  <h2 className="font-serif-gallery text-2xl font-semibold text-[#0B3D36]">
                    AI 藝術顧問為您精選的畫作
                  </h2>
                </div>
              </div>
              <Link
                href="/explore"
                className="text-xs font-medium text-[#0B3D36] hover:text-[#C63D2F] transition-colors self-start sm:self-auto"
              >
                前往多維度探索頁檢視 →
              </Link>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-5 ${
                isAiDrawerOpen ? "xl:grid-cols-2" : "lg:grid-cols-4"
              }`}
            >
              {recommendedArtworks.map((artwork, index) => (
                <ArtworkCard
                  key={artwork.artwork_id}
                  artwork={artwork}
                  highlighted={true}
                  highlightRank={index + 1}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 完整首頁視覺節奏 */}
      {!hasActiveAiFilter && (
        <>
          {heroSlot}

          {/* ==================== 精選推薦（68%）× 空間藝術媒合（32%）複合展區 ==================== */}
          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
              {/* 左側（約 68%：lg:col-span-8）：精選推薦 ＋ 媒材篩選膠囊 ＋ 4 欄極簡作品卡片 */}
              <div className="lg:col-span-8 flex flex-col justify-between gap-5 min-w-0">
                <div className="space-y-4">
                  {/* 區塊標題列（左朱砂直條 ＋ 標題 ＋ 右「瀏覽更多作品 →」） */}
                  <div className="flex items-end justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className="h-6 w-1 rounded-full bg-[#C63D2F] shrink-0"
                      />
                      <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#0B3D36] shrink-0">
                        精選推薦
                      </h2>
                      <span className="hidden sm:inline text-xs text-[#5C6360] truncate">
                        發現值得收藏的原創藝術作品
                      </span>
                    </div>

                    <Link
                      href="/explore"
                      className="text-xs font-medium text-[#C63D2F] hover:text-[#A83226] transition-colors whitespace-nowrap shrink-0"
                    >
                      瀏覽更多作品 →
                    </Link>
                  </div>

                  {/* 媒材分類篩選膠囊列（桌面與手機皆可橫向滑動） */}
                  <div
                    role="tablist"
                    aria-label="媒材快速篩選"
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                  >
                    {MEDIUM_FILTERS.map((filter) => {
                      const isActive = selectedMedium === filter.id;
                      return (
                        <button
                          key={filter.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setSelectedMedium(filter.id)}
                          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer border ${
                            isActive
                              ? "bg-[#0B3D36] text-[#F7F5EF] border-[#0B3D36]"
                              : "bg-white text-[#5C6360] border-[#DDDAD3] hover:border-[#0B3D36] hover:text-[#0B3D36]"
                          }`}
                        >
                          {filter.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 作品卡片展示：手機版橫向滑動列（還原手機視覺板），桌面版 4 欄極簡卡片 */}
                {filteredFeatured.length > 0 ? (
                  <>
                    {/* 手機版橫向滑動卡片列 */}
                    <div className="flex md:hidden gap-3.5 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 no-scrollbar">
                      {filteredFeatured.map((artwork) => (
                        <div
                          key={artwork.artwork_id}
                          className="w-[215px] shrink-0 snap-start"
                        >
                          <ArtworkCard artwork={artwork} compact />
                        </div>
                      ))}
                    </div>

                    {/* 平板與桌面版 4 欄卡片網格 */}
                    <div
                      className={`hidden md:grid gap-4 ${
                        isAiDrawerOpen
                          ? "md:grid-cols-2"
                          : "md:grid-cols-2 xl:grid-cols-4"
                      }`}
                    >
                      {filteredFeatured.map((artwork) => (
                        <ArtworkCard
                          key={artwork.artwork_id}
                          artwork={artwork}
                          compact
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-white p-8 text-center space-y-3">
                    <p className="text-sm text-[#5C6360]">
                      目前此媒材精選館藏更新中，歡迎切換「全部」或提交專屬風格委託。
                    </p>
                    <div className="flex items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedMedium("all")}
                        className="rounded-full bg-[#0B3D36] px-4 py-2 text-xs font-medium text-[#F7F5EF] cursor-pointer"
                      >
                        檢視全部精選
                      </button>
                      <Link
                        href="/b2b-inquiry?type=commission"
                        className="rounded-full border border-[#0B3D36] px-4 py-2 text-xs font-medium text-[#0B3D36] hover:bg-[#0B3D36] hover:text-[#F7F5EF] transition-colors"
                      >
                        洽詢風格委託 →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 右側（約 32%：lg:col-span-4）：桌面版大幅「空間藝術媒合」實景看板卡 */}
              <div className="hidden lg:flex lg:col-span-4">
                <div className="relative w-full rounded-2xl overflow-hidden border border-[#0B3D36] bg-[#0B3D36] text-[#F7F5EF] flex flex-col justify-between p-7 min-h-[340px] group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1616137466211-f939a420be84?auto=format&fit=crop&w=1000&q=85"
                    alt="空間藝術媒合實景配置"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0B3D36]/95 via-[#0B3D36]/80 to-[#0B3D36]/35" />

                  <div className="relative z-10 space-y-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F5EF]/30 bg-[#2A5C6A]/90 px-3 py-1 text-[11px] font-medium tracking-wider text-[#F7F5EF]">
                      空間藝術媒合 · For Trade
                    </span>
                    <h3 className="font-serif-gallery text-2xl xl:text-[26px] font-semibold text-[#F7F5EF] leading-snug">
                      為您的空間，
                      <br />
                      量身打造藝術提案
                    </h3>
                    <p className="text-xs text-[#E8E6E1]/90 tracking-wide">
                      住宅・商業空間・公共場域
                    </p>
                  </div>

                  <div className="relative z-10 pt-6">
                    <Link
                      href="/b2b-inquiry"
                      className="inline-flex items-center gap-2 rounded-full bg-[#F7F5EF] px-6 py-2.5 text-xs font-semibold text-[#0B3D36] hover:bg-[#C63D2F] hover:text-[#F7F5EF] transition-colors shadow-sm"
                    >
                      <span>立即諮詢 →</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== 手機版雙並排視覺卡（空間藝術媒合 ＋ 委託創作） ==================== */}
            <div className="grid grid-cols-2 gap-3 mt-6 lg:hidden">
              {/* 左卡：深墨綠「空間藝術媒合」 */}
              <Link
                href="/b2b-inquiry"
                className="relative rounded-2xl overflow-hidden bg-[#0B3D36] text-[#F7F5EF] p-4 min-h-[168px] flex flex-col justify-between"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1616137466211-f939a420be84?auto=format&fit=crop&w=700&q=80"
                  alt="空間藝術媒合"
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#0B3D36]/95 via-[#0B3D36]/80 to-[#2A5C6A]/55" />
                <div className="relative z-10 space-y-1.5">
                  <h3 className="font-serif-gallery text-base font-semibold">
                    空間藝術媒合
                  </h3>
                  <p className="text-[11px] text-[#E8E6E1]/85 leading-snug">
                    為住宅、商業與公共空間打造專屬氛圍
                  </p>
                </div>
                <span className="relative z-10 inline-flex items-center justify-center rounded-full border border-[#F7F5EF]/70 px-3 py-1 text-[11px] font-medium text-[#F7F5EF] w-fit">
                  了解服務 →
                </span>
              </Link>

              {/* 右卡：溫潤現代朱砂調「委託創作」 */}
              <Link
                href="/b2b-inquiry?type=commission"
                className="relative rounded-2xl overflow-hidden bg-[#A83226] text-[#F7F5EF] p-4 min-h-[168px] flex flex-col justify-between"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=80"
                  alt="藝術家委託創作"
                  className="absolute inset-0 h-full w-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#A83226]/92 via-[#C63D2F]/80 to-[#0B3D36]/45" />
                <div className="relative z-10 space-y-1.5">
                  <h3 className="font-serif-gallery text-base font-semibold">
                    委託創作
                  </h3>
                  <p className="text-[11px] text-[#F7F5EF]/90 leading-snug">
                    與藝術家合作，實現專屬的藝術作品
                  </p>
                </div>
                <span className="relative z-10 inline-flex items-center justify-center rounded-full border border-[#F7F5EF]/80 px-3 py-1 text-[11px] font-medium text-[#F7F5EF] w-fit">
                  立即洽詢 →
                </span>
              </Link>
            </div>
          </section>

          {children}
        </>
      )}
    </div>
  );
}
