"use client";

import React, { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { AiFilterStatusBar } from "@/components/ai/AiFilterStatusBar";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import type { ArtworkDTO } from "@/types/artwork";

interface HomeGalleryShowcaseProps {
  artworks: ArtworkDTO[];
  children: React.ReactNode;
}

export function HomeGalleryShowcase({
  artworks,
  children,
}: HomeGalleryShowcaseProps) {
  const { aiRecommendation, isAiDrawerOpen, openAiDrawerWithPrompt } =
    useStorefront();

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

  // 收到新的 AI 推薦結果時，平滑將主頁捲動至頂部 AI 推薦展牆，方便邊聊邊看左側結果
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

  const weeklyAvailable = useMemo(
    () => artworks.filter((a) => a.current_status === "Available").slice(0, 4),
    [artworks]
  );

  const popularTracked = useMemo(
    () =>
      [...artworks]
        .sort((a, b) => b.watchlistCount - a.watchlistCount)
        .slice(0, 4),
    [artworks]
  );

  const hasActiveAiFilter =
    Boolean(aiRecommendation) && recommendedArtworks.length > 0;

  return (
    <div
      className={`transition-[padding] duration-300 ease-out ${
        isAiDrawerOpen ? "md:pr-[420px] lg:pr-[440px]" : ""
      }`}
    >
      {/* AI 推薦即時連動展牆（當 AI 顧問篩選出推薦作品時，於主頁最頂部即時呈現） */}
      {hasActiveAiFilter && (
        <section
          ref={liveSectionRef}
          className="scroll-mt-28 border-b border-[#DDDAD3] bg-[#F7F5EF]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
            <AiFilterStatusBar
              matchedCount={recommendedArtworks.length}
              totalCatalogCount={artworks.length}
            />

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                  AI CURATED MATCHES · LIVE SYNC
                </p>
                <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1E1E20] mt-1">
                  AI 策展顧問為您精選的畫作
                </h2>
              </div>
              <Link
                href="/explore"
                className="text-xs font-medium text-[#1E1E20] border-b border-[#0B3D36] pb-0.5 hover:text-[#C63D2F] hover:border-[#C63D2F] transition-colors self-start sm:self-auto"
              >
                前往多維度探索頁檢視 →
              </Link>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-6 transition-all duration-300 ${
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

      {/* 完整首頁內容（未套用 AI 篩選時完整呈現；套用 AI 篩選時仍保留下方策展與品牌探索區塊） */}
      {!hasActiveAiFilter && (
        <>
          {children}

          {/* 本週新上架精選 */}
          <section className="border-t border-[#DDDAD3] bg-white/60">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                    NEW ARRIVALS · AVAILABLE NOW
                  </p>
                  <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1E1E20] mt-1.5">
                    本週新上架精選
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5C6360] mt-1.5">
                    涵蓋原創藝術家直售、簽約畫廊限量版畫與藏家二級釋出，全數附帶完整來源紀錄。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() =>
                      openAiDrawerWithPrompt("適合北歐風客廳的抽象畫")
                    }
                    className="rounded-full border border-[#C63D2F]/35 bg-[#C63D2F]/[0.05] px-3.5 py-1.5 text-xs font-medium text-[#C63D2F] hover:bg-[#C63D2F] hover:text-white transition-colors cursor-pointer"
                  >
                    ✨ 請 AI 顧問挑畫
                  </button>
                  <Link
                    href="/explore?status=Available"
                    className="text-xs font-medium text-[#1E1E20] border-b border-[#0B3D36] pb-0.5 hover:text-[#C63D2F] hover:border-[#C63D2F] transition-colors"
                  >
                    檢視全部可購買作品 →
                  </Link>
                </div>
              </div>

              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-6 transition-all duration-300 ${
                  isAiDrawerOpen ? "xl:grid-cols-2" : "lg:grid-cols-4"
                }`}
              >
                {weeklyAvailable.map((artwork) => (
                  <ArtworkCard key={artwork.artwork_id} artwork={artwork} />
                ))}
              </div>
            </div>
          </section>

          {/* 高人氣追蹤典藏榜 */}
          <section className="border-t border-[#DDDAD3]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                    MOST WATCHED · PERMANENT ARCHIVE
                  </p>
                  <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1E1E20] mt-1.5">
                    高人氣追蹤典藏榜
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5C6360] mt-1.5">
                    即使作品處於出租中或已進入私人藏家收藏庫，您仍可追蹤永久檔案，第一時間接收歸還或再次展售通知。
                  </p>
                </div>
                <Link
                  href="/explore"
                  className="text-xs font-medium text-[#1E1E20] border-b border-[#0B3D36] pb-0.5 hover:text-[#C63D2F] hover:border-[#C63D2F] transition-colors self-start sm:self-auto"
                >
                  探索全部 {artworks.length} 件典藏 →
                </Link>
              </div>

              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-6 transition-all duration-300 ${
                  isAiDrawerOpen ? "xl:grid-cols-2" : "lg:grid-cols-4"
                }`}
              >
                {popularTracked.map((artwork) => (
                  <ArtworkCard key={artwork.artwork_id} artwork={artwork} />
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
