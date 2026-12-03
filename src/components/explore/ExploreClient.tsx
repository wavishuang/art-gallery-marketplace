"use client";

import React, { useMemo, useState } from "react";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { AiFilterStatusBar } from "@/components/ai/AiFilterStatusBar";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import {
  EASTERN_COLOR_SWATCHES,
  artworkMatchesColorFamily,
  getMediumCategory,
  getSizeTier,
  type ArtworkDTO,
} from "@/types/artwork";

export interface ExploreInitialFilters {
  q?: string;
  rentable?: boolean;
  source?: string;
  medium?: string;
  size?: string;
  status?: string;
  color?: string;
  watchlist?: boolean;
}

interface ExploreClientProps {
  artworks: ArtworkDTO[];
  initialFilters: ExploreInitialFilters;
}

const MEDIUM_OPTIONS = [
  "油畫",
  "水墨設色",
  "壓克力 / 複合",
  "限量版畫",
];

const SIZE_OPTIONS: { id: "S" | "M" | "L"; label: string; desc: string }[] = [
  { id: "S", label: "S 小品", desc: "< 75 cm" },
  { id: "M", label: "M 中幅", desc: "75–110 cm" },
  { id: "L", label: "L 大幅", desc: "> 110 cm" },
];

const ORIENTATION_OPTIONS: { id: string; label: string }[] = [
  { id: "LANDSCAPE", label: "橫幅 / 寬景" },
  { id: "PORTRAIT", label: "直幅" },
  { id: "SQUARE", label: "正方形" },
];

const PRICE_RANGES = [
  { id: "all", label: "不限售價" },
  { id: "under60k", label: "NT$ 60,000 以下" },
  { id: "60k-150k", label: "NT$ 60,000 – 150,000" },
  { id: "over150k", label: "NT$ 150,000 以上" },
];

const RENT_RANGES = [
  { id: "all", label: "不限月租" },
  { id: "under4k", label: "NT$ 4,000 / 月以下" },
  { id: "over4k", label: "NT$ 4,000 / 月以上" },
];

