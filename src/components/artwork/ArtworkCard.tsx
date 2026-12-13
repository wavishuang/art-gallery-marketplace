"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  formatDimensions,
  formatNTD,
  getListingSourceLabel,
  type ArtworkDTO,
} from "@/types/artwork";
import { useStorefront } from "@/components/providers/StorefrontProvider";

interface ArtworkCardProps {
  artwork: ArtworkDTO;
  highlighted?: boolean;
  highlightRank?: number;
}

/**
 * 作品展示卡片（v1.1 介面紅線定案）
 * - 採極簡 1px 暖石灰細框（#DDDAD3）
 * - 嚴禁在畫作縮圖上壓印任何促銷角標、狀態標籤或折扣徽章，讓原創畫作成為絕對視覺主角
 * - B2B 空間適配標籤以沉靜青瓷（#2A5C6A）極簡呈現於圖片下方資訊區
 */
export function ArtworkCard({
  artwork,
  highlighted = false,
  highlightRank,
}: ArtworkCardProps) {
  const { watchlistIds, toggleWatchlist, getWatchCount } = useStorefront();
  const [busy, setBusy] = useState(false);

  const isWatching = watchlistIds.includes(artwork.artwork_id);
  const watchCount = getWatchCount(artwork.artwork_id, artwork.watchlistCount);
  const listing = artwork.activeListing;
  const sourceBadge = getListingSourceLabel(
    listing?.listing_type,
    listing?.seller_badge
  );

  const artistLabel = artwork.is_anonymous
    ? "作者不詳 / 佚名"
    : artwork.artist?.display_name ?? "原創藝術家";

  // 商業空間／客廳主牆適配判斷（寬幅 >= 80cm 或高幅 >= 90cm）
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

  return (
    <article
      className={`group flex flex-col bg-white rounded-xl overflow-hidden transition-all duration-300 ${
        highlighted
          ? "border border-[#C63D2F]/65 ring-2 ring-[#C63D2F]/20 shadow-[0_14px_34px_rgba(198,61,47,0.10)]"
          : "border border-[#DDDAD3] hover:border-[#0B3D36]/45 hover:shadow-[0_12px_32px_rgba(11,61,54,0.06)]"
      }`}
    >
      {/* 純淨作品展牆影像區 — 嚴禁在畫作縮圖上壓印任何角標或遮罩標籤 */}
      <Link
        href={`/artwork/${artwork.artwork_id}`}
        className="block aspect-[4/3] bg-[#E8E6E1] overflow-hidden"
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

      {/* 作品策展資訊區（所有標籤與互動皆置於畫作下方留白區） */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          {/* 頂部元資料：來源 / B2B 空間適配（沉靜青瓷） / AI 推薦 / 追蹤鈕 */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {highlighted && (
                <span className="inline-flex items-center gap-1 rounded bg-[#C63D2F] px-2 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
                  ✨ AI 推薦{highlightRank ? ` #${highlightRank}` : ""}
                </span>
              )}
              {isSpatialB2bFit && (
                <span className="inline-flex items-center rounded border border-[#2A5C6A]/30 bg-[#2A5C6A]/10 px-2 py-0.5 text-[10px] font-medium text-[#2A5C6A]">
                  商業空間適配
                </span>
              )}
              <span className="inline-flex items-center rounded border border-[#DDDAD3] bg-[#F7F5EF] px-2 py-0.5 text-[10px] font-medium text-[#5C6360]">
                {sourceBadge.label}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleWatch}
              disabled={busy}
              aria-label={isWatching ? "取消追蹤作品" : "追蹤此作品"}
              className={`h-7 w-7 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                isWatching
                  ? "bg-[#C63D2F] border-[#C63D2F] text-[#F7F5EF]"
                  : "bg-[#F7F5EF] border-[#DDDAD3] text-[#5C6360] hover:border-[#C63D2F] hover:text-[#C63D2F]"
              }`}
            >
              <span className="text-xs leading-none">
                {isWatching ? "♥" : "♡"}
              </span>
            </button>
          </div>

          {/* 作品標題與創作者 */}
          <div>
            <Link
              href={`/artwork/${artwork.artwork_id}`}
              className="block font-serif-gallery text-[17px] font-semibold text-[#0B3D36] leading-snug group-hover:text-[#C63D2F] transition-colors line-clamp-1"
            >
              {artwork.title}
            </Link>
            <p className="text-xs text-[#5C6360] mt-0.5 truncate">
              {artistLabel}
              {artwork.creation_year ? ` · ${artwork.creation_year}` : ""}
            </p>
          </div>

          {/* 媒材與尺寸（等寬數字） */}
          <p className="text-[11px] text-[#5C6360] line-clamp-1 font-tabular">
            {artwork.medium} · {formatDimensions(artwork.dimensions)}
          </p>
        </div>

        {/* 底部：透明標價與履約狀態 */}
        <div className="pt-3 border-t border-[#DDDAD3]/80">
          {artwork.current_status === "Available" && (
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#1E1E20] font-tabular">
                  {formatNTD(listing?.price)}
                </p>
                <p className="text-[11px] text-[#5C6360] mt-0.5">
                  原創現貨 · 7 天鑑賞期託管
                </p>
              </div>
              <Link
                href={`/artwork/${artwork.artwork_id}`}
                className="text-[11px] font-medium text-[#C63D2F] hover:text-[#A83226] transition-colors shrink-0"
              >
                立即收藏 →
              </Link>
            </div>
          )}

          {artwork.current_status === "Reserved" && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#2A5C6A]">
                藏家保留中（24H 核帳）
              </span>
              <span className="text-[11px] text-[#5C6360] shrink-0 font-tabular">
                ♡ {watchCount} 人追蹤
              </span>
            </div>
          )}

          {artwork.current_status === "Sold" && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#0B3D36]">
                已典藏售出 · 永久履歷存證
              </span>
              <Link
                href={`/artwork/${artwork.artwork_id}`}
                className="text-[11px] font-medium text-[#2A5C6A] hover:underline"
              >
                檢視檔案 →
              </Link>
            </div>
          )}

          {artwork.current_status === "Rented_Out" && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#5C6360]">
                合作空間展出中
              </span>
              <Link
                href={`/b2b-inquiry?artworkId=${encodeURIComponent(
                  artwork.artwork_id
                )}`}
                className="text-[11px] font-medium text-[#2A5C6A] hover:underline"
              >
                洽詢相似風格 →
              </Link>
            </div>
          )}

          {artwork.current_status === "In_Collection" && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#5C6360]">
                私人典藏（永久保留頁）
              </span>
              <Link
                href={`/artwork/${artwork.artwork_id}`}
                className="text-[11px] font-medium text-[#2A5C6A] hover:underline"
              >
                追蹤再次展售 ({watchCount})
              </Link>
            </div>
          )}

          {artwork.current_status !== "Available" &&
            artwork.current_status !== "Rented_Out" &&
            artwork.current_status !== "In_Collection" &&
            artwork.current_status !== "Reserved" &&
            artwork.current_status !== "Sold" && (
              <div className="flex items-center justify-between text-xs text-[#5C6360]">
                <span>策展審核建檔中</span>
                <span className="font-tabular">♡ {watchCount} 人追蹤</span>
              </div>
            )}
        </div>
      </div>
    </article>
  );
}
