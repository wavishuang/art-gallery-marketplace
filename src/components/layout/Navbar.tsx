"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import { formatNTD } from "@/types/artwork";

const SECONDARY_LINKS = [
  { id: "exhibitions", label: "精選策展", href: "/exhibitions" },
  { id: "explore", label: "探索所有作品", href: "/explore" },
  { id: "rental", label: "藝術租賃與換畫", href: "/explore?rentable=1" },
  { id: "artists", label: "亞洲藝術家名錄", href: "/#artists" },
  { id: "relist", label: "藏家二級流通", href: "/explore?source=Platform_Relist" },
] as const;

function SecondaryNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rentable = searchParams.get("rentable");
  const source = searchParams.get("source");
  const watchlist = searchParams.get("watchlist");

  const getIsActive = (id: (typeof SECONDARY_LINKS)[number]["id"]) => {
    if (id === "exhibitions") return pathname.startsWith("/exhibitions");
    if (id === "rental") return pathname === "/explore" && rentable === "1";
    if (id === "relist")
      return pathname === "/explore" && source === "Platform_Relist";
    if (id === "explore") {
      return (
        pathname === "/explore" &&
        rentable !== "1" &&
        source !== "Platform_Relist" &&
        watchlist !== "1"
      );
    }
    return false;
  };

  return (
    <div className="flex items-center gap-5 sm:gap-8 text-xs sm:text-[13px] whitespace-nowrap h-full">
      {SECONDARY_LINKS.map((link) => {
        const isActive = getIsActive(link.id);
        return (
          <Link
            key={link.id}
            href={link.href}
            className={`inline-flex items-center h-full border-b-2 transition-colors tracking-wide focus:outline-none focus-visible:text-[#9A3412] ${
              isActive
                ? "border-[#9A3412] text-[#1C1917] font-medium"
                : "border-transparent text-[#57534E] hover:text-[#1C1917]"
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
      <header className="sticky top-0 z-50 w-full bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E7E5E4]">
        {/* 上層：品牌標誌、全域搜尋、功能區 */}
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* 品牌標誌（亞洲當代印章美學） */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0 group">
            <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-[4px] bg-[#9A3412] text-[#FAF9F6] font-serif-gallery text-xs sm:text-sm font-semibold tracking-wider shadow-xs group-hover:bg-[#7C2D12] transition-colors shrink-0">
              墨
            </span>
            <div className="leading-tight">
              <span className="block font-serif-gallery text-sm sm:text-lg font-semibold tracking-[0.08em] sm:tracking-[0.12em] text-[#1C1917] whitespace-nowrap">
                墨境畫廊
              </span>
              <span className="hidden sm:block text-[10px] uppercase tracking-[0.26em] text-[#57534E]">
                MOJING GALLERY
              </span>
            </div>
          </Link>

          {/* 中央：AI 線上協助 / 尋找畫作抽屜觸發欄（桌面版） */}
          <button
            type="button"
            onClick={handleOpenAiDrawer}
            aria-expanded={isAiDrawerOpen}
            aria-controls="ai-advisor-drawer"
            className={`hidden md:flex flex-1 max-w-xl items-center justify-between gap-3 rounded-full border pl-4 pr-1.5 py-1.5 text-left transition-all cursor-pointer group ${
              aiRecommendation
                ? "border-[#9A3412]/50 bg-[#9A3412]/[0.04] hover:border-[#9A3412]"
                : "border-[#E7E5E4] bg-white hover:border-[#1C1917]/50 shadow-2xs"
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <svg
                className="w-4 h-4 text-[#9A3412] shrink-0"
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
              <span className="text-sm text-[#78716C] group-hover:text-[#1C1917] truncate transition-colors">
                {aiRecommendation
                  ? `AI 篩選中：「${aiRecommendation.queryLabel}」`
                  : "描述風格、色調、空間或預算，請 AI 顧問為您尋找畫作..."}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] group-hover:bg-[#9A3412] px-3.5 py-1.5 text-xs font-medium text-[#FAF9F6] transition-colors shrink-0 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {aiRecommendation
                ? `AI 推薦 (${aiRecommendation.artworkIds.length})`
                : "AI 線上協助 / 尋找畫作"}
            </span>
          </button>

          {/* 右側功能區 */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            {/* 手機版 AI 線上協助 / 尋找畫作按鈕 */}
            <button
              type="button"
              onClick={handleOpenAiDrawer}
              aria-label="開啟 AI 線上協助與尋找畫作抽屜"
              aria-expanded={isAiDrawerOpen}
              aria-controls="ai-advisor-drawer"
              className={`md:hidden inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                aiRecommendation
                  ? "border-[#9A3412] bg-[#9A3412] text-white"
                  : "border-[#E7E5E4] bg-white text-[#1C1917] hover:border-[#9A3412]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
              <span>
                {aiRecommendation
                  ? `AI (${aiRecommendation.artworkIds.length})`
                  : "AI 尋畫"}
              </span>
            </button>

            {/* 我的追蹤清單 */}
            <Link
              href="/explore?watchlist=1"
              className="relative inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-transparent px-1.5 sm:px-2.5 py-1.5 text-xs sm:text-sm text-[#1C1917] hover:border-[#E7E5E4] hover:bg-white transition-colors"
              title="我的追蹤清單"
            >
              <span className="text-[#9A3412]" aria-hidden="true">
                ♡
              </span>
              <span className="hidden lg:inline">我的追蹤清單</span>
              <span className="inline-flex min-w-[18px] h-[18px] sm:min-w-5 sm:h-5 items-center justify-center rounded-full bg-[#9A3412] px-1 text-[10px] sm:text-[11px] font-medium text-white">
                {watchlistIds.length}
              </span>
            </Link>

            {/* 購物車 */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-transparent px-1.5 sm:px-2.5 py-1.5 text-xs sm:text-sm text-[#1C1917] hover:border-[#E7E5E4] hover:bg-white transition-colors cursor-pointer"
              aria-label="開啟購物車"
            >
              <svg
                className="w-4 h-4 text-[#1C1917]"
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
              <span className="hidden lg:inline">購物車</span>
              {cartItems.length > 0 && (
                <span className="inline-flex min-w-[18px] h-[18px] sm:min-w-5 sm:h-5 items-center justify-center rounded-full bg-[#1C1917] px-1 text-[10px] sm:text-[11px] font-medium text-white">
                  {cartItems.length}
                </span>
              )}
            </button>

            {/* 會員中心 / Admin 入口 */}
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
                    ? "border-[#1C1917] bg-[#1C1917] text-[#FAF9F6]"
                    : "border-[#E7E5E4] bg-white text-[#1C1917] hover:border-[#1C1917]"
                }`}
              >
                <span className="sm:hidden">會員 / 管理</span>
                <span className="hidden sm:inline">會員中心 / Admin</span>
                <svg
                  className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 ${
                    menuOpen ? "rotate-180 text-[#FAF9F6]" : "text-[#57534E]"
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
                  aria-label="會員中心與管理後台選單"
                  className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[#E7E5E4] bg-white py-2 shadow-2xl z-50 text-xs"
                >
                  <div className="px-4 py-2 border-b border-[#E7E5E4]">
                    <p className="font-medium text-[#1C1917]">示範角色快速切換</p>
                    <p className="text-[11px] text-[#57534E] font-mono">
                      buyer-alice-01 · 免密碼體驗
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-[#1C1917] font-medium hover:bg-[#FAF9F6] hover:text-[#9A3412] transition-colors"
                    >
                      <span className="block">買家／藏家個人中心</span>
                      <span className="block text-[10px] font-normal text-[#78716C] mt-0.5">
                        追蹤清單 · 藏品庫 Relist · 租賃換畫
                      </span>
                    </Link>

                    <Link
                      href="/studio"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-[#1C1917] font-medium hover:bg-[#FAF9F6] hover:text-[#9A3412] transition-colors"
                    >
                      <span className="block">賣家工作台（藝術家 / 畫廊 / 藏家）</span>
                      <span className="block text-[10px] font-normal text-[#78716C] mt-0.5">
                        雙軌上架精靈 · 裝箱存證 · 版稅收益
                      </span>
                    </Link>

                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 text-[#9A3412] font-semibold bg-[#FAF9F6]/70 hover:bg-[#FAF9F6] border-t border-[#E7E5E4] mt-1 transition-colors"
                    >
                      <span className="block">🛡️ Admin 平台管理員審核台</span>
                      <span className="block text-[10px] font-normal text-[#78716C] mt-0.5">
                        防掉包比對 · ROFR 48H · 分潤報表
                      </span>
                    </Link>
                  </div>

                  <div className="border-t border-[#E7E5E4] pt-1">
                    <Link
                      href="/test-upload"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-[11px] text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917]"
                    >
                      Cloudflare R2 圖資上傳測試台
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 下層：分類快速導覽 */}
        <nav
          aria-label="主分類導覽"
          className="border-t border-[#E7E5E4]/80 bg-white/80"
        >
          <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 h-10 sm:h-11 flex items-center justify-between gap-6 overflow-x-auto no-scrollbar">
            <Suspense
              fallback={
                <div className="flex items-center gap-5 sm:gap-8 text-xs sm:text-[13px] whitespace-nowrap h-full">
                  {SECONDARY_LINKS.map((link) => (
                    <Link
                      key={link.id}
                      href={link.href}
                      className="inline-flex items-center h-full border-b-2 border-transparent text-[#57534E] tracking-wide"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              }
            >
              <SecondaryNavLinks />
            </Suspense>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-[#57534E] whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9A3412]" />
              14 天鑑賞期資金託管 · COA 真品保證 · 支援以租代買
            </span>
          </div>
        </nav>
      </header>

      {/* 購物車側邊抽屜 */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-[#FAF9F6] h-full shadow-2xl flex flex-col border-l border-[#E7E5E4]">
            <div className="px-6 py-5 bg-white border-b border-[#E7E5E4] flex items-center justify-between">
              <div>
                <h2 className="font-serif-gallery text-lg font-semibold text-[#1C1917]">
                  典藏購物袋
                </h2>
                <p className="text-xs text-[#57534E] mt-0.5">
                  全站交易享有 14 天鑑賞期資金託管保障
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="text-sm text-[#57534E] hover:text-[#1C1917] px-2 py-1 cursor-pointer"
              >
                關閉 ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E7E5E4] bg-white p-8 text-center space-y-3">
                  <p className="text-sm text-[#57534E]">
                    目前尚未加入任何典藏或租賃作品。
                  </p>
                  <Link
                    href="/explore"
                    onClick={() => setIsCartOpen(false)}
                    className="inline-block rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white hover:bg-[#9A3412] transition-colors"
                  >
                    前往探索畫廊
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.artwork_id}
                    className="flex gap-3.5 rounded-xl border border-[#E7E5E4] bg-white p-3.5"
                  >
                    <div className="h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-stone-100">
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
                          className="text-sm font-medium text-[#1C1917] hover:underline truncate"
                        >
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.artwork_id)}
                          className="text-xs text-[#57534E] hover:text-[#9A3412] shrink-0 cursor-pointer"
                        >
                          移除
                        </button>
                      </div>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {item.artistName}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="rounded bg-[#FAF9F6] border border-[#E7E5E4] px-2 py-0.5 text-[11px] text-[#57534E]">
                          {item.mode === "rent" ? "彈性月租方案" : "買斷 · 14天託管"}
                        </span>
                        <span className="font-semibold text-[#1C1917]">
                          {item.mode === "rent"
                            ? `${formatNTD(item.monthlyRent)} / 月`
                            : formatNTD(item.price)}
                        </span>
                      </div>
                      {item.shippingLabel && (
                        <p className="text-[11px] text-[#57534E] mt-1">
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
              <div className="p-6 bg-white border-t border-[#E7E5E4] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#57534E]">預估總計（含物流託管）</span>
                  <span className="font-semibold text-base text-[#1C1917]">
                    {formatNTD(cartSubtotal)}
                  </span>
                </div>
                <label className="flex items-start gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3 text-[11px] text-[#57534E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkoutAgreed}
                    onChange={(e) => setCheckoutAgreed(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[#9A3412] shrink-0"
                  />
                  <span className="leading-relaxed">
                    我已詳閱並同意{" "}
                    <Link
                      href="/policies/terms-of-service"
                      onClick={() => setIsCartOpen(false)}
                      className="text-[#9A3412] font-medium underline underline-offset-2"
                    >
                      使用者服務條款
                    </Link>{" "}
                    與{" "}
                    <Link
                      href="/policies/returns-and-claims"
                      onClick={() => setIsCartOpen(false)}
                      className="text-[#9A3412] font-medium underline underline-offset-2"
                    >
                      退換貨與理賠政策
                    </Link>{" "}
                    （含 14 天鑑賞期資金託管與一鏡到底開箱存證規定）。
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
                    className="block w-full text-center rounded-full bg-[#9A3412] py-3 text-sm font-medium text-white hover:bg-[#7C2D12] transition-colors"
                  >
                    前往銀行匯款託管結帳（保留 24H）
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full rounded-full bg-[#9A3412] py-3 text-sm font-medium text-white opacity-50 cursor-not-allowed"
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
