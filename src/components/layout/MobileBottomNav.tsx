"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useStorefront } from "@/components/providers/StorefrontProvider";

/**
 * 手機版固定底部 5 格導覽列（還原《網站首頁_手機版》設計）
 * - 固定於手機螢幕底端（md:hidden），雲白毛玻璃底 ＋ 頂部 1px 暖石灰細框
 * - 5 個分頁：首頁、探索作品、我的收藏、購物車（現代朱砂 #C63D2F 徽章）、會員中心
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { watchlistIds, cartItems, setIsCartOpen } = useStorefront();

  const isWatchlistActive =
    pathname === "/explore" && searchParams.get("watchlist") === "1";
  const isHomeActive = pathname === "/";
  const isExploreActive = pathname === "/explore" && !isWatchlistActive;
  const isMemberActive =
    pathname.startsWith("/dashboard") || pathname.startsWith("/studio");

  return (
    <nav
      aria-label="手機底部主導覽列"
      className="md:hidden print:hidden fixed bottom-0 inset-x-0 z-40 bg-[#F7F5EF]/95 backdrop-blur-md border-t border-[#DDDAD3] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {/* 1. 首頁 */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isHomeActive
              ? "text-[#0B3D36]"
              : "text-[#5C6360] hover:text-[#0B3D36]"
          }`}
        >
          <svg
            className="w-5 h-5"
            fill={isHomeActive ? "currentColor" : "none"}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.7}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
            />
          </svg>
          <span>首頁</span>
        </Link>

        {/* 2. 探索作品 */}
        <Link
          href="/explore"
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isExploreActive
              ? "text-[#0B3D36]"
              : "text-[#5C6360] hover:text-[#0B3D36]"
          }`}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={isExploreActive ? 2.1 : 1.7}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
            />
          </svg>
          <span>探索作品</span>
        </Link>

        {/* 3. 我的收藏 */}
        <Link
          href="/explore?watchlist=1"
          className={`relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isWatchlistActive
              ? "text-[#C63D2F]"
              : "text-[#5C6360] hover:text-[#0B3D36]"
          }`}
        >
          <span className="relative">
            <svg
              className="w-5 h-5"
              fill={isWatchlistActive ? "currentColor" : "none"}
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
              <span className="absolute -top-1 -right-2 inline-flex min-w-[14px] h-3.5 items-center justify-center rounded-full bg-[#2A5C6A] px-1 text-[9px] font-semibold text-[#F7F5EF] font-tabular leading-none">
                {watchlistIds.length}
              </span>
            )}
          </span>
          <span>我的收藏</span>
        </Link>

        {/* 4. 購物車（右上角現代朱砂 #C63D2F 數量徽章） */}
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-[#5C6360] hover:text-[#0B3D36] transition-colors cursor-pointer"
        >
          <span className="relative">
            <svg
              className="w-5 h-5"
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
            <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-[16px] h-4 items-center justify-center rounded-full bg-[#C63D2F] px-1 text-[9px] font-semibold text-[#F7F5EF] font-tabular leading-none">
              {cartItems.length}
            </span>
          </span>
          <span>購物車</span>
        </button>

        {/* 5. 會員中心 */}
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
            isMemberActive
              ? "text-[#0B3D36]"
              : "text-[#5C6360] hover:text-[#0B3D36]"
          }`}
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={isMemberActive ? 2.1 : 1.7}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
            />
          </svg>
          <span>會員中心</span>
        </Link>
      </div>
    </nav>
  );
}
