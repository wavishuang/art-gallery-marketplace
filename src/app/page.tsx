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

const BRAND_PILLARS = [
  {
    num: "01",
    en: "Art into Space",
    zh: "讓藝術走進空間",
    badge: "B2B Trade · 空間選畫專案",
    badgeClass: "bg-[#2A5C6A]/10 text-[#2A5C6A] border-[#2A5C6A]/25",
    desc: "專為室內設計師、建築事務所、飯店與住宅軟裝打造。透過空間需求詢價單、高解析空間實景示意與策展顧問一對一媒合，為每面牆找到恰如其分的視覺節奏。",
    bullets: [
      "商業空間與建案公設軟裝選畫媒合",
      "上傳牆面照片／平面圖取得專屬空間選品單",
      "高解析空間比例實景示意協助提案",
    ],
    ctaLabel: "提交空間專案詢價",
    ctaHref: "/b2b-inquiry",
    ctaClass: "text-[#2A5C6A] border-[#2A5C6A] hover:bg-[#2A5C6A] hover:text-[#F7F5EF]",
  },
  {
    num: "02",
    en: "Art into Life",
    zh: "讓藝術融入生活",
    badge: "MVP 直購 · 透明履約託管",
    badgeClass: "bg-[#C63D2F]/10 text-[#C63D2F] border-[#C63D2F]/25",
    desc: "讓開啟第一件原創收藏不再遙遠。每件現貨原作標價透明、附雙語原創保證書，搭配 7 天鑑賞期履約資金託管（Escrow）與標準化防護包裝，安心走進日常起居。",
    bullets: [
      "原創現貨直購，公開透明標價結帳",
      "7 天鑑賞期履約資金託管與人工核帳保障",
      "雙重防偽保證與標準防護包材盒（S/M/L）",
    ],
    ctaLabel: "探索原創現貨作品",
    ctaHref: "/explore",
    ctaClass: "text-[#C63D2F] border-[#C63D2F] hover:bg-[#C63D2F] hover:text-[#F7F5EF]",
  },
  {
    num: "03",
    en: "Art into Connection",
    zh: "讓藝術家與收藏者建立連結",
    badge: "Curated & Commission · 風格委託",
    badgeClass: "bg-[#0B3D36]/10 text-[#0B3D36] border-[#0B3D36]/25",
    desc: "連結精選合作畫廊館藏與獨立創作者，並提供一對一「藝術家風格委託（Art Commission）」需求媒合，依空間尺寸、色調與光線量身創作專屬原作。",
    bullets: [
      "精選合作畫廊庫存與獨立藝術家原創展售",
      "藝術家風格委託（Art Commission）專屬媒合",
      "永久作品檔案與透明二級典藏流通履歷",
    ],
    ctaLabel: "洽詢藝術家風格委託",
    ctaHref: "/b2b-inquiry?type=commission",
    ctaClass: "text-[#0B3D36] border-[#0B3D36] hover:bg-[#0B3D36] hover:text-[#F7F5EF]",
  },
] as const;

const CURATED_SPACES = [
  {
    title: "水墨當代與留白",
    subtitle: "宣紙暈染、礦物顏料與靜謐空間語彙",
    href: "/explore?medium=水墨設色",
    image:
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900",
  },
  {
    title: "抽象肌理表現",
    subtitle: "厚塗畫作肌理、侘寂材質與當代張力",
    href: "/explore?q=抽象",
    image:
      "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=900",
  },
  {
    title: "靜物與自然光影",
    subtitle: "溫潤植物色階、海岸霧光與私宅起居",
    href: "/explore?q=花",
    image:
      "https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=900",
  },
  {
    title: "大尺幅空間焦點",
    subtitle: "寬幅 110cm 以上・商辦大廳與客廳主牆",
    href: "/explore?size=L",
    image:
      "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=900",
  },
];

