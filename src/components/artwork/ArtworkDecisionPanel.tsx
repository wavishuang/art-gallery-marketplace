"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  formatDateZh,
  formatDimensions,
  formatNTD,
  getEditionLabel,
  getListingSourceLabel,
  getOrientationLabel,
  type ArtworkDetailDTO,
} from "@/types/artwork";
import { useStorefront } from "@/components/providers/StorefrontProvider";

interface ArtworkDecisionPanelProps {
  artwork: ArtworkDetailDTO;
}

const SHIPPING_OPTIONS = [
  { id: "art-van", label: "台灣本島專業藝術專車（防撞木箱＋全險）", fee: 1500 },
  { id: "white-glove", label: "雙北白手套專人到府掛畫定位", fee: 2800 },
  { id: "asia-air", label: "亞洲國際防撞木箱空運（日/港/星）", fee: 8500 },
  { id: "gallery-pickup", label: "台北預約現場鑑賞自取", fee: 0 },
];

export function ArtworkDecisionPanel({ artwork }: ArtworkDecisionPanelProps) {
  const {
    watchlistIds,
    interestIds,
    toggleWatchlist,
    submitInterest,
    addToCart,
    getWatchCount,
  } = useStorefront();

  const listing = artwork.activeListing;
  const price = listing?.price ?? 0;
  const sourceBadge = getListingSourceLabel(
    listing?.listing_type,
    listing?.seller_badge
  );

  const isWatching = watchlistIds.includes(artwork.artwork_id);
  const hasSentInterest = interestIds.includes(artwork.artwork_id);
  const watchCount = getWatchCount(artwork.artwork_id, artwork.watchlistCount);

  const [shippingId, setShippingId] = useState(SHIPPING_OPTIONS[0].id);
  const [showRentCalc, setShowRentCalc] = useState(false);
  const [rentMonths, setRentMonths] = useState(3);
  const [busyWatch, setBusyWatch] = useState(false);

  // 匿名購買意願／48H 優先買斷彈窗狀態
  const [modalMode, setModalMode] = useState<
    null | "interest" | "rofr"
  >(null);
  const [modalMessage, setModalMessage] = useState("");
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const selectedShipping =
    SHIPPING_OPTIONS.find((s) => s.id === shippingId) ?? SHIPPING_OPTIONS[0];

  const artistName = artwork.is_anonymous
    ? "作者不詳 / 佚名 (Anonymous)"
    : artwork.artist?.display_name ?? "原創藝術家";

  const handleToggleWatch = async () => {
    if (busyWatch) return;
    setBusyWatch(true);
    const res = await toggleWatchlist(artwork.artwork_id);
    setBusyWatch(false);
    if (res) {
      setFeedbackToast(
        res.watching
          ? "已加入追蹤清單，價格異動、歸還或再次展售時將第一時間通知您。"
          : "已取消追蹤此作品。"
      );
    }
  };

  const handleBuyNow = () => {
    addToCart({
      artwork_id: artwork.artwork_id,
      title: artwork.title,
      artistName,
      price,
      imageUrl: artwork.primary_image_url,
      mode: "buy",
      shippingLabel: selectedShipping.label,
      shippingFee: selectedShipping.fee,
    });
  };

  const handleRentApply = () => {
    addToCart({
      artwork_id: artwork.artwork_id,
      title: artwork.title,
      artistName,
      price,
      monthlyRent: artwork.monthly_rent_price,
      imageUrl: artwork.primary_image_url,
      mode: "rent",
      shippingLabel: "專業藝術物流送畫到府",
      shippingFee: 0,
    });
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalMode || modalSubmitting) return;
    setModalSubmitting(true);
    const ok = await submitInterest(
      artwork.artwork_id,
      modalMessage,
      modalMode === "rofr" ? "rofr_request" : "express_interest"
    );
    setModalSubmitting(false);
    if (ok) {
      setFeedbackToast(
        modalMode === "rofr"
          ? "已送出優先買斷申請！系統已排程通知現任租戶 48 小時優先買斷權，逾期將優先保留給您。"
          : "已匿名轉達您的購買意願給現任藏家，若對方開放再次展售將立即通知您。"
      );
      setModalMode(null);
      setModalMessage("");
    }
  };

  // 以租代買 100% 折抵試算
  const monthlyRent = artwork.monthly_rent_price ?? 0;
  const cumulativeRent = monthlyRent * rentMonths;
  const remainingAfterCredit = Math.max(0, price - cumulativeRent);

  return (
    <>
      <div className="lg:sticky lg:top-32 space-y-5">
        <div className="rounded-2xl border border-[#E7E5E4] bg-white p-6 sm:p-7 shadow-[0_8px_30px_rgba(28,25,23,0.04)] space-y-6">
          {/* 頂部：賣家身分徽章與實名驗證 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#1C1917] px-3 py-1 text-[11px] font-medium text-[#FAF9F6]">
              {sourceBadge.label}
            </span>
            {listing?.seller_kyc_verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
                ✓ 實名 KYC 認證賣家
              </span>
            )}
            {artwork.royalty_rate_bps > 0 &&
              listing?.listing_type === "Platform_Relist" && (
                <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] text-amber-900">
                  含 {(artwork.royalty_rate_bps / 100).toFixed(0)}% 原創追續權版稅
                </span>
              )}
          </div>

          {/* 作品標題與創作者 */}
          <div className="space-y-2 pb-5 border-b border-[#E7E5E4]">
            <h1 className="font-serif-gallery text-2xl sm:text-[26px] font-semibold text-[#1C1917] leading-snug">
              {artwork.title}
            </h1>

            {artwork.is_anonymous ? (
              <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E5E4] p-3 text-xs space-y-1">
                <p className="font-medium text-[#1C1917]">
                  創作者：作者不詳 / 佚名 (Anonymous)
                  {artwork.creation_year
                    ? ` · 約 ${artwork.creation_year} 年`
                    : ""}
                </p>
                <p className="text-[11px] text-[#57534E] leading-relaxed">
                  此為經平台審核之老畫廊／藏家二級藏品，建議同步檢視左側「品況報告」與「來源流轉說明」。
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link
                  href={`/explore?q=${encodeURIComponent(
                    (artwork.artist?.display_name ?? "").split(" ")[0]
                  )}`}
                  className="font-medium text-[#9A3412] hover:underline underline-offset-4"
                >
                  {artistName}
                </Link>
                {artwork.creation_year && (
                  <span className="text-[#78716C]">
                    · {artwork.creation_year}
                  </span>
                )}
                {artwork.artist?.location && (
                  <span className="text-xs text-[#78716C]">
                    ({artwork.artist.location})
                  </span>
                )}
              </div>
            )}
          </div>

          {/* =================================================== */}
          {/* 依 current_status 動態切換核心商業決策 CTA 區塊 */}
          {/* =================================================== */}

          {/* 狀態一：Available（販售中 / 可租可買） */}
          {artwork.current_status === "Available" && (
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#57534E]">買斷典藏價</p>
                  <p className="font-serif-gallery text-3xl font-semibold text-[#1C1917] mt-0.5">
                    {formatNTD(price)}
                  </p>
                </div>
                <span className="rounded-md bg-[#FAF9F6] border border-[#E7E5E4] px-2.5 py-1 text-[11px] text-[#57534E]">
                  14 天鑑賞期託管
                </span>
              </div>

              {/* 運費試算選單 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="shipping-select"
                  className="block text-xs font-medium text-[#57534E]"
                >
                  防撞木箱物流與運費試算
                </label>
                <select
                  id="shipping-select"
                  value={shippingId}
                  onChange={(e) => setShippingId(e.target.value)}
                  className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-xs text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
                >
                  {SHIPPING_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}（
                      {opt.fee === 0 ? "免運" : `+ ${formatNTD(opt.fee)}`}）
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#78716C] flex justify-between">
                  <span>含 100% 藝術品全額運輸險</span>
                  <span>
                    預估結帳總額：{formatNTD(price + selectedShipping.fee)}
                  </span>
                </p>
              </div>

              {/* 主要購買按鈕（直接前往銀行匯款結帳＋加入購物袋） */}
              <div className="space-y-2.5">
                <Link
                  href={`/checkout?artworkId=${encodeURIComponent(artwork.artwork_id)}`}
                  className="block w-full text-center rounded-full bg-[#9A3412] py-3.5 px-6 text-sm font-medium text-white hover:bg-[#7C2D12] transition-colors shadow-xs"
                >
                  🏦 立即銀行匯款結帳（鎖定保留 24H）
                </Link>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full rounded-full border border-[#1C1917] bg-white py-2.5 px-6 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF9F6] transition-colors cursor-pointer"
                >
                  加入典藏購物袋（14 天鑑賞期託管）
                </button>
              </div>

              {/* 若支援租賃：同步顯示彈性月租與以租代買折抵試算 */}
              {artwork.is_rentable && artwork.monthly_rent_price && (
                <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-medium text-[#9A3412]">
                        藝術租賃 · 支援年度換畫訂閱
                      </p>
                      <p className="text-base font-semibold text-[#1C1917] mt-0.5">
                        {formatNTD(artwork.monthly_rent_price)}{" "}
                        <span className="text-xs font-normal text-[#57534E]">
                          / 月
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowRentCalc((v) => !v)}
                      className="rounded-full border border-[#1C1917] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors cursor-pointer"
                    >
                      {showRentCalc ? "收合折抵試算" : "以租代買 100% 折抵試算"}
                    </button>
                  </div>

                  {showRentCalc && (
                    <div className="pt-3 border-t border-[#E7E5E4] space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#57534E]">
                          預估試掛租期：
                          <strong className="text-[#1C1917]">
                            {rentMonths} 個月
                          </strong>
                        </span>
                        <span className="text-[#9A3412] font-medium">
                          累積折抵 100%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        value={rentMonths}
                        onChange={(e) => setRentMonths(Number(e.target.value))}
                        className="w-full accent-[#9A3412]"
                      />
                      <div className="flex justify-between text-[11px] text-[#57534E]">
                        <span>累積已付租金：{formatNTD(cumulativeRent)}</span>
                        <span className="font-semibold text-[#1C1917]">
                          買斷僅需補付：{formatNTD(remainingAfterCredit)}
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleRentApply}
                    className="w-full rounded-full border border-[#1C1917] bg-white py-2.5 px-5 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors cursor-pointer"
                  >
                    申請彈性月租 / 以租代買 100% 折抵
                  </button>
                </div>
              )}

              {/* 追蹤價格與動態 */}
              <button
                type="button"
                onClick={handleToggleWatch}
                disabled={busyWatch}
                className={`w-full rounded-full border py-2.5 px-5 text-xs font-medium transition-colors cursor-pointer ${
                  isWatching
                    ? "border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]"
                    : "border-[#E7E5E4] bg-white text-[#1C1917] hover:border-[#1C1917]"
                }`}
              >
                {isWatching ? "♥ 已追蹤價格與動態" : "♡ 追蹤價格與動態"}（
                {watchCount} 人追蹤）
              </button>
            </div>
          )}

          {/* 狀態 1.5：Reserved（保留中 — 待買家匯款與管理員人工核帳，避免重複下單） */}
          {artwork.current_status === "Reserved" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50/90 border border-amber-300 p-4 space-y-2">
                <p className="text-xs font-semibold text-amber-950">
                  🔒 作品目前保留中（Reserved · 待匯款核帳）
                </p>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  已有藏家完成銀行匯款託管下單，系統已鎖定此原創孤品避免重複購買。若原買家於 24 小時內未完成匯款或核帳未通過，系統將自動釋出恢復為可購買狀態。
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleWatch}
                disabled={busyWatch}
                className={`w-full rounded-full border py-3 px-5 text-xs font-medium transition-colors cursor-pointer ${
                  isWatching
                    ? "border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]"
                    : "border-[#1C1917] bg-[#1C1917] text-[#FAF9F6] hover:bg-[#9A3412] hover:border-[#9A3412]"
                }`}
              >
                {isWatching
                  ? `♥ 已加入釋出候補追蹤（${watchCount} 人追蹤）`
                  : `🔔 逾時釋出時立即通知我（${watchCount} 人追蹤）`}
              </button>
              <Link
                href="/dashboard?tab=orders"
                className="block text-center text-xs text-[#9A3412] hover:underline underline-offset-4"
              >
                若您是保留買家，請前往「我的訂單」回報匯款帳號後五碼 →
              </Link>
            </div>
          )}

          {/* 狀態 1.8：Sold（已售出 — 核帳通過進入 14 天託管與待出貨流程） */}
          {artwork.current_status === "Sold" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#9A3412]/[0.06] border border-[#9A3412]/30 p-4 space-y-2">
                <p className="text-xs font-semibold text-[#9A3412]">
                  ✓ 已售出（Sold · 核帳完成進入 14 天託管出貨）
                </p>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  本作品已完成銀行匯款人工核帳與收款確認，目前正進行防撞木箱包裝與專車出貨。墨境畫廊將永久保留本作品數位檔案與流轉履歷。
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleWatch}
                disabled={busyWatch}
                className={`w-full rounded-full border py-3 px-5 text-xs font-medium transition-colors cursor-pointer ${
                  isWatching
                    ? "border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]"
                    : "border-[#1C1917] bg-white text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF9F6]"
                }`}
              >
                {isWatching
                  ? `♥ 已追蹤永久檔案（${watchCount} 人追蹤）`
                  : `🔔 追蹤作品：未來二級轉售時通知我（${watchCount} 人追蹤）`}
              </button>
            </div>
          )}

          {/* 狀態二：Rented_Out（出租中 — ROFR_48H / LOCKED / INSTANT_SWAP） */}
          {artwork.current_status === "Rented_Out" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-950">
                    目前於合作空間出租展示中 (Rented_Out)
                  </span>
                  <span className="rounded bg-white/80 border border-amber-200 px-2 py-0.5 font-mono text-[10px] text-amber-900">
                    {artwork.rented_buyout_policy}
                  </span>
                </div>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  📅 預計歸還日：
                  <strong>
                    {formatDateZh(artwork.activeRental?.expected_return_date)}
                  </strong>
                  {artwork.activeRental?.plan_type === "Annual_Swap"
                    ? "（年度換畫訂閱方案）"
                    : "（單件彈性月租方案）"}
                </p>
              </div>

              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-[11px] text-[#57534E]">買斷定價</p>
                  <p className="font-serif-gallery text-2xl font-semibold text-[#1C1917]">
                    {formatNTD(price)}
                  </p>
                </div>
                {artwork.monthly_rent_price && (
                  <p className="text-xs text-[#57534E]">
                    月租 {formatNTD(artwork.monthly_rent_price)} / 月
                  </p>
                )}
              </div>

              {artwork.rented_buyout_policy === "ROFR_48H" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-xs text-[#57534E] leading-relaxed">
                    本件適用 <strong className="text-[#1C1917]">48 小時優先買斷權 (ROFR_48H)</strong>：您提出買斷申請後，系統將即刻通知現任租戶享有 48 小時優先以累積租金折抵買斷權；若逾期未行使，平台將立即收回作品並交付予您。
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalMode("rofr")}
                    className="w-full rounded-full bg-[#9A3412] py-3.5 px-5 text-sm font-medium text-white hover:bg-[#7C2D12] transition-colors cursor-pointer"
                  >
                    ⚡ 申請優先買斷（觸發現任租戶 48H 優先買斷通知）
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleWatch}
                    disabled={busyWatch}
                    className="w-full rounded-full border border-[#E7E5E4] bg-white py-2.5 px-5 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors cursor-pointer"
                  >
                    {isWatching ? "🔔 已加入歸還／釋出排隊通知" : "🔔 歸還釋出時通知我"}（
                    {watchCount} 人排隊）
                  </button>
                </div>
              )}

              {artwork.rented_buyout_policy === "LOCKED" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-xs text-[#57534E] leading-relaxed">
                    本件於租期內完全鎖定保護（LOCKED）。預計於{" "}
                    <strong className="text-[#1C1917]">
                      {formatDateZh(artwork.activeRental?.expected_return_date)}
                    </strong>{" "}
                    歸還畫廊，加入排隊即可第一時間收到釋出通知。
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleWatch}
                    disabled={busyWatch}
                    className={`w-full rounded-full py-3.5 px-5 text-sm font-medium transition-colors cursor-pointer ${
                      isWatching
                        ? "bg-[#1C1917] text-white"
                        : "bg-[#9A3412] text-white hover:bg-[#7C2D12]"
                    }`}
                  >
                    {isWatching ? "🔔 已加入歸還排隊通知" : "🔔 歸還釋出時通知我"}（
                    {watchCount} 人排隊）
                  </button>
                </div>
              )}

              {artwork.rented_buyout_policy === "INSTANT_SWAP" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3.5 text-xs text-[#57534E] leading-relaxed">
                    本件適用 <strong className="text-[#1C1917]">即時換畫售出策略 (INSTANT_SWAP)</strong>：您可直接買斷收藏，平台將免費為原租戶更換同級藝術原作。
                  </div>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="w-full rounded-full bg-[#9A3412] py-3.5 px-5 text-sm font-medium text-white hover:bg-[#7C2D12] transition-colors cursor-pointer"
                  >
                    ⚡ 立即購買（平台為原租戶免費換畫）
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleWatch}
                    disabled={busyWatch}
                    className="w-full rounded-full border border-[#E7E5E4] bg-white py-2.5 px-5 text-xs font-medium text-[#1C1917] hover:border-[#1C1917] transition-colors cursor-pointer"
                  >
                    ♡ 追蹤作品動態（{watchCount} 人追蹤）
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 狀態三：In_Collection（私人收藏中永久保留頁） */}
          {artwork.current_status === "In_Collection" && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#1C1917] text-[#FAF9F6] p-4 space-y-1.5">
                <p className="text-xs font-semibold tracking-wide flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  此作品目前由私人藏家收藏中（永久保留頁）
                </p>
                <p className="text-[11px] text-stone-300 leading-relaxed">
                  現任藏家：{artwork.current_owner_label ?? "認證私人藏家"}。作品專屬頁面與流轉履歷永久保留，當藏家透過「一鍵再次展售」釋出時將自動通知所有追蹤者。
                </p>
              </div>

              <button
                type="button"
                onClick={handleToggleWatch}
                disabled={busyWatch}
                className={`w-full rounded-full py-3.5 px-5 text-sm font-medium transition-colors cursor-pointer ${
                  isWatching
                    ? "bg-[#1C1917] text-white"
                    : "bg-[#9A3412] text-white hover:bg-[#7C2D12]"
                }`}
              >
                {isWatching ? "🔔 已開啟再次展售通知" : "🔔 再次展售時通知我"}（
                {watchCount} 人追蹤）
              </button>

              <button
                type="button"
                onClick={() => setModalMode("interest")}
                className="w-full rounded-full border border-[#1C1917] bg-white py-3 px-5 text-xs font-medium text-[#1C1917] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
              >
                {hasSentInterest
                  ? "💌 已送出匿名購買意願（再次更新留言）"
                  : "💌 向現任藏家匿名表達購買意願"}
              </button>

              {artwork.interestCount > 0 && (
                <p className="text-center text-[11px] text-[#57534E]">
                  目前已有 {artwork.interestCount} 位藏家對此典藏表達匿名購買意願
                </p>
              )}
            </div>
          )}

          {/* 其他狀態（Under_Review 等） */}
          {artwork.current_status !== "Available" &&
            artwork.current_status !== "Reserved" &&
            artwork.current_status !== "Sold" &&
            artwork.current_status !== "Rented_Out" &&
            artwork.current_status !== "In_Collection" && (
              <div className="space-y-3">
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950">
                  此作品目前為「{artwork.current_status}」狀態（待 Admin 核驗實拍照與 COA 編號後開放交易）。
                </div>
                <button
                  type="button"
                  onClick={handleToggleWatch}
                  disabled={busyWatch}
                  className="w-full rounded-full bg-[#1C1917] py-3 px-5 text-xs font-medium text-white hover:bg-[#9A3412] transition-colors cursor-pointer"
                >
                  🔔 上架開放時通知我（{watchCount} 人追蹤）
                </button>
              </div>
            )}

          {/* 操作回饋提示條 */}
          {feedbackToast && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900 leading-relaxed">
              {feedbackToast}
            </div>
          )}

          {/* 完整作品規格網格 */}
          <div className="pt-5 border-t border-[#E7E5E4] space-y-3">
            <h2 className="text-xs font-semibold text-[#1C1917] tracking-wider uppercase">
              作品規格與真品存證
            </h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
              <div>
                <dt className="text-[11px] text-[#78716C]">媒材</dt>
                <dd className="text-[#1C1917] font-medium mt-0.5">
                  {artwork.medium}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#78716C]">基底材</dt>
                <dd className="text-[#1C1917] font-medium mt-0.5">
                  {artwork.support ?? "詳見品況報告"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#78716C]">真實公分尺寸</dt>
                <dd className="text-[#1C1917] font-medium mt-0.5">
                  {formatDimensions(artwork.dimensions)}（
                  {getOrientationLabel(artwork.orientation)}）
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#78716C]">裝裱狀態</dt>
                <dd className="text-[#1C1917] font-medium mt-0.5">
                  {artwork.framing ?? "依原作狀態"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#78716C]">永久作品編號</dt>
                <dd className="font-mono text-[#1C1917] font-medium mt-0.5">
                  {artwork.artwork_id}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] text-[#78716C]">COA 證書編號</dt>
                <dd className="font-mono text-[#9A3412] font-medium mt-0.5">
                  {artwork.coa_serial_number ?? "無"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[11px] text-[#78716C]">版次與追續權</dt>
                <dd className="text-[#1C1917] mt-0.5">
                  {getEditionLabel(artwork.edition_type, artwork.edition_number)}
                  {artwork.royalty_rate_bps > 0
                    ? ` · 二級轉售回饋原創 ${(artwork.royalty_rate_bps / 100).toFixed(1)}% 版稅`
                    : " · 佚名古董／老作品無原創追續權"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* 匿名購買意願 / 48H 優先買斷申請彈窗 */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E7E5E4] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A3412] font-medium">
                  {modalMode === "rofr"
                    ? "ROFR 48-HOUR PRIORITY BUYOUT"
                    : "ANONYMOUS COLLECTOR INQUIRY"}
                </p>
                <h3 className="font-serif-gallery text-lg font-semibold text-[#1C1917] mt-1">
                  {modalMode === "rofr"
                    ? "申請 48 小時優先買斷程序"
                    : "向現任藏家匿名表達購買意願"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-sm text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#57534E] leading-relaxed">
              {modalMode === "rofr"
                ? `您即將針對《${artwork.title}》（${formatNTD(price)}）提交優先買斷申請。系統會立即向現任租戶寄發 48 小時優先買斷通知；若租戶放棄買斷，將第一時間保留並安排收回交付給您。`
                : `平台將完全保護雙方隱私，以匿名方式將您的收藏意願轉達給《${artwork.title}》的現任持有人，並同步為您開啟「再次展售即時通知」。`}
            </p>

            <form onSubmit={handleModalSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="interest-message"
                  className="block text-xs font-medium text-[#1C1917]"
                >
                  {modalMode === "rofr"
                    ? "給畫廊顧問的備註（選填）"
                    : "期望價位區間或給現任藏家的匿名訊息（選填）"}
                </label>
                <textarea
                  id="interest-message"
                  rows={3}
                  value={modalMessage}
                  onChange={(e) => setModalMessage(e.target.value)}
                  placeholder={
                    modalMode === "rofr"
                      ? "例如：期待安排雙北白手套配送與掛畫服務..."
                      : "例如：非常欣賞此件作品，若未來有意釋出歡迎通知，預算可彈性洽談。"
                  }
                  className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3 text-xs text-[#1C1917] focus:border-[#1C1917] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-full border border-[#E7E5E4] px-4 py-2 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="rounded-full bg-[#9A3412] px-5 py-2 text-xs font-medium text-white hover:bg-[#7C2D12] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {modalSubmitting
                    ? "送出中..."
                    : modalMode === "rofr"
                    ? "確認觸發 48H 買斷通知"
                    : "匿名送出購買意願"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
