"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import { ArtintoLogo } from "@/components/brand/ArtintoLogo";
import { getAppEnvConfig } from "@/lib/app-env";
import { formatNTD } from "@/types/artwork";

type DropdownKey = "explore" | "artists" | "spatial" | "member" | null;

const DROPDOWN_MENUS = {
  explore: [
    {
      label: "探索全部原創作品",
      desc: "油畫・水彩・水墨・壓克力・雕塑",
      href: "/explore",
    },
    {
      label: "原創現貨直購",
      desc: "價格透明・雙語 COA・7 天鑑賞期託管",
      href: "/explore?status=Available",
    },
    {
      label: "當期精選策展",
      desc: "線上策展導讀與實體展館資訊",
      href: "/exhibitions",
    },
    {
      label: "藏家二級流通履歷",
      desc: "完整溯源與藝術家 8% 追續權保護",
      href: "/explore?source=Platform_Relist",
    },
  ],
  artists: [
    {
      label: "合作藝術家名錄",
      desc: "認識當代創作者與代表風格",
      href: "/#artists",
    },
    {
      label: "藝術家風格委託（Commission）",
      desc: "依空間尺幅與色調量身訂製原作",
      href: "/b2b-inquiry?type=commission",
    },
    {
      label: "藝術家與畫廊上架工作台",
      desc: "AI 輔助修圖・細節特寫・收益試算",
      href: "/studio",
    },
  ],
  spatial: [
    {
      label: "空間專案諮詢（For Trade / B2B）",
      desc: "室內設計師・建案公設・飯店軟裝選畫",
      href: "/b2b-inquiry",
    },
    {
      label: "依空間風格探索作品",
      desc: "客廳主牆・接待大廳・私宅起居",
      href: "/explore?size=L",
    },
    {
      label: "實體展覽與私人展間預約",
      desc: "近距鑑賞原作筆觸與肌理",
      href: "/exhibitions",
    },
  ],
} as const;

