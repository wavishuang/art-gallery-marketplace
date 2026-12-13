"use client";

import React from "react";
import { useStorefront } from "@/components/providers/StorefrontProvider";

interface AiFilterStatusBarProps {
  matchedCount: number;
  totalCatalogCount: number;
  onClear?: () => void;
}

export function AiFilterStatusBar({
  matchedCount,
  totalCatalogCount,
  onClear,
}: AiFilterStatusBarProps) {
  const { aiRecommendation, clearAiRecommendation, setIsAiDrawerOpen } =
    useStorefront();

  if (!aiRecommendation) return null;

  const handleClear = () => {
    clearAiRecommendation();
    onClear?.();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-[#C63D2F]/35 bg-white p-4 sm:p-5 shadow-[0_10px_28px_rgba(154,52,18,0.08)] border-l-4 border-l-[#C63D2F] transition-all duration-300"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C63D2F] px-2.5 py-0.5 text-[11px] font-medium text-[#F7F5EF]">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              AI 推薦篩選狀態
            </span>
            <span className="rounded-full border border-[#C63D2F]/25 bg-[#C63D2F]/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-[#C63D2F]">
              已高亮 {matchedCount} / {totalCatalogCount} 件館藏
            </span>
          </div>

          <p className="font-serif-gallery text-base sm:text-lg font-semibold text-[#1E1E20] break-words">
            條件：「{aiRecommendation.queryLabel}」
          </p>

          {aiRecommendation.curationNote && (
            <p className="text-xs text-[#5C6360] leading-relaxed line-clamp-2">
              {aiRecommendation.curationNote}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsAiDrawerOpen(true)}
            className="rounded-full border border-[#0B3D36] bg-white px-4 py-2 text-xs font-medium text-[#1E1E20] hover:bg-[#0B3D36] hover:text-[#F7F5EF] transition-colors cursor-pointer"
          >
            ✨ 繼續與 AI 調整條件
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-full bg-[#C63D2F] px-4 py-2 text-xs font-medium text-white hover:bg-[#A83226] transition-colors cursor-pointer"
          >
            清除篩選 / 顯示全部畫作
          </button>
        </div>
      </div>
    </div>
  );
}
