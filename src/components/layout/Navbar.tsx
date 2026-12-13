"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import { ArtintoLogo } from "@/components/brand/ArtintoLogo";
import { getAppEnvConfig } from "@/lib/app-env";
import { formatNTD } from "@/types/artwork";

const SECONDARY_LINKS = [
  { id: "exhibitions", label: "精選策展", href: "/exhibitions" },
  { id: "explore", label: "探索原創作品", href: "/explore" },
  { id: "b2b", label: "B2B 空間選畫專案", href: "/b2b-inquiry" },
  {
    id: "commission",
    label: "藝術家風格委託",
    href: "/b2b-inquiry?type=commission",
  },
  { id: "artists", label: "合作藝術家名錄", href: "/#artists" },
  { id: "relist", label: "二級典藏流通", href: "/explore?source=Platform_Relist" },
] as const;

function SecondaryNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const source = searchParams.get("source");
  const watchlist = searchParams.get("watchlist");
  const typeParam = searchParams.get("type");

  const getIsActive = (id: (typeof SECONDARY_LINKS)[number]["id"]) => {
    if (id === "exhibitions") return pathname.startsWith("/exhibitions");
    if (id === "b2b") return pathname === "/b2b-inquiry" && typeParam !== "commission";
    if (id === "commission")
      return pathname === "/b2b-inquiry" && typeParam === "commission";
    if (id === "relist")
      return pathname === "/explore" && source === "Platform_Relist";
    if (id === "explore") {
      return (
        pathname === "/explore" &&
        source !== "Platform_Relist" &&
        watchlist !== "1"
      );
    }
    return false;
  };

  return (
    <div className="flex items-center gap-5 sm:gap-7 text-xs sm:text-[13px] whitespace-nowrap h-full">
      {SECONDARY_LINKS.map((link) => {
        const isActive = getIsActive(link.id);
        return (
          <Link
            key={link.id}
            href={link.href}
            className={`inline-flex items-center h-full border-b-2 transition-colors tracking-wide focus:outline-none focus-visible:text-[#C63D2F] ${
              isActive
                ? "border-[#C63D2F] text-[#0B3D36] font-medium"
                : "border-transparent text-[#5C6360] hover:text-[#0B3D36]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}

export function Navbar() {
  const {
    watchlistIds,
    cartItems,
    isCartOpen,
    setIsCartOpen,
    isAiDrawerOpen,
    setIsAiDrawerOpen,
    aiRecommendation,
    removeFromCart,
  } = useStorefront();

  const [menuOpen, setMenuOpen] = useState(false);
  const [checkoutAgreed, setCheckoutAgreed] = useState(true);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const envConfig = getAppEnvConfig();

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideInteraction = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (
        menuContainerRef.current &&
        target &&
        !menuContainerRef.current.contains(target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideInteraction);
    document.addEventListener("touchstart", handleOutsideInteraction);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideInteraction);
      document.removeEventListener("touchstart", handleOutsideInteraction);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleOpenAiDrawer = () => {
    setMenuOpen(false);
    setIsCartOpen(false);
    setIsAiDrawerOpen(true);
  };

  const cartSubtotal = cartItems.reduce(
    (sum, item) =>
      sum +
      (item.mode === "rent" ? item.monthlyRent ?? item.price : item.price) +
      (item.shippingFee ?? 0),
    0
  );

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#F7F5EF]/95 backdrop-blur-md border-b border-[#DDDAD3]">
        {/* 上層：ARTINTO 品牌標誌、AI 藝術顧問挑畫、B2B 空間專案諮詢與會員功能區 */}
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* 品牌標誌（v1.1 定稿版 2D 扁平化交織絲帶「A」字＋ARTINTO｜墨白朱青） */}
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <Link href="/" className="group focus:outline-none">
              <ArtintoLogo theme="light" size="md" />
            </Link>
            {envConfig.showStorefrontBadge && (
              <span
                title={envConfig.description}
                className={`hidden xl:inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${envConfig.lightBadgeClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${envConfig.dotClass}`}
                />
                {envConfig.shortLabel}
              </span>
            )}
          </div>

          {/* 中央：AI 藝術顧問線上挑畫右側滑出抽屜觸發欄（桌面版） */}
          <button
            type="button"
            onClick={handleOpenAiDrawer}
            aria-expanded={isAiDrawerOpen}
            aria-controls="ai-advisor-drawer"
            className={`hidden md:flex flex-1 max-w-lg items-center justify-between gap-3 rounded-full border pl-4 pr-1.5 py-1.5 text-left transition-all cursor-pointer group ${
              aiRecommendation
                ? "border-[#C63D2F]/55 bg-[#C63D2F]/[0.04] hover:border-[#C63D2F]"
                : "border-[#DDDAD3] bg-white hover:border-[#0B3D36]/50"
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <svg
                className="w-4 h-4 text-[#0B3D36] shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.7}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <span className="text-xs sm:text-sm text-[#5C6360] group-hover:text-[#0B3D36] truncate transition-colors">
                {aiRecommendation
                  ? `AI 挑畫中：「${aiRecommendation.queryLabel}」`
                  : "描述空間風格、色調或牆面尺寸，為空間尋找視覺節奏..."}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D36] group-hover:bg-[#C63D2F] px-3.5 py-1.5 text-xs font-medium text-[#F7F5EF] transition-colors shrink-0 whitespace-nowrap">
              <span>
                {aiRecommendation
                  ? `✨ AI 推薦 (${aiRecommendation.artworkIds.length})`
                  : "✨ AI 藝術顧問線上挑畫"}
              </span>
            </span>
          </button>

          {/* 右側功能區：常駐 B2B 空間專案入口 ＋ 追蹤 ＋ 購物袋 ＋ 會員中心 */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* B2B 核心入口（沉靜青瓷 #2A5C6A，服務 70% 設計師／建案公設客群） */}
            <Link
              href="/b2b-inquiry"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#2A5C6A] bg-[#2A5C6A]/10 px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-medium text-[#2A5C6A] hover:bg-[#2A5C6A] hover:text-[#F7F5EF] transition-colors whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" />
              <span>空間專案諮詢（For Trade / B2B）</span>
            </Link>

            {/* 手機版 AI 藝術顧問按鈕 */}
            <button
              type="button"
              onClick={handleOpenAiDrawer}
              aria-label="開啟 AI 藝術顧問線上挑畫抽屜"
              aria-expanded={isAiDrawerOpen}
              aria-controls="ai-advisor-drawer"
              className={`md:hidden inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                aiRecommendation
                  ? "border-[#C63D2F] bg-[#C63D2F] text-[#F7F5EF]"
                  : "border-[#DDDAD3] bg-white text-[#0B3D36] hover:border-[#0B3D36]"
              }`}
            >
              <span>
                {aiRecommendation
                  ? `✨ (${aiRecommendation.artworkIds.length})`
                  : "✨ AI 挑畫"}
              </span>
            </button>

            {/* 我的追蹤清單 */}
            <Link
              href="/explore?watchlist=1"
              className="relative inline-flex items-center gap-1 rounded-full border border-transparent px-1.5 sm:px-2 py-1.5 text-xs text-[#1E1E20] hover:border-[#DDDAD3] hover:bg-white transition-colors"
              title="我的收藏追蹤"
            >
              <span className="text-[#C63D2F]" aria-hidden="true">
                ♡
              </span>
              <span className="inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#C63D2F] px-1 text-[10px] font-medium text-[#F7F5EF] font-tabular">
                {watchlistIds.length}
              </span>
            </Link>

            {/* 典藏購物袋 */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1 rounded-full border border-transparent px-1.5 sm:px-2 py-1.5 text-xs text-[#1E1E20] hover:border-[#DDDAD3] hover:bg-white transition-colors cursor-pointer"
              aria-label="開啟典藏購物袋"
            >
              <svg
                className="w-4 h-4 text-[#0B3D36]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.6}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                />
              </svg>
              {cartItems.length > 0 && (
                <span className="inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#0B3D36] px-1 text-[10px] font-medium text-[#F7F5EF] font-tabular">
                  {cartItems.length}
                </span>
              )}
            </button>

            {/* 會員中心下拉選單 */}
            <div ref={menuContainerRef} className="relative z-50">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  menuOpen
                    ? "border-[#0B3D36] bg-[#0B3D36] text-[#F7F5EF]"
                    : "border-[#DDDAD3] bg-white text-[#0B3D36] hover:border-[#0B3D36]"
                }`}
              >
                <span>會員中心</span>
                <svg
                  className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 ${
                    menuOpen ? "rotate-180 text-[#F7F5EF]" : "text-[#5C6360]"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="會員中心選單"
                  className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[#DDDAD3] bg-white py-2 shadow-xl z-50 text-xs"
                >
                  <div className="px-4 py-2 border-b border-[#DDDAD3]">
                    <p className="font-medium text-[#0B3D36]">ARTINTO 會員通道</p>
                    <p className="text-[11px] text-[#5C6360] font-mono">
                      buyer-alice-01 · 示範帳號
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-[#1E1E20] font-medium hover:bg-[#F7F5EF] hover:text-[#C63D2F] transition-colors"
                    >
                      <span className="block">收藏家個人中心</span>
                      <span className="block text-[10px] font-normal text-[#5C6360] mt-0.5">
                        追蹤清單 · 典藏履歷 · 訂單核帳
                      </span>
                    </Link>

                    <Link
                      href="/studio"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-[#1E1E20] font-medium hover:bg-[#F7F5EF] hover:text-[#C63D2F] transition-colors"
                    >
                      <span className="block">藝術家與合作畫廊工作台</span>
                      <span className="block text-[10px] font-normal text-[#5C6360] mt-0.5">
                        作品上架 · 細節特寫 · 收益明細
                      </span>
                    </Link>

                    <Link
                      href="/b2b-inquiry"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-[#2A5C6A] font-medium hover:bg-[#F7F5EF] transition-colors"
                    >
                      <span className="block">空間專案諮詢（For Trade / B2B）</span>
                      <span className="block text-[10px] font-normal text-[#5C6360] mt-0.5">
                        室內設計軟裝 · 建案公設 · 風格委託
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 下層：MVP 策展與空間專案導覽列 */}
        <nav
          aria-label="主分類導覽"
          className="border-t border-[#DDDAD3]/80 bg-[#FFFFFF]/80"
        >
          <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 h-10 sm:h-11 flex items-center justify-between gap-6 overflow-x-auto no-scrollbar">
            <Suspense
              fallback={
                <div className="flex items-center gap-5 sm:gap-7 text-xs sm:text-[13px] whitespace-nowrap h-full">
                  {SECONDARY_LINKS.map((link) => (
                    <Link
                      key={link.id}
                      href={link.href}
                      className="inline-flex items-center h-full border-b-2 border-transparent text-[#5C6360] tracking-wide"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              }
            >
              <SecondaryNavLinks />
            </Suspense>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-[#5C6360] whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2A5C6A]" />
              7 天鑑賞期資金託管 · 雙語 COA 保證 · B2B 空間選畫媒合
            </span>
          </div>
        </nav>
      </header>

      {/* 典藏購物袋側邊抽屜 */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#0B3D36]/35 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-[#F7F5EF] h-full shadow-2xl flex flex-col border-l border-[#DDDAD3]">
            <div className="px-6 py-5 bg-white border-b border-[#DDDAD3] flex items-center justify-between">
              <div>
                <h2 className="font-serif-gallery text-lg font-semibold text-[#0B3D36]">
                  典藏購物袋
                </h2>
                <p className="text-xs text-[#5C6360] mt-0.5">
                  每件原創收藏皆享有 7 天鑑賞期資金託管保障
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="text-sm text-[#5C6360] hover:text-[#0B3D36] px-2 py-1 cursor-pointer"
              >
                關閉 ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#DDDAD3] bg-white p-8 text-center space-y-3">
                  <p className="text-sm text-[#5C6360]">
                    目前尚未加入任何原創收藏作品。
                  </p>
                  <Link
                    href="/explore"
                    onClick={() => setIsCartOpen(false)}
                    className="inline-block rounded-full bg-[#0B3D36] px-5 py-2 text-xs font-medium text-[#F7F5EF] hover:bg-[#C63D2F] transition-colors"
                  >
                    探索原創作品
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.artwork_id}
                    className="flex gap-3.5 rounded-xl border border-[#DDDAD3] bg-white p-3.5"
                  >
                    <div className="h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-[#E8E6E1]">
                      {item.imageUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/artwork/${item.artwork_id}`}
                          onClick={() => setIsCartOpen(false)}
                          className="text-sm font-medium text-[#0B3D36] hover:underline truncate"
                        >
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.artwork_id)}
                          className="text-xs text-[#5C6360] hover:text-[#C63D2F] shrink-0 cursor-pointer"
                        >
                          移除
                        </button>
                      </div>
                      <p className="text-xs text-[#5C6360] mt-0.5">
                        {item.artistName}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="rounded bg-[#F7F5EF] border border-[#DDDAD3] px-2 py-0.5 text-[11px] text-[#5C6360]">
                          原創直購 · 7 天託管
                        </span>
                        <span className="font-semibold text-[#1E1E20] font-tabular">
                          {formatNTD(item.price)}
                        </span>
                      </div>
                      {item.shippingLabel && (
                        <p className="text-[11px] text-[#5C6360] mt-1">
                          物流：{item.shippingLabel}（
                          {item.shippingFee ? formatNTD(item.shippingFee) : "免運"}）
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 bg-white border-t border-[#DDDAD3] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#5C6360]">預估總計（含標準防護物流）</span>
                  <span className="font-semibold text-base text-[#0B3D36] font-tabular">
                    {formatNTD(cartSubtotal)}
                  </span>
                </div>
                <label className="flex items-start gap-2 rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3 text-[11px] text-[#5C6360] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkoutAgreed}
                    onChange={(e) => setCheckoutAgreed(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[#C63D2F] shrink-0"
                  />
                  <span className="leading-relaxed">
                    我已詳閱並同意{" "}
                    <Link
                      href="/terms-of-service"
                      onClick={() => setIsCartOpen(false)}
                      className="text-[#C63D2F] font-medium underline underline-offset-2"
                    >
                      使用者服務條款
                    </Link>{" "}
                    與{" "}
                    <Link
                      href="/return-policy"
                      onClick={() => setIsCartOpen(false)}
                      className="text-[#C63D2F] font-medium underline underline-offset-2"
                    >
                      退換貨與理賠政策
                    </Link>{" "}
                    （含 7 天鑑賞期資金託管與開箱存證規定）。
                  </span>
                </label>
                {checkoutAgreed ? (
                  <Link
                    href={
                      cartItems[0]?.artwork_id
                        ? `/checkout?artworkId=${encodeURIComponent(
                            cartItems[0].artwork_id
                          )}`
                        : "/checkout"
                    }
                    onClick={() => setIsCartOpen(false)}
                    className="block w-full text-center rounded-full bg-[#C63D2F] py-3 text-sm font-medium text-[#F7F5EF] hover:bg-[#A83226] transition-colors"
                  >
                    前往立即收藏結帳（銀行匯款託管）
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full rounded-full bg-[#C63D2F] py-3 text-sm font-medium text-[#F7F5EF] opacity-50 cursor-not-allowed"
                  >
                    請先勾選同意條款後前往結帳
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