const TRUST_PILLARS = [
  {
    num: "01",
    title: "雙語原創保證書（COA）",
    desc: "每件原創作品皆賦予永久唯一建檔編號（ART-2026-xxxxx）與中英雙語原創保證書，記錄媒材、尺寸與創作者簽署資訊。",
  },
  {
    num: "02",
    title: "7 天鑑賞期資金託管（Escrow）",
    desc: "收藏款項由墨白朱青 ARTINTO 專案帳戶履約託管，作品安全送達並於實際空間鑑賞滿 7 天確認無誤後，方完成撥付。",
  },
  {
    num: "03",
    title: "標準化防護包材盒（S/M/L）與藝術運輸險",
    desc: "依作品尺幅配置無酸緩衝標準防護包材盒（S / M / L）與裝箱影像存證，全程投保作品估值 100% 藝術運輸險。",
  },
  {
    num: "04",
    title: "藝術家風格委託（Art Commission）與二級流通履歷",
    desc: "支援依空間比例量身訂製藝術家風格委託，並完整保存每件作品的展覽、收藏與二級流通追續權履歷。",
  },
];

export default async function HomePage() {
  const [artworks, artists, exhibitions] = await Promise.all([
    getAllArtworksForStorefront(),
    getArtistsWithArtworkCounts(),
    getAllExhibitions(),
  ]);

  return (
    <main className="bg-[#F7F5EF]">
      <HomeGalleryShowcase artworks={artworks}>
        {/* 1. 品牌主視覺 Hero Banner */}
        <HeroBanner />

        {/* 2. 品牌三大敘事支柱（Art into Space / Life / Connection） */}
        <section className="border-b border-[#DDDAD3] bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
              <div className="space-y-2.5 max-w-2xl">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-semibold">
                  BRAND PILLARS · ARTINTO PHASE 1
                </p>
                <h2 className="font-serif-gallery text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#0B3D36] leading-snug">
                  墨白朱青三大策展與空間服務支柱
                </h2>
                <p className="text-sm text-[#5C6360] leading-relaxed">
                  從建築與室內軟裝的空間比例出發，連結原創作品、當代生活美學與創作者精神，打造理性透明、溫潤可親的空間藝術收藏體驗。
                </p>
              </div>
              <Link
                href="/b2b-inquiry"
                className="inline-flex items-center gap-2 rounded-full bg-[#2A5C6A] px-5 py-2.5 text-xs font-medium text-[#F7F5EF] hover:bg-[#204854] transition-colors self-start lg:self-auto shrink-0"
              >
                <span>設計師與建案專案通道（B2B）→</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              {BRAND_PILLARS.map((pillar) => (
                <article
                  key={pillar.num}
                  className="rounded-2xl border border-[#DDDAD3] bg-[#F7F5EF]/55 p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#0B3D36]/40 transition-colors"
                >
                  <div className="space-y-4">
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

                    <div className="space-y-1 border-b border-[#DDDAD3] pb-4">
                      <p className="font-serif-gallery italic text-xl sm:text-2xl font-medium text-[#0B3D36]">
                        {pillar.en}
                      </p>
                      <h3 className="font-serif-gallery text-lg font-semibold text-[#1E1E20]">
                        {pillar.zh}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-[#5C6360] leading-[1.75]">
                      {pillar.desc}
                    </p>

                    <ul className="space-y-2 pt-1 text-xs text-[#1E1E20]">
                      {pillar.bullets.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#C63D2F] shrink-0"
                          />
                          <span className="leading-relaxed">{point}</span>
                        </li>
                      ))}
                    </ul>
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

        {/* 3. 當期精選策展（虛實整合實體展 & 純線上特展） */}
        {exhibitions.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                  CURATED EXHIBITIONS · ONLINE &amp; PHYSICAL
                </p>
                <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#0B3D36] mt-1.5">
                  當期精選策展
                </h2>
                <p className="text-xs sm:text-sm text-[#5C6360] mt-1.5">
                  涵蓋實體展館同步展出與線上策展導讀，亦可預約私人鑑賞空間近距細賞畫作肌理。
                </p>
              </div>
              <Link
                href="/exhibitions"
                className="text-xs font-medium text-[#0B3D36] border-b border-[#0B3D36] pb-0.5 hover:text-[#C63D2F] hover:border-[#C63D2F] transition-colors self-start sm:self-auto"
              >
                檢視全部精選策展 →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {exhibitions.slice(0, 2).map((exh) => (
                <ExhibitionCard key={exh.exhibition_id} exhibition={exh} />
              ))}
            </div>
          </section>
        )}

        {/* 4. 依風格與空間快速探索入口 */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#2A5C6A] font-medium">
                CURATED SPATIAL DISCOVERY
              </p>
              <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#0B3D36] mt-1.5">
                為空間尋找合適的視覺節奏
              </h2>
            </div>
            <Link
              href="/explore"
              className="text-xs font-medium text-[#0B3D36] border-b border-[#0B3D36] pb-0.5 hover:text-[#C63D2F] hover:border-[#C63D2F] transition-colors self-start sm:self-auto"
            >
              開啟多維度策展篩選 →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CURATED_SPACES.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group relative rounded-xl overflow-hidden bg-white border border-[#DDDAD3] hover:border-[#0B3D36]/45 transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E8E6E1]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-serif-gallery text-base font-semibold text-[#0B3D36] group-hover:text-[#C63D2F] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5C6360] mt-1">{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </HomeGalleryShowcase>

      {/* 5. 合作藝術家名錄精選 */}
      <section id="artists" className="border-t border-[#DDDAD3] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                ARTISTS DIRECTORY &amp; COMMISSION
              </p>
              <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#0B3D36] mt-1.5">
                合作藝術家名錄
              </h2>
            </div>
            <Link
              href="/b2b-inquiry?type=commission"
              className="text-xs font-medium text-[#2A5C6A] border-b border-[#2A5C6A] pb-0.5 hover:text-[#C63D2F] hover:border-[#C63D2F] transition-colors self-start sm:self-auto"
            >
              洽詢藝術家風格委託（Art Commission）→
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {artists.map((artist) => (
              <Link
                key={artist.artist_id}
                href={`/explore?q=${encodeURIComponent(
                  artist.display_name.split(" ")[0]
                )}`}
                className="group rounded-xl border border-[#DDDAD3] bg-[#F7F5EF]/60 p-5 hover:bg-white hover:border-[#0B3D36]/40 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#5C6360]">
                      {artist.location ?? "亞洲當代"}
                    </span>
                    <span className="rounded-full bg-white border border-[#DDDAD3] px-2.5 py-0.5 text-[11px] text-[#0B3D36] font-tabular">
                      {artist.artworkCount} 件原創作品
                    </span>
                  </div>
                  <h3 className="font-serif-gallery text-lg font-semibold text-[#0B3D36] group-hover:text-[#C63D2F] transition-colors">
                    {artist.display_name}
                  </h3>
                  <p className="text-xs text-[#5C6360] leading-relaxed line-clamp-3">
                    {artist.bio}
                  </p>
                </div>
                {artist.artist_statement && (
                  <p className="text-[11px] italic text-[#5C6360] border-l-2 border-[#2A5C6A]/50 pl-3 line-clamp-2">
                    「{artist.artist_statement}」
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. 墨白朱青 ARTINTO 四大信任承諾區塊（深墨綠 #0B3D36 15% 視覺錨點） */}
      <section className="border-t border-[#DDDAD3] bg-[#0B3D36] text-[#F7F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#E8E6E1]/80 font-medium">
              COLLECTOR &amp; TRADE PROMISE
            </p>
            <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#F7F5EF] mt-2">
              墨白朱青｜四大典藏與履約信任承諾
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.num}
                className="border-t border-[#F7F5EF]/20 pt-5 space-y-2.5"
              >
                <span className="font-serif-gallery text-xs tracking-[0.2em] text-[#C63D2F] font-semibold">
                  {pillar.num}
                </span>
                <h3 className="font-serif-gallery text-base font-semibold text-[#F7F5EF]">
                  {pillar.title}
                </h3>
                <p className="text-xs text-[#E8E6E1]/85 leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
