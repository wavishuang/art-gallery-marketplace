import React from "react";

export type ArtintoLogoTheme = "light" | "dark" | "mono";

export interface ArtintoLogoProps {
  /**
   * light = 雲白底（#F7F5EF）使用現代朱砂 #C63D2F ＋ 沉靜青瓷 #2A5C6A
   * dark  = 深墨綠底（#0B3D36）使用純雲白 #F7F5EF 反白標誌
   * mono  = 合約／COA 保證書單色列印（深墨綠 #0B3D36 或炭墨黑 #1E1E20）
   */
  theme?: ArtintoLogoTheme;
  /** 單色模式可指定深墨綠（green）或炭墨黑（ink），預設深墨綠 */
  monoTone?: "green" | "ink";
  size?: "xs" | "sm" | "md" | "lg";
  /** 僅顯示交織絲帶「A」圖標（例如 AI 藝術顧問頭像） */
  iconOnly?: boolean;
  /** 是否顯示中文副標「墨白朱青」（以全形直線｜分隔） */
  showChinese?: boolean;
  className?: string;
}

const SYMBOL_PATHS = {
  celadonBase:
    "M104 272 C89 239 112 192 162 183 C206 175 248 198 291 205 C355 215 388 167 447 185 C504 202 527 265 596 287 C544 289 512 277 476 249 C429 211 395 206 356 217 C311 230 275 235 228 216 C173 193 136 200 118 228 C107 245 104 260 104 272Z",
  vermilionArch:
    "M120 273 C128 297 165 304 196 281 C247 243 290 156 354 71 C371 47 393 34 411 39 C427 43 432 52 441 68 C461 104 498 173 545 260 C518 238 500 219 482 191 C452 145 425 94 407 77 C396 66 385 76 374 91 C330 152 285 246 223 294 C170 336 105 316 103 276Z",
  celadonOverlap:
    "M352 215 C391 189 422 183 454 195 C513 217 525 273 596 287 C551 291 517 281 480 253 C430 216 404 211 367 223 C335 233 315 231 297 224 C314 226 331 225 352 215Z",
} as const;

const SIZE_STYLES = {
  xs: {
    svg: "h-5 w-auto",
    en: "text-xs sm:text-sm",
    bar: "text-xs",
    zh: "text-[11px] sm:text-xs",
    gap: "gap-2",
  },
  sm: {
    svg: "h-6 w-auto",
    en: "text-sm sm:text-[15px]",
    bar: "text-xs sm:text-sm",
    zh: "text-xs sm:text-[13px]",
    gap: "gap-2.5",
  },
  md: {
    svg: "h-7 sm:h-8 w-auto",
    en: "text-[15px] sm:text-[17px]",
    bar: "text-sm sm:text-base",
    zh: "text-[13px] sm:text-sm",
    gap: "gap-2.5 sm:gap-3",
  },
  lg: {
    svg: "h-9 sm:h-10 w-auto",
    en: "text-lg sm:text-xl",
    bar: "text-base sm:text-lg",
    zh: "text-sm sm:text-base",
    gap: "gap-3",
  },
} as const;

/**
 * 墨白朱青｜ARTINTO 定稿版向量品牌標誌（v1.1）
 * - 直接提取自 public/icons/artinto-symbol-{flat,white,mono}.svg 向量路徑
 * - 鎖定 v1.1 定稿色碼（現代朱砂 #C63D2F、沉靜青瓷 #2A5C6A、雲白 #F7F5EF、深墨綠 #0B3D36、炭墨黑 #1E1E20）
 * - 標準字排版：全大寫 ARTINTO（Cormorant Garamond SemiBold，字距 0.18em）＋全形直線「｜」＋墨白朱青（Noto Serif TC）
 */
export function ArtintoLogo({
  theme = "light",
  monoTone = "green",
  size = "md",
  iconOnly = false,
  showChinese = true,
  className = "",
}: ArtintoLogoProps) {
  const monoHex = monoTone === "ink" ? "#1E1E20" : "#0B3D36";

  const vermilionFill =
    theme === "dark" ? "#F7F5EF" : theme === "mono" ? monoHex : "#C63D2F";
  const celadonFill =
    theme === "dark" ? "#F7F5EF" : theme === "mono" ? monoHex : "#2A5C6A";

  const textColor =
    theme === "dark"
      ? "text-[#F7F5EF]"
      : theme === "mono"
      ? monoTone === "ink"
        ? "text-[#1E1E20]"
        : "text-[#0B3D36]"
      : "text-[#0B3D36]";

  const barColor =
    theme === "dark"
      ? "text-[#F7F5EF]/45"
      : theme === "mono"
      ? "text-[#5C6360]/60"
      : "text-[#DDDAD3]";

  const zhColor =
    theme === "dark"
      ? "text-[#F7F5EF]/90"
      : theme === "mono"
      ? monoTone === "ink"
        ? "text-[#1E1E20]"
        : "text-[#0B3D36]"
      : "text-[#1E1E20]";

  const styles = SIZE_STYLES[size];

  return (
    <span
      className={`inline-flex items-center ${styles.gap} min-w-0 shrink-0 ${className}`}
    >
      {/* 2D Flat Matte 開放式交織絲帶「A」字標誌（官方 SVG 路徑，緊緻裁切 viewBox） */}
      <svg
        viewBox="88 30 516 310"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={iconOnly ? "ARTINTO 墨白朱青品牌標誌" : undefined}
        aria-hidden={iconOnly ? undefined : true}
        className={`${styles.svg} shrink-0`}
      >
        <path d={SYMBOL_PATHS.celadonBase} fill={celadonFill} />
        <path d={SYMBOL_PATHS.vermilionArch} fill={vermilionFill} />
        <path d={SYMBOL_PATHS.celadonOverlap} fill={celadonFill} />
      </svg>

      {/* v1.1 標準字並列：ARTINTO｜墨白朱青 */}
      {!iconOnly && (
        <span className="inline-flex items-baseline whitespace-nowrap leading-none">
          <span
            className={`font-serif-gallery font-semibold uppercase tracking-[0.18em] ${styles.en} ${textColor}`}
          >
            ARTINTO
          </span>
          {showChinese && (
            <>
              <span
                aria-hidden="true"
                className={`mx-1 font-serif-gallery font-normal select-none ${styles.bar} ${barColor}`}
              >
                ｜
              </span>
              <span
                className={`font-serif-gallery font-medium tracking-[0.14em] ${styles.zh} ${zhColor}`}
              >
                墨白朱青
              </span>
            </>
          )}
        </span>
      )}
    </span>
  );
}
