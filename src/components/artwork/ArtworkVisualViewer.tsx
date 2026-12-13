"use client";

import React, { useMemo, useState } from "react";
import {
  formatDimensions,
  getEditionLabel,
  type ArtworkDetailDTO,
} from "@/types/artwork";

interface ArtworkVisualViewerProps {
  artwork: ArtworkDetailDTO;
}

type RoomSceneId = "teahouse" | "studio" | "bedroom";

interface RoomScene {
  id: RoomSceneId;
  label: string;
  subtitle: string;
  wallWidthCm: number;
  furnitureCaption: string;
}

const ROOM_SCENES: RoomScene[] = [
  {
    id: "teahouse",
    label: "東方極簡茶室 / 客廳",
    subtitle: "預設 220 cm 牆面比例尺 · 橡木矮櫃與青瓷茶器",
    wallWidthCm: 220,
    furnitureCaption: "220 cm 參考寬度（標準東方極簡茶室／三人沙發牆）",
  },
  {
    id: "studio",
    label: "現代設計事務所",
    subtitle: "280 cm 寬幅展牆 · 建築長桌與軌道投射燈",
    wallWidthCm: 280,
    furnitureCaption: "280 cm 參考寬度（現代商辦會議與接待主牆）",
  },
  {
    id: "bedroom",
    label: "靜謐臥室",
    subtitle: "240 cm 牆面比例尺 · 亞麻床頭與溫潤夜燈",
    wallWidthCm: 240,
    furnitureCaption: "240 cm 參考寬度（雙人床主牆寧靜氛圍）",
  },
];

const WALL_PAINTS = [
  { id: "xuan-white", label: "宣紙白", hex: "#FAF8F3", dark: false },
  { id: "diatom-gray", label: "珪藻土暖灰", hex: "#DDD6CC", dark: false },
  { id: "celadon", label: "青瓷灰綠", hex: "#CBD5CE", dark: false },
  { id: "indigo", label: "黛藍", hex: "#253447", dark: true },
];