export function Navbar() {
  const pathname = usePathname();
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

  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkoutAgreed, setCheckoutAgreed] = useState(true);
  const navRef = useRef<HTMLDivElement | null>(null);
  const envConfig = getAppEnvConfig();

  useEffect(() => {
    if (!openDropdown && !mobileMenuOpen) return;

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (navRef.current && target && !navRef.current.contains(target)) {
        setOpenDropdown(null);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [openDropdown, mobileMenuOpen]);

  const handleOpenAiDrawer = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setIsCartOpen(false);
    setIsAiDrawerOpen(true);
  };

  const toggleDropdown = (key: DropdownKey) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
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
      <header ref={navRef} className="sticky top-0 z-50 w-full">
        {/* ==================== 桌面版頂部導覽列（深墨綠 #0B3D36 · 72px） ==================== */}
        <div className="hidden md:block bg-[#0B3D36] text-[#F7F5EF] border-b border-[#F7F5EF]/10 shadow-xs">
          <div className="mx-auto max-w-7xl px-5 lg:px-8 h-[72px] flex items-center justify-between gap-4">
            {/* 左側：反白版標誌（/icons/artinto-symbol-white.svg ＋ ARTINTO ＋ 墨白朱青）＋ 細分隔線 ＋ 副標 */}
            <div className="flex items-center gap-3.5 shrink-0 min-w-0">
              <Link href="/" className="group focus:outline-none">
                <ArtintoLogo theme="dark" layout="stacked" size="md" />
              </Link>
              <span
                aria-hidden="true"
                className="hidden xl:block h-7 w-px bg-[#F7F5EF]/20"
              />
              <span className="hidden xl:inline-block text-[11px] tracking-[0.16em] text-[#E8E6E1]/80 whitespace-nowrap">
                空間美學線上藝廊
              </span>
              {envConfig.showStorefrontBadge && (
                <span
                  title={envConfig.description}
                  className="hidden 2xl:inline-flex items-center gap-1 rounded-full border border-[#F7F5EF]/20 bg-[#F7F5EF]/10 px-2 py-0.5 text-[10px] font-medium text-[#F7F5EF]"
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${envConfig.dotClass}`}
                  />
                  {envConfig.shortLabel}
                </span>
              )}
            </div>

            {/* 中央：主導覽選單（探索作品 ▾ · 藝術家 ▾ · 空間藝術 ▾ · 委託創作 · 關於我們 ＋ B2B 常駐入口） */}
            <nav
              aria-label="主導覽選單"
              className="flex items-center gap-1 lg:gap-2 xl:gap-3 text-[13px]"
            >
              {(
                [
                  { key: "explore", label: "探索作品" },
                  { key: "artists", label: "藝術家" },
                  { key: "spatial", label: "空間藝術" },
                ] as const
              ).map((item) => {
                const isOpen = openDropdown === item.key;
                return (
                  <div key={item.key} className="relative">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleDropdown(item.key)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        isOpen
                          ? "bg-[#F7F5EF]/15 text-[#F7F5EF]"
                          : "text-[#E8E6E1]/90 hover:text-[#F7F5EF] hover:bg-[#F7F5EF]/10"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={`text-[10px] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      >
                        ▾
                      </span>
                    </button>

                    {isOpen && (
                      <div className="absolute left-0 top-full mt-2.5 w-64 rounded-xl border border-[#DDDAD3] bg-white py-2 shadow-xl text-[#1E1E20] z-50">
                        {DROPDOWN_MENUS[item.key].map((sub) => (
                          <Link
                            key={sub.href + sub.label}
                            href={sub.href}
                            onClick={() => setOpenDropdown(null)}
                            className="block px-4 py-2.5 hover:bg-[#F7F5EF] transition-colors group"
                          >
                            <span className="block text-xs font-semibold text-[#0B3D36] group-hover:text-[#C63D2F]">
                              {sub.label}
                            </span>
                            <span className="block text-[11px] text-[#5C6360] mt-0.5">
                              {sub.desc}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <Link
                href="/b2b-inquiry?type=commission"
                className={`rounded-full px-2.5 py-1.5 transition-colors whitespace-nowrap ${
                  pathname === "/b2b-inquiry"
                    ? "text-[#F7F5EF] font-medium"
                    : "text-[#E8E6E1]/90 hover:text-[#F7F5EF] hover:bg-[#F7F5EF]/10"
                }`}
              >
                委託創作
              </Link>

              <Link
                href="/contact"
                className={`hidden lg:inline-flex rounded-full px-2.5 py-1.5 transition-colors whitespace-nowrap ${
                  pathname === "/contact"
                    ? "text-[#F7F5EF] font-medium"
                    : "text-[#E8E6E1]/90 hover:text-[#F7F5EF] hover:bg-[#F7F5EF]/10"
                }`}
              >
                關於我們
              </Link>

              {/* 常駐 B2B 空間專案入口（沉靜青瓷 #2A5C6A） */}
              <Link
                href="/b2b-inquiry"
                className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-[#F7F5EF]/25 bg-[#2A5C6A] px-3 py-1.5 text-[11px] lg:text-xs font-medium text-[#F7F5EF] hover:bg-[#204854] transition-colors whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#F7F5EF] shrink-0" />
                <span>空間專案諮詢 (B2B)</span>
              </Link>
            </nav>

            {/* 右側功能列：AI 挑畫 ＋ 收藏愛心 ＋ 購物車 ＋ 雲白細框藥丸「登入／註冊」 */}
            <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenAiDrawer}
                aria-expanded={isAiDrawerOpen}
                aria-controls="ai-advisor-drawer"
                title="開啟 AI 藝術顧問線上挑畫"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  aiRecommendation
                    ? "border-[#C63D2F] bg-[#C63D2F] text-[#F7F5EF]"
                    : "border-[#F7F5EF]/30 bg-[#F7F5EF]/10 text-[#F7F5EF] hover:bg-[#C63D2F] hover:border-[#C63D2F]"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <span className="hidden lg:inline">
                  {aiRecommendation
                    ? `✨ AI 推薦 (${aiRecommendation.artworkIds.length})`
                    : "✨ AI 藝術顧問線上挑畫"}
                </span>
                <span className="lg:hidden">✨ AI 挑畫</span>
              </button>

              {/* 愛心追蹤清單（附現代朱砂 #C63D2F 數量圓點） */}
              <Link
                href="/explore?watchlist=1"
                title="我的收藏追蹤"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F7F5EF] hover:bg-[#F7F5EF]/12 transition-colors"
              >
                <svg
                  className="w-[19px] h-[19px]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
                {watchlistIds.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 inline-flex min-w-[16px] h-4 items-center justify-center rounded-full bg-[#C63D2F] px-1 text-[10px] font-semibold text-[#F7F5EF] font-tabular leading-none">
                    {watchlistIds.length}
                  </span>
                )}
              </Link>

              {/* 購物車圖示 */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label="開啟典藏購物袋"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F7F5EF] hover:bg-[#F7F5EF]/12 transition-colors cursor-pointer"
              >
                <svg
                  className="w-[19px] h-[19px]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                  />
                </svg>
                {cartItems.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 inline-flex min-w-[16px] h-4 items-center justify-center rounded-full bg-[#C63D2F] px-1 text-[10px] font-semibold text-[#F7F5EF] font-tabular leading-none">
                    {cartItems.length}
                  </span>
                )}
              </button>

              {/* 雲白細框藥丸形「登入／註冊」會員選單按鈕 */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openDropdown === "member"}
                  aria-haspopup="menu"
                  onClick={() => toggleDropdown("member")}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    openDropdown === "member"
                      ? "border-[#F7F5EF] bg-[#F7F5EF] text-[#0B3D36]"
                      : "border-[#F7F5EF]/60 text-[#F7F5EF] hover:bg-[#F7F5EF] hover:text-[#0B3D36]"
                  }`}
                >
                  <svg
                    className="w-3.5 h-3.5 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                    />
                  </svg>
                  <span>登入 / 註冊</span>
                </button>

                {openDropdown === "member" && (
                  <div
                    role="menu"
                    aria-label="會員中心選單"
                    className="absolute right-0 top-full mt-2.5 w-64 rounded-xl border border-[#DDDAD3] bg-white py-2 shadow-xl z-50 text-xs text-[#1E1E20]"
                  >
                    <div className="px-4 py-2 border-b border-[#DDDAD3]">
                      <p className="font-semibold text-[#0B3D36]">
                        ARTINTO 會員通道
                      </p>
                      <p className="text-[11px] text-[#5C6360] font-mono">
                        buyer-alice-01 · 示範藏家帳號
                      </p>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2.5 font-medium hover:bg-[#F7F5EF] hover:text-[#C63D2F] transition-colors"
                      >
                        <span className="block">收藏家個人中心</span>
                        <span className="block text-[10px] font-normal text-[#5C6360] mt-0.5">
                          追蹤清單・典藏履歷・訂單核帳
                        </span>
                      </Link>
                      <Link
                        href="/studio"
                        role="menuitem"
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2.5 font-medium hover:bg-[#F7F5EF] hover:text-[#C63D2F] transition-colors"
                      >
                        <span className="block">藝術家與合作畫廊工作台</span>
                        <span className="block text-[10px] font-normal text-[#5C6360] mt-0.5">
                          作品上架・AI 細節特寫・收益明細
                        </span>
                      </Link>
                      <Link
                        href="/b2b-inquiry"
                        role="menuitem"
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-2.5 text-[#2A5C6A] font-medium hover:bg-[#F7F5EF] transition-colors"
                      >
                        <span className="block">空間專案諮詢（For Trade / B2B）</span>
                        <span className="block text-[10px] font-normal text-[#5C6360] mt-0.5">
                          室內設計軟裝・建案公設・風格委託
                        </span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ==================== 手機版頂部導覽列（雲白 #F7F5EF） ==================== */}
        <div className="md:hidden bg-[#F7F5EF]/95 backdrop-blur-md border-b border-[#DDDAD3] text-[#0B3D36]">
          <div className="px-4 h-16 flex items-center justify-between gap-2">
            {/* 左側：純色全彩版標誌（/icons/artinto-symbol-flat.svg ＋ ARTINTO ＋ 墨白朱青）＋ 分隔線 ＋ 副標 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="shrink-0"
              >
                <ArtintoLogo theme="light" layout="stacked" size="sm" />
              </Link>
              <span
                aria-hidden="true"
                className="h-6 w-px bg-[#DDDAD3] shrink-0"
              />
              <span className="text-[11px] text-[#5C6360] leading-tight truncate">
                空間美學線上藝廊
              </span>
            </div>

            {/* 右側：AI 挑畫快捷按鈕 ＋ 漢堡選單 */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenAiDrawer}
                aria-label="開啟 AI 藝術顧問線上挑畫"
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  aiRecommendation
                    ? "border-[#C63D2F] bg-[#C63D2F] text-[#F7F5EF]"
                    : "border-[#0B3D36]/25 bg-white text-[#0B3D36]"
                }`}
              >
                <span>✨ AI 挑畫</span>
              </button>

              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-label="展開手機導覽選單"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDDAD3] bg-white text-[#0B3D36] cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* 手機漢堡展開選單 */}
          {mobileMenuOpen && (
            <div className="border-t border-[#DDDAD3] bg-[#F7F5EF] px-4 py-4 space-y-3 shadow-lg">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Link
                  href="/explore"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[#DDDAD3] bg-white px-3.5 py-2.5 font-medium text-[#0B3D36]"
                >
                  探索原創作品
                </Link>
                <Link
                  href="/exhibitions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[#DDDAD3] bg-white px-3.5 py-2.5 font-medium text-[#0B3D36]"
                >
                  精選線上／實體策展
                </Link>
                <Link
                  href="/b2b-inquiry"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[#2A5C6A] bg-[#2A5C6A] px-3.5 py-2.5 font-medium text-[#F7F5EF]"
                >
                  空間專案諮詢 (B2B)
                </Link>
                <Link
                  href="/b2b-inquiry?type=commission"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[#DDDAD3] bg-white px-3.5 py-2.5 font-medium text-[#0B3D36]"
                >
                  藝術家風格委託
                </Link>
                <Link
                  href="/studio"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[#DDDAD3] bg-white px-3.5 py-2.5 font-medium text-[#0B3D36]"
                >
                  藝術家／畫廊工作台
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-[#DDDAD3] bg-white px-3.5 py-2.5 font-medium text-[#0B3D36]"
                >
                  關於我們與聯絡
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#DDDAD3] text-[11px] text-[#5C6360]">
                <Link
                  href="/return-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#0B3D36]"
                >
                  退換貨政策（7 天鑑賞期）
                </Link>
                <span>·</span>
                <Link
                  href="/terms-of-service"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#0B3D36]"
                >
                  使用條款
                </Link>
                <span>·</span>
                <Link
                  href="/privacy-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#0B3D36]"
                >
                  隱私權政策
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ==================== 典藏購物袋側邊抽屜 ==================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#0B3D36]/40 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-[#F7F5EF] h-full shadow-2xl flex flex-col border-l border-[#DDDAD3]">
            <div className="px-6 py-5 bg-white border-b border-[#DDDAD3] flex items-center justify-between">
              <div>
                <h2 className="font-serif-gallery text-lg font-semibold text-[#0B3D36]">
                  典藏購物袋
                </h2>
                <p className="text-xs text-[#5C6360] mt-0.5">
                  每件原創收藏皆享有 7 天鑑賞期履約託管（Escrow）保障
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
                          原創直購・7 天託管
                        </span>
                        <span className="font-semibold text-[#C63D2F] font-tabular">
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
                  <span className="font-semibold text-base text-[#C63D2F] font-tabular">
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
                    （含 7 天鑑賞期履約託管與開箱存證規定）。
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
