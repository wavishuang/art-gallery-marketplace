import React from "react";

interface ArtintoLogoProps {
  /** light = 淺底深墨綠主色；inverse = 深墨綠底反白雲白 */
  variant?: "light" | "inverse";
  size?: "sm" | "md";
  showSubtitle?: boolean;
}

/**
 * 墨白朱青｜ARTINTO 品牌識別標誌（v1.1 定案）
 * - 2D 純色扁平化（Flat Matte）開放式交織絲帶「A」字圖標
 * - 交疊處保留乾淨負空間斷口、右下角平切收尾，嚴禁 3D 陰影、金屬光澤或漸層
 */
export function ArtintoLogo({
  variant = "light",
  size = "md",
  showSubtitle = true,
}: ArtintoLogoProps) {
  const isInverse = variant === "inverse";
  const primaryRibbon = isInverse ? "#F7F5EF" : "#0B3D36";
  const accentVermilion = "#C63D2F";
  const accentCeladon = isInverse ? "#6FA4B2" : "#2A5C6A";

  const iconSize = size === "sm" ? "h-8 w-8" : "h-9 w-9 sm:h-10 sm:w-10";

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
      {/* 2D Flat Matte 開放式交織絲帶「A」字標誌 */}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${iconSize} shrink-0`}
      >
        {/* 左側上升主絲帶（深墨綠，開放頂點轉折，底部平切） */}
        <path
          d="M6.5 34L17.8 6.5H23.1L12.1 34H6.5Z"
          fill={primaryRibbon}
        />
        {/* 右側下降絲帶（與橫向朱砂帶交疊處留白斷口，右下角平切收尾） */}
        <path
          d="M21.8 11.4L26.2 21.8H20.8L18.4 16.0L21.8 11.4Z"
          fill={accentCeladon}
        />
        <path
          d="M27.6 25.2L31.4 34H25.7L22.5 26.5L27.6 25.2Z"
          fill={primaryRibbon}
        />
        {/* 中央交織現代朱砂斜橫帶（兩側與主筆畫保留乾淨負空間斷口） */}
        <path
          d="M15.8 23.6H27.8L29.6 27.6H14.1L15.8 23.6Z"
          fill={accentVermilion}
        />
      </svg>

      {/* 全大寫字標 ARTINTO（字距 0.18em）＋ 中文副標「墨白朱青」 */}
      <span className="leading-none flex flex-col">
        <span
          className={`font-serif-gallery font-semibold uppercase tracking-[0.18em] whitespace-nowrap ${
            size === "sm" ? "text-sm sm:text-base" : "text-base sm:text-lg"
          } ${isInverse ? "text-[#F7F5EF]" : "text-[#0B3D36]"}`}
        >
          ARTINTO
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 text-[10px] sm:text-[11px] font-medium tracking-[0.26em] whitespace-nowrap ${
              isInverse ? "text-[#E8E6E1]/80" : "text-[#5C6360]"
            }`}
          >
            墨白朱青
          </span>
        )}
      </span>
    </span>
  );
}
