"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import { ArtintoLogo } from "@/components/brand/ArtintoLogo";
import {
  BANK_REMITTANCE_INFO,
  CHECKOUT_SHIPPING_OPTIONS,
  type OrderDTO,
} from "@/lib/bank-info";
import { getAppEnvConfig } from "@/lib/app-env";
import {
  formatDimensions,
  formatNTD,
  type ArtworkDTO,
} from "@/types/artwork";

interface CheckoutClientProps {
  artworks: ArtworkDTO[];
  initialArtworkId?: string;
}

export function CheckoutClient({
  artworks,
  initialArtworkId,
}: CheckoutClientProps) {
  const router = useRouter();
  const { cartItems, removeFromCart } = useStorefront();

  const availableArtworks = useMemo(
    () =>
      artworks.filter(
        (aw) =>
          aw.current_status === "Available" &&
          (aw.activeListing?.price ?? 0) > 0
      ),
    [artworks]
  );

  // 預設鎖定順序：URL ?artworkId -> 購物車第一筆可買作品 -> 第一筆 Available 館藏
  const defaultArtworkId = useMemo(() => {
    if (
      initialArtworkId &&
      availableArtworks.some((a) => a.artwork_id === initialArtworkId)
    ) {
      return initialArtworkId;
    }
    const cartBuyItem = cartItems.find((item) =>
      availableArtworks.some((a) => a.artwork_id === item.artwork_id)
    );
    if (cartBuyItem) return cartBuyItem.artwork_id;
    return availableArtworks[0]?.artwork_id ?? "";
  }, [initialArtworkId, availableArtworks, cartItems]);

  const [selectedArtworkId, setSelectedArtworkId] =
    useState<string>(defaultArtworkId);
  const [shippingOptionId, setShippingOptionId] = useState<string>(
    CHECKOUT_SHIPPING_OPTIONS[0].id
  );
  const [paymentMethod, setPaymentMethod] = useState<"bank_transfer">(
    "bank_transfer"
  );

  // 收件與買家聯絡表單
  const [buyerName, setBuyerName] = useState("林艾莉絲 (Alice Lin)");
  const [buyerEmail, setBuyerEmail] = useState("alice.collector@example.com");
  const [buyerPhone, setBuyerPhone] = useState("0912-345-678");
  const [shippingAddress, setShippingAddress] = useState(
    "台北市信義區松仁路 88 號 12 樓"
  );
  const [agreedPolicies, setAgreedPolicies] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedArtwork = useMemo(
    () =>
      availableArtworks.find((a) => a.artwork_id === selectedArtworkId) ??
      availableArtworks[0] ??
      null,
    [availableArtworks, selectedArtworkId]
  );

  const selectedShipping =
    CHECKOUT_SHIPPING_OPTIONS.find((s) => s.id === shippingOptionId) ??
    CHECKOUT_SHIPPING_OPTIONS[0];

  const artworkPrice = selectedArtwork?.activeListing?.price ?? 0;
  const totalAmount = artworkPrice + selectedShipping.fee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedArtwork) {
      setErrorMsg("目前沒有可下單的畫作，請先返回畫廊挑選。");
      return;
    }
    if (!agreedPolicies) {
      setErrorMsg("下單前請先勾選同意《使用者服務條款》與《退換貨與理賠政策》。");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artworkId: selectedArtwork.artwork_id,
          buyerUserId: "buyer-alice-01",
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          buyerPhone: buyerPhone.trim(),
          shippingAddress: shippingAddress.trim(),
          shippingOptionId: selectedShipping.id,
          paymentMethod,
        }),
      });

      const data = (await res.json()) as {
        order?: OrderDTO;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setErrorMsg(data.error ?? "建立訂單失敗，請稍後再試。");
        setSubmitting(false);
        return;
      }

      // 結帳成功：清除購物車中對應作品並前往訂單完成與匯款回報頁
      removeFromCart(selectedArtwork.artwork_id);
      router.push(`/checkout/complete/${encodeURIComponent(data.order.order_id)}`);
    } catch {
      setErrorMsg("網路連線異常，請稍後再試。");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 頁首麵包屑與標題 */}
      <div className="border-b border-[#DDDAD3] pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-2 text-xs text-[#5C6360]">
            <Link href="/" className="hover:text-[#1E1E20]">
              首頁
            </Link>
            <span>/</span>
            <Link href="/explore" className="hover:text-[#1E1E20]">
              探索畫廊
            </Link>
            <span>/</span>
            <span className="text-[#1E1E20] font-medium">託管結帳</span>
          </nav>
          <ArtintoLogo theme="light" size="xs" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-semibold">
          ESCROW CHECKOUT · BANK TRANSFER RECONCILIATION
        </p>
        <h1 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#0B3D36]">
          典藏作品結帳與 7 天鑑賞期履約託管（Escrow）
        </h1>
        <p className="text-xs sm:text-sm text-[#5C6360]">
          送出訂單後系統將即時鎖定該件原創孤品為「保留中（Reserved）」24 小時，確保不會被重複下單。
        </p>
      </div>

      {availableArtworks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-white p-12 text-center space-y-4">
          <p className="font-serif-gallery text-lg text-[#1E1E20]">
            目前所有館藏作品皆處於保留中、出租中或私人收藏狀態
          </p>
          <p className="text-xs text-[#5C6360]">
            您可以前往探索頁面加入追蹤清單，或於「我的訂單」查看已保留之訂單。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/explore"
              className="rounded-full bg-[#0B3D36] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#C63D2F]"
            >
              返回探索畫廊
            </Link>
            <Link
              href="/dashboard?tab=orders"
              className="rounded-full border border-[#DDDAD3] bg-white px-5 py-2.5 text-xs font-medium text-[#1E1E20] hover:border-[#0B3D36]"
            >
              檢視我的訂單
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* 左側：結帳表單、物流與付款方式 */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. 選擇結帳畫作 */}
            <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#DDDAD3] pb-3">
                <h2 className="font-serif-gallery text-lg font-semibold text-[#1E1E20]">
                  一、確認結帳原創作品
                </h2>
                <span className="text-[11px] text-[#5C6360]">
                  每筆銀行匯款託管單對應一件原創孤品
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                <label
                  htmlFor="checkout-artwork-select"
                  className="block font-medium text-[#1E1E20]"
                >
                  選擇目前可購買（Available）之作品
                </label>
                <select
                  id="checkout-artwork-select"
                  value={selectedArtwork?.artwork_id ?? ""}
                  onChange={(e) => setSelectedArtworkId(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
                >
                  {availableArtworks.map((aw) => (
                    <option key={aw.artwork_id} value={aw.artwork_id}>
                      [{aw.artwork_id}] {aw.title} —{" "}
                      {aw.artist?.display_name ?? "原創藝術家"}（
                      {formatNTD(aw.activeListing?.price)}）
                    </option>
                  ))}
                </select>
              </div>

              {selectedArtwork && (
                <div className="flex gap-4 rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3.5">
                  <div className="h-20 w-24 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                    {selectedArtwork.primary_image_url && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={selectedArtwork.primary_image_url}
                        alt={selectedArtwork.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-[11px] text-[#5C6360]">
                      {selectedArtwork.artwork_id}
                      {selectedArtwork.coa_serial_number
                        ? ` · COA ${selectedArtwork.coa_serial_number}`
                        : ""}
                    </p>
                    <p className="font-serif-gallery text-base font-semibold text-[#1E1E20] truncate">
                      {selectedArtwork.title}
                    </p>
                    <p className="text-xs text-[#5C6360]">
                      {selectedArtwork.artist?.display_name ?? "原創藝術家"} ·{" "}
                      {selectedArtwork.medium} ·{" "}
                      {formatDimensions(selectedArtwork.dimensions)}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* 2. 買家與藝術物流收件資訊 */}
            <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-4 text-xs">
              <h2 className="font-serif-gallery text-lg font-semibold text-[#1E1E20] border-b border-[#DDDAD3] pb-3">
                二、藏家聯絡與防撞木箱物流資訊
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-buyer-name"
                    className="block font-medium text-[#1E1E20]"
                  >
                    收件人姓名／機構稱謂 *
                  </label>
                  <input
                    id="checkout-buyer-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="checkout-buyer-phone"
                    className="block font-medium text-[#1E1E20]"
                  >
                    聯絡電話（專車預約用）
                  </label>
                  <input
                    id="checkout-buyer-phone"
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label
                    htmlFor="checkout-buyer-email"
                    className="block font-medium text-[#1E1E20]"
                  >
                    電子郵件（接收匯款資訊與核帳通知）*
                  </label>
                  <input
                    id="checkout-buyer-email"
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label
                    htmlFor="checkout-shipping-address"
                    className="block font-medium text-[#1E1E20]"
                  >
                    收件地址或預約展間點交地點 *
                  </label>
                  <input
                    id="checkout-shipping-address"
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label
                    htmlFor="checkout-shipping-method"
                    className="block font-medium text-[#1E1E20]"
                  >
                    防撞木箱物流與運輸險方案
                  </label>
                  <select
                    id="checkout-shipping-method"
                    value={shippingOptionId}
                    onChange={(e) => setShippingOptionId(e.target.value)}
                    className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
                  >
                    {CHECKOUT_SHIPPING_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}（
                        {opt.fee === 0 ? "免運" : `+ ${formatNTD(opt.fee)}`}）
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* 3. 付款方式選擇：銀行匯款（人工核帳託管） */}
            <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-4">
              <h2 className="font-serif-gallery text-lg font-semibold text-[#1E1E20] border-b border-[#DDDAD3] pb-3">
                三、付款方式
              </h2>

              <div className="space-y-3">
                <label className="block rounded-xl border-2 border-[#C63D2F] bg-[#C63D2F]/[0.03] p-4 cursor-pointer">
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank_transfer"
                      checked={paymentMethod === "bank_transfer"}
                      onChange={() => setPaymentMethod("bank_transfer")}
                      className="mt-1 accent-[#C63D2F]"
                    />
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#1E1E20]">
                          🏦 銀行匯款（人工核帳託管）
                        </span>
                        <span className="rounded-full bg-[#C63D2F] px-2.5 py-0.5 text-[10px] font-medium text-white">
                          高單價藝術品推薦・免刷卡額度限制
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6360] leading-relaxed">
                        下單後立即顯示專屬託管帳戶（{BANK_REMITTANCE_INFO.bankCode}{" "}
                        {BANK_REMITTANCE_INFO.bankName}）並為您保留畫作{" "}
                        <strong className="text-[#1E1E20]">24 小時</strong>
                        。完成轉帳後於訂單完成頁或「我的訂單」回報帳號後五碼，由財務專員人工核帳確認收款即安排出貨。
                      </p>
                    </div>
                  </div>
                </label>

                <div
                  className={`rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 ${
                    getAppEnvConfig().enablePaidPaymentGateway
                      ? "opacity-95"
                      : "opacity-65"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6360]">
                    <span>💳 線上信用卡／分期刷卡（Stripe / 藍新金流）</span>
                    <span className="rounded-full border border-[#D6D3D1] px-2.5 py-0.5 text-[10px]">
                      {getAppEnvConfig().enablePaidPaymentGateway
                        ? `${getAppEnvConfig().label} · 付費金流串接就緒`
                        : `${getAppEnvConfig().label} · 將於 PRD 正式版開放`}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* 右側：結帳金額明細與確認送出 */}
          <aside className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <div className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5 shadow-xs">
              <h2 className="font-serif-gallery text-lg font-semibold text-[#1E1E20] border-b border-[#DDDAD3] pb-3">
                訂單金額與託管保障明細
              </h2>

              <dl className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#5C6360]">作品買斷典藏價</dt>
                  <dd className="font-medium text-[#1E1E20]">
                    {formatNTD(artworkPrice)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5C6360]">防撞木箱物流與運輸險</dt>
                  <dd className="font-medium text-[#1E1E20]">
                    {selectedShipping.fee === 0
                      ? "免運"
                      : formatNTD(selectedShipping.fee)}
                  </dd>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#DDDAD3] text-base">
                  <dt className="font-semibold text-[#1E1E20]">應付總金額</dt>
                  <dd className="font-serif-gallery text-xl font-semibold text-[#C63D2F]">
                    {formatNTD(totalAmount)}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3.5 text-[11px] text-[#5C6360] space-y-1.5 leading-relaxed">
                <p className="font-semibold text-[#1E1E20]">
                  銀行匯款託管流程說明：
                </p>
                <p>1. 送出訂單 → 畫作鎖定為「保留中 (Reserved)」24 小時。</p>
                <p>2. 完成轉帳並回報「匯款帳號後五碼」→ 進入人工核帳。</p>
                <p>3. 管理員確認收款 → 畫作標記為已售出，啟動 7 天鑑賞期履約託管（Escrow）與標準防護出貨。</p>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#5C6360] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedPolicies}
                  onChange={(e) => setAgreedPolicies(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#C63D2F] shrink-0"
                />
                <span className="leading-relaxed">
                  我已詳閱並同意{" "}
                  <Link
                    href="/policies/terms-of-service"
                    className="text-[#C63D2F] font-medium underline underline-offset-2"
                  >
                    使用者服務條款
                  </Link>{" "}
                  與{" "}
                  <Link
                    href="/policies/returns-and-claims"
                    className="text-[#C63D2F] font-medium underline underline-offset-2"
                  >
                    退換貨與理賠政策
                  </Link>
                  （含 24 小時匯款保留期限與一鏡到底開箱存證規定）。
                </span>
              </label>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !agreedPolicies}
                className="w-full rounded-full bg-[#C63D2F] py-3.5 text-sm font-medium text-white hover:bg-[#A83226] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting
                  ? "正在鎖定畫作並建立託管訂單..."
                  : `確認下單並取得匯款帳號（${formatNTD(totalAmount)}）`}
              </button>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
