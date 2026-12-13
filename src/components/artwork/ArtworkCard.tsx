"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  formatDimensions,
  formatNTD,
  type ArtworkDTO,
} from "@/types/artwork";
import { useStorefront } from "@/components/providers/StorefrontProvider";

interface ArtworkCardProps {
  artwork: ArtworkDTO;
  highlighted?: boolean;
  highlightRank?: number;
  /** compact = 首頁「精選推薦」視覺板極簡卡片；gallery = 探索頁標準卡片 */
  compact?: boolean;
}

/**
 * 作品展示卡片（v1.1 介面紅線 × 視覺板定案）
 * - 純淨畫作影像，嚴禁壓印任何促銷角標或折扣標籤
 * - 僅於右上角配置極簡圓形愛心收藏鈕
 * - 資訊區：作品標題、藝術家名、媒材與尺寸（tabular-nums）、現代朱砂色價格（#C63D2F）與極簡購物車小框鈕
 */
export function ArtworkCard({
  artwork,
  highlighted = false,
  highlightRank,
  compact = false,
}: ArtworkCardProps) {
  const router = useRouter();
  const {
    watchlistIds,
    toggleWatchlist,
    addToCart,
    setIsCartOpen,
    getWatchCount,
  } = useStorefront();
  const [busy, setBusy] = useState(false);

  const isWatching = watchlistIds.includes(artwork.artwork_id);
  const watchCount = getWatchCount(artwork.artwork_id, artwork.watchlistCount);
  const listing = artwork.activeListing;

  const artistLabel = artwork.is_anonymous
    ? "作者不詳 / 佚名"
    : artwork.artist?.display_name ?? "原創藝術家";

  const isSpatialB2bFit =
    (artwork.dimensions?.width_cm ?? 0) >= 80 ||
    (artwork.dimensions?.height_cm ?? 0) >= 90;

  const handleToggleWatch = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    await toggleWatchlist(artwork.artwork_id);
    setBusy(false);
  };

  const handleQuickCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (artwork.current_status !== "Available" || !listing?.price) {
      router.push(`/artwork/${artwork.artwork_id}`);
      return;
    }
    addToCart({
      artwork_id: artwork.artwork_id,
      title: artwork.title,
      artistName: artistLabel,
      imageUrl: artwork.primary_image_url,
      mode: "buy",
      price: listing.price,
      shippingLabel: "標準防護包材盒專送",
      shippingFee: 0,
    });
    setIsCartOpen(true);
  };

  return (
    <article
      className={`group flex flex-col bg-white rounded-xl overflow-hidden transition-all duration-300 ${
        highlighted
          ? "border border-[#C63D2F]/65 ring-2 ring-[#C63D2F]/20 shadow-[0_14px_34px_rgba(198,61,47,0.10)]"
          : "border border-[#DDDAD3] hover:border-[#0B3D36]/45 hover:shadow-[0_12px_30px_rgba(11,61,54,0.08)]"
      }`}
    >
      {/* 純淨作品影像區（無任何促銷角標，僅右上角圓形愛心收藏鈕） */}
      <div className="relative aspect-[4/3] bg-[#E8E6E1] overflow-hidden">
        <Link
          href={`/artwork/${artwork.artwork_id}`}
          className="block h-full w-full"
        >
          {artwork.primary_image_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={artwork.primary_image_url}
              alt={artwork.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-xs text-[#5C6360]">
              尚無作品影像
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={handleToggleWatch}
          disabled={busy}
          aria-label={isWatching ? "取消收藏作品" : "收藏此作品"}
          className={`absolute top-2.5 right-2.5 h-8 w-8 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
            isWatching
              ? "bg-[#C63D2F] border-[#C63D2F] text-[#F7F5EF] shadow-sm"
              : "bg-[#0B3D36]/35 backdrop-blur-xs border-[#F7F5EF]/50 text-[#F7F5EF] hover:bg-[#C63D2F] hover:border-[#C63D2F]"
          }`}
        >
          <svg
            className="w-4 h-4"
            fill={isWatching ? "currentColor" : "none"}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.8}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>
      </div>

      {/* 作品資訊區 */}
      <div
        className={`flex-1 flex flex-col justify-between ${
          compact ? "p-3.5 gap-2.5" : "p-4 gap-3"
        }`}
      >
        <div className="space-y-1">
          {(highlighted || (!compact && isSpatialB2bFit)) && (
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              {highlighted && (
                <span className="inline-flex items-center gap-1 rounded bg-[#C63D2F] px-2 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
                  ✨ AI 推薦{highlightRank ? ` #${highlightRank}` : ""}
                </span>
              )}
              {!compact && isSpatialB2bFit && (
                <span className="inline-flex items-center rounded border border-[#2A5C6A]/30 bg-[#2A5C6A]/10 px-2 py-0.5 text-[10px] font-medium text-[#2A5C6A]">
                  商業空間適配
                </span>
              )}
            </div>
          )}

          <Link
            href={`/artwork/${artwork.artwork_id}`}
            className={`block font-serif-gallery font-semibold text-[#0B3D36] leading-snug group-hover:text-[#C63D2F] transition-colors line-clamp-1 ${
              compact ? "text-[15px]" : "text-base"
            }`}
          >
            {artwork.title}
          </Link>

          <p className="text-xs text-[#5C6360] truncate">{artistLabel}</p>

          <p className="text-[11px] text-[#5C6360] line-clamp-1 font-tabular">
            {artwork.medium}｜{formatDimensions(artwork.dimensions)}
          </p>
        </div>

        {/* 底部：現代朱砂色價格 ＋ 極簡購物車小框鈕 */}
        <div className="pt-2.5 border-t border-[#E8E6E1] flex items-center justify-between gap-2">
          {artwork.current_status === "Available" ? (
            <>
              <span className="text-sm sm:text-[15px] font-semibold text-[#C63D2F] font-tabular">
                {formatNTD(listing?.price)}
              </span>
              <button
                type="button"
                onClick={handleQuickCart}
                aria-label={`將「${artwork.title}」加入購物車`}
                title="加入典藏購物袋"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDDAD3] bg-[#F7F5EF] text-[#0B3D36] hover:border-[#0B3D36] hover:bg-[#0B3D36] hover:text-[#F7F5EF] transition-colors cursor-pointer shrink-0"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                  />
                </svg>
              </button>
            </>
          ) : artwork.current_status === "Reserved" ? (
            <div className="flex items-center justify-between w-full gap-2">
              <span className="text-[11px] font-medium text-[#2A5C6A]">
                藏家保留中
              </span>
              <span className="text-[11px] text-[#5C6360] font-tabular">
                ♡ {watchCount}
              </span>
            </div>
          ) : artwork.current_status === "Sold" ? (
            <div className="flex items-center justify-between w-full gap-2">
              <span className="text-[11px] font-medium text-[#0B3D36]">
                已典藏售出
              </span>
              <Link
                href={`/artwork/${artwork.artwork_id}`}
                className="text-[11px] font-medium text-[#2A5C6A] hover:underline"
              >
                履歷 →
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full gap-2">
              <span className="text-[11px] text-[#5C6360]">
                {artwork.current_status === "Rented_Out"
                  ? "合作空間展出中"
                  : "永久典藏檔案"}
              </span>
              <Link
                href={`/artwork/${artwork.artwork_id}`}
                className="text-[11px] font-medium text-[#2A5C6A] hover:underline"
              >
                檢視 →
              </Link>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
