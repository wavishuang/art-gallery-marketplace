"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  formatDateZh,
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

  const handleToggleWatch = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    await toggleWatchlist(artwork.artwork_id);
    setBusy(false);
  };

  const badgeToneClass =
    sourceBadge.tone === "vermilion"
      ? "bg-[#9A3412]/10 text-[#9A3412] border-[#9A3412]/20"
      : sourceBadge.tone === "celadon"
      ? "bg-stone-100 text-[#44403C] border-[#D6D3D1]"
      : sourceBadge.tone === "gold"
      ? "bg-[#B45309]/10 text-[#92400E] border-[#B45309]/25"
      : "bg-[#1C1917]/5 text-[#1C1917] border-[#E7E5E4]";

  return (
    <article
      className={`group flex flex-col bg-white rounded-xl overflow-hidden transition-all duration-300 ${
        highlighted
          ? "border border-[#9A3412]/60 ring-2 ring-[#9A3412]/25 shadow-[0_14px_34px_rgba(154,52,18,0.12)]"
          : "border border-[#E7E5E4] hover:border-[#D6D3D1] hover:shadow-[0_12px_32px_rgba(28,25,23,0.06)]"
      }`}
    >
      {/* 作品展牆影像區 */}
      <Link
        href={`/artwork/${artwork.artwork_id}`}
        className="relative block aspect-[4/3] bg-[#F5F3EE] overflow-hidden"
      >
        {artwork.primary_image_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={artwork.primary_image_url}
            alt={artwork.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-xs text-[#78716C]">
            尚無作品影像
          </div>
        )}

        {/* 左上角動態狀態標示 */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[78%]">
          {artwork.current_status === "Rented_Out" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917]/80 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-[#FAF9F6]">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {artwork.rented_buyout_policy === "ROFR_48H"
                ? "出租展示中 · 48H優先買斷"
                : "出租展示中 · 可排隊"}
            </span>
          )}
          {artwork.current_status === "Reserved" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-700/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-amber-50">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-200" />
              保留中 · 待匯款核帳
            </span>
          )}
          {artwork.current_status === "Sold" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#9A3412]/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-[#FAF9F6]">
              已售出 · 託管出貨中
            </span>
          )}
          {artwork.current_status === "In_Collection" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917]/85 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-[#FAF9F6]">
              私人收藏中（永久保留頁）
            </span>
          )}
          {artwork.current_status === "Under_Review" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-900/80 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium text-amber-50">
              二級展售審核中
            </span>
          )}
          {artwork.current_status === "Available" && artwork.is_rentable && (
            <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur-sm border border-[#E7E5E4] px-2.5 py-1 text-[11px] font-medium text-[#1C1917]">
              可買 · 可租換畫
            </span>
          )}
        </div>

        {/* 右上角追蹤按鈕 */}
        <button
          type="button"
          onClick={handleToggleWatch}
          disabled={busy}
          aria-label={isWatching ? "取消追蹤作品" : "追蹤此作品"}
          className={`absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-sm border transition-colors cursor-pointer ${
            isWatching
              ? "bg-[#9A3412] border-[#9A3412] text-white"
              : "bg-white/90 border-[#E7E5E4] text-[#1C1917] hover:border-[#9A3412] hover:text-[#9A3412]"
          }`}
        >
          <span className="text-sm leading-none">{isWatching ? "♥" : "♡"}</span>
        </button>

        {/* 左下角 AI 推薦高亮標章 */}
        {highlighted && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#9A3412] px-2.5 py-1 text-[10px] font-semibold text-[#FAF9F6] shadow-md">
            <span>✨ AI 顧問推薦</span>
            {highlightRank ? (
              <span className="font-mono opacity-90">#{highlightRank}</span>
            ) : null}
          </span>
        )}
      </Link>

      {/* 作品策展資訊區 */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          {/* 來源徽章與 COA 標記 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-medium border ${badgeToneClass}`}
            >
              {sourceBadge.label}
            </span>
            {artwork.coa_serial_number && (
              <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-mono text-[#57534E] bg-[#FAF9F6] border border-[#E7E5E4]">
                COA
              </span>
            )}
            <span className="ml-auto font-mono text-[10px] text-[#A8A29E]">
              {artwork.artwork_id}
            </span>
          </div>

          {/* 作品標題與作者 */}
          <div>
            <Link
              href={`/artwork/${artwork.artwork_id}`}
              className="block font-serif-gallery text-[16px] font-semibold text-[#1C1917] leading-snug group-hover:text-[#9A3412] transition-colors line-clamp-1"
            >
              {artwork.title}
            </Link>
            <p className="text-xs text-[#57534E] mt-0.5 truncate">
              {artistLabel}
              {artwork.creation_year ? ` · ${artwork.creation_year}` : ""}
            </p>
          </div>

          {/* 尺寸與媒材 */}
          <p className="text-[11px] text-[#78716C] line-clamp-1">
            {artwork.medium} · {formatDimensions(artwork.dimensions)}
          </p>
        </div>

        {/* 底部：依狀態動態切換價格／租期／追蹤通知 */}
        <div className="pt-3 border-t border-[#E7E5E4]/80">
          {artwork.current_status === "Available" && (
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  {formatNTD(listing?.price)}
                </p>
                {artwork.is_rentable && artwork.monthly_rent_price ? (
                  <p className="text-[11px] text-[#9A3412] mt-0.5">
                    月租 {formatNTD(artwork.monthly_rent_price)} 起
                  </p>
                ) : (
                  <p className="text-[11px] text-[#78716C] mt-0.5">
                    14 天鑑賞期託管
                  </p>
                )}
              </div>
              <span className="text-[11px] text-[#57534E] shrink-0">
                ♡ {watchCount} 人追蹤
              </span>
            </div>
          )}

          {artwork.current_status === "Rented_Out" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#57534E]">
                  預計歸還{" "}
                  <strong className="font-medium text-[#1C1917]">
                    {formatDateZh(artwork.activeRental?.expected_return_date)}
                  </strong>
                </span>
                <span className="text-[11px] text-[#9A3412] font-medium">
                  🔔 {watchCount} 人排隊
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                <span>買斷參考 {formatNTD(listing?.price)}</span>
                <Link
                  href={`/artwork/${artwork.artwork_id}`}
                  className="text-[#9A3412] hover:underline font-medium"
                >
                  {artwork.rented_buyout_policy === "ROFR_48H"
                    ? "申請優先買斷 →"
                    : "查看歸還排隊 →"}
                </Link>
              </div>
            </div>
          )}

          {artwork.current_status === "In_Collection" && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#57534E]">
                私人藏家典藏中
              </span>
              <Link
                href={`/artwork/${artwork.artwork_id}`}
                className="inline-flex items-center gap-1 rounded-full bg-[#FAF9F6] border border-[#E7E5E4] px-2.5 py-1 text-[11px] font-medium text-[#9A3412] hover:border-[#9A3412] transition-colors"
              >
                🔔 通知再次展售 ({watchCount}人追蹤)
              </Link>
            </div>
          )}

          {artwork.current_status === "Reserved" && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-amber-800">
                🔒 買家保留中（24H 內匯款）
              </span>
              <span className="text-[11px] text-[#57534E] shrink-0">
                ♡ {watchCount} 人追蹤
              </span>
            </div>
          )}

          {artwork.current_status === "Sold" && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#9A3412]">
                已售出 · 14 天託管出貨中
              </span>
              <Link
                href={`/artwork/${artwork.artwork_id}`}
                className="inline-flex items-center gap-1 rounded-full bg-[#FAF9F6] border border-[#E7E5E4] px-2.5 py-1 text-[11px] font-medium text-[#9A3412] hover:border-[#9A3412] transition-colors"
              >
                🔔 追蹤永久檔案
              </Link>
            </div>
          )}

          {artwork.current_status !== "Available" &&
            artwork.current_status !== "Rented_Out" &&
            artwork.current_status !== "In_Collection" &&
            artwork.current_status !== "Reserved" &&
            artwork.current_status !== "Sold" && (
              <div className="flex items-center justify-between text-xs text-[#57534E]">
                <span>狀態：{artwork.current_status}</span>
                <span>♡ {watchCount} 人追蹤</span>
              </div>
            )}
        </div>
      </div>
    </article>
  );
}
