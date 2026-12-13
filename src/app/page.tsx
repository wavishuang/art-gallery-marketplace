import Link from "next/link";
import { HeroBanner } from "@/components/home/HeroBanner";
import { HomeGalleryShowcase } from "@/components/home/HomeGalleryShowcase";
import { ExhibitionCard } from "@/components/exhibitions/ExhibitionCard";
import {
  getAllArtworksForStorefront,
  getArtistsWithArtworkCounts,
} from "@/lib/artworks";
import { getAllExhibitions } from "@/lib/exhibitions";

export const dynamic = "force-dynamic";

const ARTIST_PORTRAITS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
];

const SERVICE_PROMISES = [
  {
    id: "artworks",
    title: "精選藝術作品",
    shortTitle: "探索作品",
    desc: "原創・限量・多元媒材",
    sub: "7 天鑑賞期履約託管",
    href: "/explore",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
        />
      </svg>
    ),
  },
  {
    id: "spatial",
    title: "空間藝術提案",
    shortTitle: "空間藝術",
    desc: "住宅・商空・公共空間",
    sub: "B2B 專案選畫",
    href: "/b2b-inquiry",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
        />
      </svg>
    ),
  },
  {
    id: "artists",
    title: "藝術家合作",
    shortTitle: "藝術家合作",
    desc: "展覽・聯名・設計整合",
    sub: "Art into Connection",
    href: "/#artists",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
        />
      </svg>
    ),
  },
  {
    id: "commission",
    title: "委託創作",
    shortTitle: "委託創作",
    desc: "個人收藏・空間訂製・企業典藏",
    sub: "Art Commission",
    href: "/b2b-inquiry?type=commission",
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
        />
      </svg>
    ),
  },
] as const;

const COLLAB_CARDS = [
  {
    title: "空間藝術提案",
    desc: "藝術配置・風格規劃",
    href: "/b2b-inquiry",
    icon: (
      <svg
        className="w-6 h-6 text-[#0B3D36]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 21h7.5V10.75M2.25 21h1.5m18 0h-18M2.25 9l4.5-1.636M18.75 3l-1.5.545m0 6.205l3 1m1.5.5l-1.5-.5M6.75 7.364V3h-3v18m3-13.636l10.5-3.819"
        />
      </svg>
    ),
  },
  {
    title: "委託創作",
    desc: "客製作品・專屬主題",
    href: "/b2b-inquiry?type=commission",
    icon: (
      <svg
        className="w-6 h-6 text-[#0B3D36]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42"
        />
      </svg>
    ),
  },
  {
    title: "企業與專案合作",
    desc: "展覽・典藏・品牌聯名",
    href: "/contact",
    icon: (
      <svg
        className="w-6 h-6 text-[#0B3D36]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0"
        />
      </svg>
    ),
  },
] as const;

const BRAND_PILLARS = [
  {
    num: "01",
    en: "Art into Space",
    zh: "讓藝術走進空間",
    badge: "B2B Trade · 空間選畫",
    badgeClass: "bg-[#2A5C6A]/10 text-[#2A5C6A] border-[#2A5C6A]/25",
    desc: "專為室內設計師、建築事務所、飯店與住宅軟裝打造。透過空間需求詢價單、高解析空間實景示意與策展顧問媒合，為每面牆找到恰如其分的視覺節奏。",
    ctaLabel: "提交空間專案詢價",
    ctaHref: "/b2b-inquiry",
    ctaClass:
      "text-[#2A5C6A] border-[#2A5C6A] hover:bg-[#2A5C6A] hover:text-[#F7F5EF]",
  },
  {
    num: "02",
    en: "Art into Life",
    zh: "讓藝術融入生活",
    badge: "MVP 直購 · 7 天託管",
    badgeClass: "bg-[#C63D2F]/10 text-[#C63D2F] border-[#C63D2F]/25",
    desc: "每件原創現貨標價透明、附雙語原創保證書（COA），搭配 7 天鑑賞期履約資金託管（Escrow）與標準化防護包材盒（S/M/L），安心開啟第一件原創收藏。",
    ctaLabel: "探索原創現貨作品",
    ctaHref: "/explore",
    ctaClass:
      "text-[#C63D2F] border-[#C63D2F] hover:bg-[#C63D2F] hover:text-[#F7F5EF]",
  },
  {
    num: "03",
    en: "Art into Connection",
    zh: "讓藝術家與收藏者建立連結",
    badge: "Commission · 風格委託",
    badgeClass: "bg-[#0B3D36]/10 text-[#0B3D36] border-[#0B3D36]/25",
    desc: "連結精選合作畫廊館藏與獨立創作者，提供一對一「藝術家風格委託（Art Commission）」需求媒合，並永久保存透明的二級典藏流通履歷。",
    ctaLabel: "洽詢藝術家風格委託",
    ctaHref: "/b2b-inquiry?type=commission",
    ctaClass:
      "text-[#0B3D36] border-[#0B3D36] hover:bg-[#0B3D36] hover:text-[#F7F5EF]",
  },
] as const;