export function ExploreClient({
  artworks,
  initialFilters,
}: ExploreClientProps) {
  const {
    watchlistIds,
    getWatchCount,
    aiRecommendation,
    clearAiRecommendation,
    isAiDrawerOpen,
    setIsAiDrawerOpen,
  } = useStorefront();

  // 搜尋與排序
  const [searchQuery, setSearchQuery] = useState(initialFilters.q ?? "");
  const [sortBy, setSortBy] = useState<
    "curated" | "popular" | "price_asc" | "price_desc" | "rent_asc"
  >("curated");

  // 交易與典藏狀態
  const [onlyAvailable, setOnlyAvailable] = useState(
    initialFilters.status === "Available"
  );
  const [onlyRentable, setOnlyRentable] = useState(
    Boolean(initialFilters.rentable)
  );
  const [includeInCollection, setIncludeInCollection] = useState(
    initialFilters.status !== "Available"
  );
  const [onlyInCollection, setOnlyInCollection] = useState(
    initialFilters.status === "In_Collection"
  );
  const [onlyWatchlist, setOnlyWatchlist] = useState(
    Boolean(initialFilters.watchlist)
  );

  // 作品來源身分徽章
  const [selectedSources, setSelectedSources] = useState<string[]>(
    initialFilters.source ? [initialFilters.source] : []
  );
  const [onlyWithCoa, setOnlyWithCoa] = useState(false);

  // 視覺與規格篩選
  const [selectedColor, setSelectedColor] = useState<string | null>(
    initialFilters.color ?? null
  );
  const [selectedMediums, setSelectedMediums] = useState<string[]>(
    initialFilters.medium ? [initialFilters.medium] : []
  );
  const [selectedSizes, setSelectedSizes] = useState<string[]>(
    initialFilters.size ? [initialFilters.size] : []
  );
  const [selectedOrientations, setSelectedOrientations] = useState<string[]>(
    []
  );
  const [priceRange, setPriceRange] = useState("all");
  const [rentRange, setRentRange] = useState("all");

  const toggleItem = (
    list: string[],
    value: string,
    setter: (next: string[]) => void
  ) => {
    setter(
      list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
    );
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setOnlyAvailable(false);
    setOnlyRentable(false);
    setIncludeInCollection(true);
    setOnlyInCollection(false);
    setOnlyWatchlist(false);
    setSelectedSources([]);
    setOnlyWithCoa(false);
    setSelectedColor(null);
    setSelectedMediums([]);
    setSelectedSizes([]);
    setSelectedOrientations([]);
    setPriceRange("all");
    setRentRange("all");
    setSortBy("curated");
    clearAiRecommendation();
  };

  const aiRankById = useMemo(() => {
    const map = new Map<string, number>();
    if (aiRecommendation) {
      aiRecommendation.artworkIds.forEach((id, idx) => {
        map.set(id, idx + 1);
      });
    }
    return map;
  }, [aiRecommendation]);

  const filteredArtworks = useMemo(() => {
    // 當 AI 推薦篩選啟用時，優先與 AI 推薦清單即時連動（過濾並依 AI 推薦順序列出）
    if (aiRecommendation && aiRecommendation.artworkIds.length > 0) {
      const byId = new Map(artworks.map((aw) => [aw.artwork_id, aw]));
      const aiMatched: ArtworkDTO[] = [];
      for (const id of aiRecommendation.artworkIds) {
        const found = byId.get(id);
        if (found) aiMatched.push(found);
      }
      return aiMatched;
    }

    const q = searchQuery.trim().toLowerCase();

    const matched = artworks.filter((aw) => {
      // 搜尋關鍵字（作品名、藝術家、媒材、風格、標籤、ID）
      if (q) {
        const haystack = [
          aw.artwork_id,
          aw.title,
          aw.artist?.display_name ?? "佚名 anonymous",
          aw.medium,
          aw.support ?? "",
          ...aw.style_tags,
          ...aw.subject_tags,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      // 我的追蹤清單
      if (onlyWatchlist && !watchlistIds.includes(aw.artwork_id)) {
        return false;
      }

      // 交易與典藏狀態
      if (onlyInCollection) {
        if (aw.current_status !== "In_Collection") return false;
      } else {
        if (!includeInCollection && aw.current_status === "In_Collection") {
          return false;
        }
        if (onlyAvailable && aw.current_status !== "Available") {
          return false;
        }
      }

      if (onlyRentable && !aw.is_rentable) {
        return false;
      }

      // 作品來源身分徽章
      if (selectedSources.length > 0) {
        const lType = aw.activeListing?.listing_type ?? "Primary_Artist";
        if (!selectedSources.includes(lType)) return false;
      }

      if (onlyWithCoa && !aw.coa_serial_number) {
        return false;
      }

      // 東方主色調
      if (selectedColor && !artworkMatchesColorFamily(aw.dominant_colors, selectedColor)) {
        return false;
      }

      // 媒材
      if (selectedMediums.length > 0) {
        const cat = getMediumCategory(aw.medium);
        if (!selectedMediums.includes(cat)) return false;
      }

      // 尺寸區間
      if (selectedSizes.length > 0) {
        const tier = getSizeTier(aw.dimensions);
        if (!selectedSizes.includes(tier)) return false;
      }

      // 作品方向
      if (selectedOrientations.length > 0) {
        const normalizedOrientation =
          aw.orientation === "PANORAMIC" ? "LANDSCAPE" : aw.orientation;
        if (!selectedOrientations.includes(normalizedOrientation)) return false;
      }

      // 售價區間
      const price = aw.activeListing?.price ?? null;
      if (priceRange === "under60k" && (price == null || price > 60000)) {
        return false;
      }
      if (
        priceRange === "60k-150k" &&
        (price == null || price < 60000 || price > 150000)
      ) {
        return false;
      }
      if (priceRange === "over150k" && (price == null || price < 150000)) {
        return false;
      }

      // 月租金區間
      const rent = aw.monthly_rent_price;
      if (rentRange === "under4k" && (rent == null || rent > 4000)) {
        return false;
      }
      if (rentRange === "over4k" && (rent == null || rent < 4000)) {
        return false;
      }

      return true;
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      if (sortBy === "popular") {
        return (
          getWatchCount(b.artwork_id, b.watchlistCount) -
          getWatchCount(a.artwork_id, a.watchlistCount)
        );
      }
      if (sortBy === "price_asc") {
        return (a.activeListing?.price ?? 9e9) - (b.activeListing?.price ?? 9e9);
      }
      if (sortBy === "price_desc") {
        return (b.activeListing?.price ?? 0) - (a.activeListing?.price ?? 0);
      }
      if (sortBy === "rent_asc") {
        return (a.monthly_rent_price ?? 9e9) - (b.monthly_rent_price ?? 9e9);
      }
      return a.artwork_id.localeCompare(b.artwork_id);
    });

    return sorted;
  }, [
    artworks,
    aiRecommendation,
    searchQuery,
    onlyWatchlist,
    watchlistIds,
    onlyInCollection,
    includeInCollection,
    onlyAvailable,
    onlyRentable,
    selectedSources,
    onlyWithCoa,
    selectedColor,
    selectedMediums,
    selectedSizes,
    selectedOrientations,
    priceRange,
    rentRange,
    sortBy,
    getWatchCount,
  ]);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (onlyAvailable ? 1 : 0) +
    (onlyRentable ? 1 : 0) +
    (onlyInCollection ? 1 : 0) +
    (!includeInCollection ? 1 : 0) +
    (onlyWatchlist ? 1 : 0) +
    selectedSources.length +
    (onlyWithCoa ? 1 : 0) +
    (selectedColor ? 1 : 0) +
    selectedMediums.length +
    selectedSizes.length +
    selectedOrientations.length +
    (priceRange !== "all" ? 1 : 0) +
    (rentRange !== "all" ? 1 : 0);

  return (
    <div
      className={`transition-[padding] duration-300 ease-out ${
        isAiDrawerOpen ? "md:pr-[420px] lg:pr-[440px]" : ""
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        {/* AI 推薦篩選狀態列（即時連動） */}
        {aiRecommendation && (
          <div className="mb-6">
            <AiFilterStatusBar
              matchedCount={filteredArtworks.length}
              totalCatalogCount={artworks.length}
            />
          </div>
        )}

        {/* 頁首策展說明與排序列 */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E7E5E4]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
              MULTI-DIMENSIONAL DISCOVERY
            </p>
            <h1 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
              探索亞洲當代作品與典藏檔案
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] mt-1">
              共篩選出{" "}
              <strong className="font-semibold text-[#1C1917]">
                {filteredArtworks.length}
              </strong>{" "}
              件作品（全館建檔 {artworks.length} 件）
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAiDrawerOpen(true)}
              className="rounded-full border border-[#9A3412]/35 bg-[#9A3412]/[0.05] px-3.5 py-1.5 text-xs font-medium text-[#9A3412] hover:bg-[#9A3412] hover:text-white transition-colors cursor-pointer"
            >
              ✨ AI 線上協助 / 尋找畫作
            </button>
            {(activeFilterCount > 0 || aiRecommendation) && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-full border border-[#E7E5E4] bg-white px-3.5 py-1.5 text-xs text-[#9A3412] hover:border-[#9A3412] transition-colors cursor-pointer"
              >
                重設篩選 ({activeFilterCount + (aiRecommendation ? 1 : 0)})
              </button>
            )}
          <label className="flex items-center gap-2 text-xs text-[#57534E]">
            <span>排序：</span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as typeof sortBy)
              }
              className="rounded-full border border-[#E7E5E4] bg-white px-3.5 py-1.5 text-xs text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
            >
              <option value="curated">策展人推薦</option>
              <option value="popular">人氣追蹤最高</option>
              <option value="price_asc">售價由低至高</option>
              <option value="price_desc">售價由高至低</option>
              <option value="rent_asc">月租金由低至高</option>
            </select>
          </label>
        </div>
      </div>

      {/* Saatchi Art 雙欄探索架構 */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 左側結構化篩選面板 */}
        <aside className="lg:col-span-3 space-y-6 bg-white border border-[#E7E5E4] rounded-2xl p-5 lg:sticky lg:top-32">
          {/* 關鍵字快篩 */}
          <div className="space-y-2">
            <label
              htmlFor="explore-search"
              className="block text-xs font-semibold text-[#1C1917] tracking-wide"
            >
              關鍵字快篩
            </label>
            <input
              id="explore-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="作品名、藝術家、佚名、媒材..."
              className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:bg-white focus:outline-none"
            />
          </div>

          {/* 1. 交易與典藏狀態 */}
          <div className="pt-4 border-t border-[#E7E5E4] space-y-2.5">
            <h2 className="text-xs font-semibold text-[#1C1917] tracking-wide">
              交易與典藏狀態
            </h2>
            <label className="flex items-center gap-2.5 text-xs text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => {
                  setOnlyAvailable(e.target.checked);
                  if (e.target.checked) setOnlyInCollection(false);
                }}
                className="accent-[#9A3412] rounded"
              />
              <span>可購買 (Available)</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyRentable}
                onChange={(e) => setOnlyRentable(e.target.checked)}
                className="accent-[#9A3412] rounded"
              />
              <span>可租賃 (月租 / 年租換畫)</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={includeInCollection}
                onChange={(e) => {
                  setIncludeInCollection(e.target.checked);
                  if (!e.target.checked) setOnlyInCollection(false);
                }}
                className="accent-[#9A3412] rounded"
              />
              <span>包含私人收藏中 (In_Collection)</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWatchlist}
                onChange={(e) => setOnlyWatchlist(e.target.checked)}
                className="accent-[#9A3412] rounded"
              />
              <span>♡ 僅顯示我的追蹤清單 ({watchlistIds.length})</span>
            </label>
          </div>

          {/* 2. 作品來源身分徽章 */}
          <div className="pt-4 border-t border-[#E7E5E4] space-y-2.5">
            <h2 className="text-xs font-semibold text-[#1C1917] tracking-wide">
              作品來源身分徽章
            </h2>
            {[
              { id: "Primary_Artist", label: "藝術家直售 (Primary)" },
              { id: "Secondary_Dealer", label: "簽約畫廊 / 經銷 (Secondary)" },
              { id: "Platform_Relist", label: "藏家二次釋出 (Relist)" },
            ].map((src) => (
              <label
                key={src.id}
                className="flex items-center gap-2.5 text-xs text-[#44403C] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selectedSources.includes(src.id)}
                  onChange={() =>
                    toggleItem(selectedSources, src.id, setSelectedSources)
                  }
                  className="accent-[#9A3412] rounded"
                />
                <span>{src.label}</span>
              </label>
            ))}
            <label className="flex items-center gap-2.5 text-xs text-[#44403C] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={onlyWithCoa}
                onChange={(e) => setOnlyWithCoa(e.target.checked)}
                className="accent-[#9A3412] rounded"
              />
              <span>附真品保證書 (With COA)</span>
            </label>
          </div>

          {/* 3. 東方主色調色票選擇器 */}
          <div className="pt-4 border-t border-[#E7E5E4] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#1C1917] tracking-wide">
                東方主色調
              </h2>
              {selectedColor && (
                <button
                  type="button"
                  onClick={() => setSelectedColor(null)}
                  className="text-[11px] text-[#9A3412] hover:underline cursor-pointer"
                >
                  清除色票
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {EASTERN_COLOR_SWATCHES.map((swatch) => {
                const active = selectedColor === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() =>
                      setSelectedColor(active ? null : swatch.id)
                    }
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] transition-all cursor-pointer ${
                      active
                        ? "border-[#9A3412] bg-[#9A3412]/5 text-[#9A3412] font-medium"
                        : "border-[#E7E5E4] bg-[#FAF9F6] text-[#57534E] hover:border-[#1C1917]/40"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="truncate">{swatch.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. 媒材 */}
          <div className="pt-4 border-t border-[#E7E5E4] space-y-2.5">
            <h2 className="text-xs font-semibold text-[#1C1917] tracking-wide">
              媒材分類
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {MEDIUM_OPTIONS.map((m) => {
                const active = selectedMediums.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedMediums, m, setSelectedMediums)
                    }
                    className={`rounded-full px-3 py-1 text-[11px] border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1C1917] text-white border-[#1C1917]"
                        : "bg-[#FAF9F6] text-[#57534E] border-[#E7E5E4] hover:border-[#1C1917]"
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. 尺寸區間與方向 */}
          <div className="pt-4 border-t border-[#E7E5E4] space-y-3">
            <h2 className="text-xs font-semibold text-[#1C1917] tracking-wide">
              尺寸區間
            </h2>
            <div className="grid grid-cols-3 gap-1.5">
              {SIZE_OPTIONS.map((sz) => {
                const active = selectedSizes.includes(sz.id);
                return (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedSizes, sz.id, setSelectedSizes)
                    }
                    className={`rounded-lg border px-2 py-2 text-center transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1C1917] text-white border-[#1C1917]"
                        : "bg-[#FAF9F6] text-[#57534E] border-[#E7E5E4] hover:border-[#1C1917]"
                    }`}
                  >
                    <span className="block text-xs font-medium">{sz.label}</span>
                    <span
                      className={`block text-[10px] mt-0.5 ${
                        active ? "text-stone-300" : "text-[#78716C]"
                      }`}
                    >
                      {sz.desc}
                    </span>
                  </button>
                );
              })}
            </div>

            <h3 className="text-xs font-semibold text-[#1C1917] tracking-wide pt-1">
              作品方向
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {ORIENTATION_OPTIONS.map((ori) => {
                const active = selectedOrientations.includes(ori.id);
                return (
                  <button
                    key={ori.id}
                    type="button"
                    onClick={() =>
                      toggleItem(
                        selectedOrientations,
                        ori.id,
                        setSelectedOrientations
                      )
                    }
                    className={`rounded-full px-3 py-1 text-[11px] border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#1C1917] text-white border-[#1C1917]"
                        : "bg-[#FAF9F6] text-[#57534E] border-[#E7E5E4] hover:border-[#1C1917]"
                    }`}
                  >
                    {ori.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. 售價與月租金區間 */}
          <div className="pt-4 border-t border-[#E7E5E4] space-y-3">
            <div className="space-y-1.5">
              <label
                htmlFor="price-range"
                className="block text-xs font-semibold text-[#1C1917]"
              >
                買斷售價區間
              </label>
              <select
                id="price-range"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="rent-range"
                className="block text-xs font-semibold text-[#1C1917]"
              >
                月租金區間
              </label>
              <select
                id="rent-range"
                value={rentRange}
                onChange={(e) => setRentRange(e.target.value)}
                className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
              >
                {RENT_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        {/* 右側作品展示網格 */}
        <section className="lg:col-span-9">
          {filteredArtworks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E7E5E4] bg-white py-20 px-6 text-center space-y-3">
              <p className="font-serif-gallery text-lg text-[#1C1917]">
                查無符合條件的典藏作品
              </p>
              <p className="text-xs text-[#57534E]">
                建議放寬色系、尺寸或狀態篩選，即可探索更多原創與二級流通作品。
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-2 inline-flex rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white hover:bg-[#9A3412] transition-colors cursor-pointer"
              >
                顯示全部作品
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-6 transition-all duration-300 ${
                isAiDrawerOpen ? "xl:grid-cols-2" : "xl:grid-cols-3"
              }`}
            >
              {filteredArtworks.map((artwork) => {
                const rank = aiRankById.get(artwork.artwork_id);
                return (
                  <ArtworkCard
                    key={artwork.artwork_id}
                    artwork={artwork}
                    highlighted={Boolean(rank)}
                    highlightRank={rank}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>
      </div>
    </div>
  );
}