export function ArtworkVisualViewer({ artwork }: ArtworkVisualViewerProps) {
  const [viewMode, setViewMode] = useState<"inspect" | "room">("inspect");

  // 建立圖片縮圖列表：主圖 + 細節圖 + COA 證書檢視卡
  const galleryItems = useMemo(() => {
    const urls: { id: string; label: string; url?: string; isCoa?: boolean }[] =
      [];
    if (artwork.primary_image_url) {
      urls.push({
        id: "primary",
        label: "作品主圖",
        url: artwork.primary_image_url,
      });
    }
    artwork.detail_image_urls.forEach((u, idx) => {
      urls.push({
        id: `detail-${idx}`,
        label: `筆觸細節 ${idx + 1}`,
        url: u,
      });
    });
    urls.push({
      id: "coa",
      label: "簽名與 COA 證書",
      isCoa: true,
    });
    return urls;
  }, [artwork.primary_image_url, artwork.detail_image_urls]);

  const [selectedThumbId, setSelectedThumbId] = useState(
    galleryItems[0]?.id ?? "primary"
  );
  const selectedItem =
    galleryItems.find((i) => i.id === selectedThumbId) ?? galleryItems[0];

  // 滑鼠懸停放大鏡狀態
  const [loupe, setLoupe] = useState<{
    active: boolean;
    xPct: number;
    yPct: number;
  }>({ active: false, xPct: 50, yPct: 50 });

  // 虛擬試掛場景與牆色狀態
  const [roomSceneId, setRoomSceneId] = useState<RoomSceneId>("teahouse");
  const [wallPaintId, setWallPaintId] = useState<string>("xuan-white");

  const activeScene =
    ROOM_SCENES.find((s) => s.id === roomSceneId) ?? ROOM_SCENES[0];
  const activePaint =
    WALL_PAINTS.find((p) => p.id === wallPaintId) ?? WALL_PAINTS[0];

  // 依作品真實 dimensions（寬×高公分）等比例計算牆面占比
  const realWidthCm = Math.max(20, artwork.dimensions.width_cm || 100);
  const realHeightCm = Math.max(20, artwork.dimensions.height_cm || 80);
  const rawWidthPct = (realWidthCm / activeScene.wallWidthCm) * 100;
  // 控制於合理可視區間同時保持真實比例
  const displayWidthPct = Math.min(72, Math.max(18, rawWidthPct));

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const yPct = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setLoupe({ active: true, xPct, yPct });
  };

  return (
    <div className="space-y-4">
      {/* 檢視模式切換列 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-[#DDDAD3] bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("inspect")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "inspect"
                ? "bg-[#0B3D36] text-[#F7F5EF]"
                : "text-[#5C6360] hover:text-[#1E1E20]"
            }`}
          >
            🔍 作品高清檢視
          </button>
          <button
            type="button"
            onClick={() => setViewMode("room")}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "room"
                ? "bg-[#C63D2F] text-white"
                : "text-[#5C6360] hover:text-[#1E1E20]"
            }`}
          >
            👁️ 虛擬試掛 (View in a Room)
          </button>
        </div>

        <span className="text-[11px] font-mono text-[#5C6360]">
          真實尺寸：{formatDimensions(artwork.dimensions)}
        </span>
      </div>

      {/* 模式 A：高清主圖與滑鼠懸停局部放大鏡 */}
      {viewMode === "inspect" && (
        <div className="space-y-3">
          {selectedItem?.isCoa ? (
            <div className="aspect-[4/3] w-full rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-10 flex flex-col justify-between shadow-xs relative overflow-hidden">
              <div className="absolute right-8 top-8 h-16 w-16 rounded border-2 border-[#C63D2F]/70 flex flex-col items-center justify-center text-[#C63D2F] font-serif-gallery rotate-[-6deg]">
                <span className="text-xs tracking-widest font-semibold">
                  真品
                </span>
                <span className="text-[10px] tracking-widest">存證</span>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#C63D2F] font-medium">
                  CERTIFICATE OF AUTHENTICITY · 墨白朱青 ARTINTO真品保證書
                </p>
                <h3 className="font-serif-gallery text-2xl font-semibold text-[#1E1E20]">
                  {artwork.title}
                </h3>
                <p className="text-xs text-[#5C6360]">
                  創作者：
                  {artwork.is_anonymous
                    ? "作者不詳 / 佚名 (Anonymous)"
                    : artwork.artist?.display_name ?? "原創藝術家"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-5 border-y border-[#DDDAD3] text-xs">
                <div>
                  <p className="text-[#5C6360] text-[11px]">永久作品編號</p>
                  <p className="font-mono font-semibold text-[#1E1E20] mt-0.5">
                    {artwork.artwork_id}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C6360] text-[11px]">COA 證書序號</p>
                  <p className="font-mono font-semibold text-[#C63D2F] mt-0.5">
                    {artwork.coa_serial_number ?? "建檔審核中"}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C6360] text-[11px]">版次規格</p>
                  <p className="text-[#1E1E20] mt-0.5">
                    {getEditionLabel(
                      artwork.edition_type,
                      artwork.edition_number
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C6360] text-[11px]">真實公分尺寸</p>
                  <p className="text-[#1E1E20] mt-0.5">
                    {formatDimensions(artwork.dimensions)}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[#5C6360] leading-relaxed">
                此電子存證檔案永久綁定於 {artwork.artwork_id}，歷次交易、企業租賃展出與二級轉售皆自動寫入平台流轉履歷，確保作品真實性與來源透明度。
              </p>
            </div>
          ) : (
            <div
              onMouseMove={handleMouseMove}
              onMouseEnter={() =>
                setLoupe((prev) => ({ ...prev, active: true }))
              }
              onMouseLeave={() =>
                setLoupe((prev) => ({ ...prev, active: false }))
              }
              className="relative aspect-[4/3] w-full rounded-2xl border border-[#DDDAD3] bg-[#E8E6E1] overflow-hidden cursor-crosshair select-none"
            >
              {selectedItem?.url ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedItem.url}
                    alt={artwork.title}
                    className="h-full w-full object-contain p-4 sm:p-6 transition-opacity"
                  />

                  {/* 滑鼠懸停 2.5x 筆觸放大鏡 */}
                  {loupe.active && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none hidden sm:block absolute h-44 w-44 rounded-full border-2 border-white shadow-[0_12px_36px_rgba(0,0,0,0.35)] ring-1 ring-[#0B3D36]/20"
                      style={{
                        left: `calc(${loupe.xPct}% - 88px)`,
                        top: `calc(${loupe.yPct}% - 88px)`,
                        backgroundImage: `url(${selectedItem.url})`,
                        backgroundRepeat: "no-repeat",
                        backgroundSize: "260%",
                        backgroundPosition: `${loupe.xPct}% ${loupe.yPct}%`,
                      }}
                    />
                  )}
                </>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-[#5C6360]">
                  尚無高畫質影像
                </div>
              )}

              <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#0B3D36]/75 backdrop-blur-sm px-3 py-1 text-[11px] text-[#F7F5EF]">
                移入滑鼠檢視 2.5× 筆觸與肌理放大鏡
              </div>
            </div>
          )}

          {/* 縮圖切換列 */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {galleryItems.map((item) => {
              const active = item.id === selectedItem?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedThumbId(item.id)}
                  className={`flex items-center gap-2 rounded-xl border p-1.5 pr-3 transition-all shrink-0 cursor-pointer ${
                    active
                      ? "border-[#0B3D36] bg-white shadow-xs"
                      : "border-[#DDDAD3] bg-white/60 hover:border-[#A8A29E]"
                  }`}
                >
                  {item.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.url}
                      alt={item.label}
                      className="h-11 w-11 rounded-lg object-cover bg-stone-100"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-lg bg-[#F7F5EF] border border-[#DDDAD3] flex items-center justify-center text-[10px] font-mono font-semibold text-[#C63D2F]">
                      COA
                    </div>
                  )}
                  <span className="text-xs font-medium text-[#1E1E20]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 模式 B：互動式「虛擬試掛 (View in a Room)」 */}
      {viewMode === "room" && (
        <div className="space-y-4">
          {/* 場景與牆色控制台 */}
          <div className="rounded-xl border border-[#DDDAD3] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#1E1E20]">
                空間場景切換
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ROOM_SCENES.map((scene) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setRoomSceneId(scene.id)}
                    className={`rounded-full px-3 py-1 text-xs border transition-colors cursor-pointer ${
                      roomSceneId === scene.id
                        ? "bg-[#0B3D36] text-white border-[#0B3D36]"
                        : "bg-[#F7F5EF] text-[#5C6360] border-[#DDDAD3] hover:border-[#0B3D36]"
                    }`}
                  >
                    {scene.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#1E1E20]">
                牆面漆色
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {WALL_PAINTS.map((paint) => (
                  <button
                    key={paint.id}
                    type="button"
                    onClick={() => setWallPaintId(paint.id)}
                    title={paint.label}
                    className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border px-2.5 py-1 text-[11px] transition-all cursor-pointer ${
                      wallPaintId === paint.id
                        ? "border-[#C63D2F] bg-[#C63D2F]/5 text-[#C63D2F] font-medium"
                        : "border-[#DDDAD3] bg-white text-[#5C6360]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: paint.hex }}
                    />
                    <span>{paint.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 等比例虛擬試掛畫布 */}
          <div
            className="relative rounded-2xl border border-[#DDDAD3] overflow-hidden shadow-inner transition-colors duration-300"
            style={{ backgroundColor: activePaint.hex }}
          >
            {/* 頂部柔和美術館投射光暈 */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: activePaint.dark
                  ? "radial-gradient(circle at 50% 25%, rgba(255,248,230,0.18), rgba(0,0,0,0.35) 75%)"
                  : "radial-gradient(circle at 50% 20%, rgba(255,255,255,0.55), rgba(28,25,23,0.06) 80%)",
              }}
            />

            {/* 牆面比例尺標記 */}
            <div
              className={`relative z-10 px-4 sm:px-5 pt-4 flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono ${
                activePaint.dark ? "text-stone-200" : "text-[#5C6360]"
              }`}
            >
              <span>{activeScene.label}</span>
              <span>
                作品實測 {realWidthCm} × {realHeightCm} cm / 牆寬{" "}
                {activeScene.wallWidthCm} cm
              </span>
            </div>

            {/* 牆面與等比例縮放作品 */}
            <div className="relative z-10 px-6 sm:px-12 pt-8 pb-6 flex flex-col items-center">
              <div
                className="relative transition-all duration-500"
                style={{
                  width: `${displayWidthPct}%`,
                }}
              >
                {/* 寬度標尺線 */}
                <div
                  className={`flex items-center justify-center gap-2 mb-2 text-[10px] font-mono ${
                    activePaint.dark ? "text-stone-300" : "text-[#5C6360]"
                  }`}
                >
                  <span className="h-px flex-1 bg-current opacity-40" />
                  <span>寬 {realWidthCm} cm</span>
                  <span className="h-px flex-1 bg-current opacity-40" />
                </div>

                {/* 畫作實體裝裱框與逼真陰影 */}
                <div
                  className="w-full bg-white p-1.5 sm:p-2 border-[3px] border-[#2C2520] shadow-[0_22px_38px_rgba(0,0,0,0.28),0_6px_12px_rgba(0,0,0,0.16)]"
                  style={{
                    aspectRatio: `${realWidthCm} / ${realHeightCm}`,
                  }}
                >
                  {artwork.primary_image_url && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={artwork.primary_image_url}
                      alt={artwork.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* 底部空間家具比例參照剪影（依三種場景切換） */}
            <div className="relative z-10 px-6 sm:px-14 pt-2 pb-0">
              {roomSceneId === "teahouse" && (
                <div className="mx-auto max-w-2xl">
                  {/* 茶室矮櫃與青瓷花器 */}
                  <div className="flex items-end justify-between px-8 mb-0.5">
                    <div className="flex items-end gap-1.5">
                      <div className="w-4 h-9 rounded-t-full bg-[#6B7F74] border border-black/10" />
                      <div className="w-6 h-5 rounded-t-md bg-[#C8BEB0] border border-black/10" />
                    </div>
                    <div className="w-16 h-2.5 rounded-t bg-[#3E352E]/85" />
                  </div>
                  <div className="h-14 w-full rounded-t-md bg-gradient-to-b from-[#9E7B56] to-[#7D5E3E] border-t-2 border-[#B8956E] shadow-md flex items-center justify-around px-6">
                    <div className="h-8 flex-1 mx-1 rounded-xs border border-black/15 bg-black/5" />
                    <div className="h-8 flex-1 mx-1 rounded-xs border border-black/15 bg-black/5" />
                    <div className="h-8 flex-1 mx-1 rounded-xs border border-black/15 bg-black/5" />
                  </div>
                  <div className="h-3 bg-[#E5DEC9]/80 border-t border-black/10" />
                </div>
              )}

              {roomSceneId === "studio" && (
                <div className="mx-auto max-w-3xl">
                  {/* 現代設計事務所長桌 */}
                  <div className="flex items-end justify-between px-12 mb-0.5">
                    <div className="w-14 h-8 rounded-t bg-[#2C2C2C] border border-white/10" />
                    <div className="w-5 h-10 rounded-t-full bg-[#44403C]" />
                  </div>
                  <div className="h-3 w-full bg-[#C7B299] border-t border-[#DFCDB6] shadow-sm" />
                  <div className="h-14 flex justify-between px-10 bg-black/5">
                    <div className="w-2.5 h-full bg-[#292524]" />
                    <div className="w-2.5 h-full bg-[#292524]" />
                  </div>
                </div>
              )}

              {roomSceneId === "bedroom" && (
                <div className="mx-auto max-w-2xl">
                  {/* 靜謐臥室亞麻床頭板與枕頭 */}
                  <div className="mx-6 h-14 rounded-t-xl bg-[#D6CFC5] border-t border-x border-black/10 shadow-sm flex items-end justify-center gap-4 px-8 pb-0">
                    <div className="w-28 h-7 rounded-t-lg bg-[#F5F2EB] border border-black/10" />
                    <div className="w-28 h-7 rounded-t-lg bg-[#F5F2EB] border border-black/10" />
                  </div>
                  <div className="h-5 w-full bg-[#EAE4DA] border-t border-black/10" />
                </div>
              )}
            </div>

            <div className="relative z-10 bg-white/90 border-t border-[#DDDAD3] px-5 py-2.5 flex items-center justify-between text-[11px] text-[#5C6360]">
              <span>{activeScene.furnitureCaption}</span>
              <span className="font-mono">
                占比 {Math.round(rawWidthPct)}% 牆寬
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