export default async function HomePage() {
  const [artworks, artists, exhibitions] = await Promise.all([
    getAllArtworksForStorefront(),
    getArtistsWithArtworkCounts(),
    getAllExhibitions(),
  ]);

  const heroAndPromises = (
    <>
      {/* 1. 巨幅建築空間實景 Hero Banner */}
      <HeroBanner />

      {/* 2. 四大核心服務承諾橫幅（桌機與手機皆 4 欄清晰橫列） */}
      <section className="border-b border-[#DDDAD3] bg-white">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-5 sm:py-6">
          <div className="grid grid-cols-4 gap-2 sm:gap-6 divide-x divide-[#E8E6E1]">
            {SERVICE_PROMISES.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="group flex flex-col sm:flex-row items-center sm:items-center justify-center sm:justify-start gap-2 sm:gap-3.5 px-1 sm:pl-5 first:sm:pl-0 text-center sm:text-left"
              >
                <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#F7F5EF] border border-[#DDDAD3] text-[#0B3D36] group-hover:border-[#C63D2F] group-hover:text-[#C63D2F] transition-colors shrink-0">
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p className="font-serif-gallery text-xs sm:text-[15px] font-semibold text-[#0B3D36] group-hover:text-[#C63D2F] transition-colors truncate">
                    <span className="sm:hidden">{item.shortTitle}</span>
                    <span className="hidden sm:inline">{item.title}</span>
                  </p>
                  <p className="hidden sm:block text-[11px] text-[#5C6360] mt-0.5 truncate">
                    {item.desc}
                  </p>
                  <p className="hidden lg:block text-[10px] text-[#2A5C6A] font-medium mt-0.5">
                    {item.sub}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );

  return (
    <main className="bg-[#F7F5EF]">
      <HomeGalleryShowcase artworks={artworks} heroSlot={heroAndPromises}>
        {/* ==================== 3. 底部生態橫列：認選藝術家 ＋ 服務與合作 ＋ 加入 ARTINTO ==================== */}
        <section
          id="artists"
          className="border-t border-[#DDDAD3] bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-7 items-stretch">
              {/* 左欄（4 cols）：認選藝術家圓形頭像橫列 */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-5">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-5 w-1 rounded-full bg-[#C63D2F] shrink-0"
                  />
                  <h2 className="font-serif-gallery text-lg sm:text-xl font-semibold text-[#0B3D36]">
                    認選藝術家
                  </h2>
                  <span className="text-[11px] text-[#5C6360] truncate">
                    讓創作者的故事，走進你的生活
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-3 items-start">
                  {artists.slice(0, 3).map((artist, idx) => (
                    <Link
                      key={artist.artist_id}
                      href={`/explore?q=${encodeURIComponent(
                        artist.display_name.split(" ")[0]
                      )}`}
                      className="group flex flex-col items-center text-center gap-2"
                    >
                      <div className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full overflow-hidden border-2 border-[#DDDAD3] group-hover:border-[#C63D2F] bg-[#E8E6E1] transition-colors">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ARTIST_PORTRAITS[idx % ARTIST_PORTRAITS.length]}
                          alt={artist.display_name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 w-full">
                        <p className="text-xs font-semibold text-[#0B3D36] group-hover:text-[#C63D2F] transition-colors truncate">
                          {artist.display_name.split(" ")[0]}
                        </p>
                        <p className="text-[10px] text-[#5C6360] truncate font-tabular">
                          {artist.artworkCount} 件原創
                        </p>
                      </div>
                    </Link>
                  ))}

                  {/* 更多藝術家圓形按鈕 */}
                  <Link
                    href="/explore"
                    className="group flex flex-col items-center text-center gap-2"
                  >
                    <span className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full border border-dashed border-[#0B3D36]/40 bg-[#F7F5EF] group-hover:bg-[#0B3D36] group-hover:text-[#F7F5EF] text-[#0B3D36] flex flex-col items-center justify-center transition-colors">
                      <span className="text-sm leading-none">→</span>
                      <span className="text-[10px] font-medium mt-1">
                        更多藝術家
                      </span>
                    </span>
                    <span className="text-[10px] text-[#5C6360]">探索全覽</span>
                  </Link>
                </div>
              </div>

              {/* 中欄（5 cols）：服務與合作 3 格圖標卡 */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-5 w-1 rounded-full bg-[#2A5C6A] shrink-0"
                  />
                  <h2 className="font-serif-gallery text-lg sm:text-xl font-semibold text-[#0B3D36]">
                    服務與合作
                  </h2>
                  <span className="text-[11px] text-[#5C6360] truncate">
                    連結藝術與空間，創造更有故事的場域
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {COLLAB_CARDS.map((card) => (
                    <Link
                      key={card.title}
                      href={card.href}
                      className="group rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] hover:bg-white hover:border-[#0B3D36]/50 p-3.5 sm:p-4 flex flex-col items-center justify-between text-center gap-2.5 transition-all"
                    >
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#DDDAD3] group-hover:border-[#C63D2F]">
                        {card.icon}
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-xs sm:text-[13px] font-semibold text-[#0B3D36] group-hover:text-[#C63D2F] transition-colors">
                          {card.title}
                        </p>
                        <p className="text-[10px] text-[#5C6360] leading-snug">
                          {card.desc}
                        </p>
                      </div>
                      <span className="text-xs text-[#C63D2F] font-medium group-hover:translate-x-0.5 transition-transform">
                        →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* 右欄（3 cols）：深墨綠底「加入 ARTINTO」搭配筆觸肌理行動呼籲卡 */}
              <div className="lg:col-span-3 flex">
                <div className="relative w-full rounded-2xl overflow-hidden bg-[#0B3D36] text-[#F7F5EF] p-6 flex flex-col justify-between gap-5 border border-[#0B3D36]">
                  {/* 右側畫作肌理裝飾背景 */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80"
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0B3D36]/96 via-[#0B3D36]/82 to-[#0B3D36]/35" />

                  <div className="relative z-10 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#E8E6E1]/75">
                      JOIN THE GALLERY
                    </p>
                    <h3 className="font-serif-gallery text-xl font-semibold text-[#F7F5EF]">
                      加入 ARTINTO
                    </h3>
                    <p className="text-xs text-[#E8E6E1]/90 leading-relaxed">
                      收藏藝術・支持創作・參與美學生活
                    </p>
                  </div>

                  <div className="relative z-10">
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F7F5EF] px-5 py-2.5 text-xs font-semibold text-[#0B3D36] hover:bg-[#C63D2F] hover:text-[#F7F5EF] transition-colors"
                    >
                      <span>免費註冊會員 →</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 4. 品牌三大敘事支柱（Art into Space / Life / Connection） ==================== */}
        <section className="border-t border-[#DDDAD3] bg-[#F7F5EF]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
              <div className="space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#2A5C6A] font-semibold">
                  BRAND PILLARS · ARTINTO PHASE 1
                </p>
                <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#0B3D36]">
                  墨白朱青｜三大空間與典藏服務支柱
                </h2>
              </div>
              <Link
                href="/b2b-inquiry"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0B3D36] px-4 py-2 text-xs font-medium text-[#0B3D36] hover:bg-[#0B3D36] hover:text-[#F7F5EF] transition-colors self-start sm:self-auto"
              >
                設計師與建案專案通道 →
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {BRAND_PILLARS.map((pillar) => (
                <article
                  key={pillar.num}
                  className="rounded-2xl border border-[#DDDAD3] bg-white p-6 flex flex-col justify-between gap-5 hover:border-[#0B3D36]/40 transition-colors"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-gallery text-sm font-semibold tracking-[0.18em] text-[#0B3D36] font-tabular">
                        {pillar.num}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${pillar.badgeClass}`}
                      >
                        {pillar.badge}
                      </span>
                    </div>

                    <div className="border-b border-[#E8E6E1] pb-3 space-y-0.5">
                      <p className="font-serif-gallery italic text-xl font-medium text-[#0B3D36]">
                        {pillar.en}
                      </p>
                      <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
                        {pillar.zh}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-[13px] text-[#5C6360] leading-[1.75]">
                      {pillar.desc}
                    </p>
                  </div>

                  <Link
                    href={pillar.ctaHref}
                    className={`inline-flex items-center justify-center rounded-full border px-5 py-2.5 text-xs font-medium transition-colors ${pillar.ctaClass}`}
                  >
                    {pillar.ctaLabel} →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== 5. 當期精選策展（虛實整合實體展 & 線上導讀） ==================== */}
        {exhibitions.length > 0 && (
          <section className="border-t border-[#DDDAD3] bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
                <div className="space-y-1">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-semibold">
                    CURATED EXHIBITIONS · ONLINE &amp; PHYSICAL
                  </p>
                  <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#0B3D36]">
                    當期精選策展
                  </h2>
                </div>
                <Link
                  href="/exhibitions"
                  className="text-xs font-medium text-[#0B3D36] hover:text-[#C63D2F] transition-colors self-start sm:self-auto"
                >
                  檢視全部精選策展 →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {exhibitions.slice(0, 2).map((exh) => (
                  <ExhibitionCard key={exh.exhibition_id} exhibition={exh} />
                ))}
              </div>
            </div>
          </section>
        )}
      </HomeGalleryShowcase>
    </main>
  );
}
