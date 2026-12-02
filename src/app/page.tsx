import Link from "next/link";
import { HeroBanner } from "@/components/home/HeroBanner";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { ExhibitionCard } from "@/components/exhibitions/ExhibitionCard";
import {
  getAllArtworksForStorefront,
  getArtistsWithArtworkCounts,
} from "@/lib/artworks";
import { getAllExhibitions } from "@/lib/exhibitions";

export const dynamic = "force-dynamic";

const CURATED_SPACES = [
  {
    title: "水墨當代",
    subtitle: "宣紙暈染、礦物顏料與東方留白",
    href: "/explore?medium=水墨設色",
    image:
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900",
  },
  {
    title: "抽象表現",
    subtitle: "厚塗肌理、侘寂材質與當代張力",
    href: "/explore?q=抽象",
    image:
      "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=900",
  },
  {
    title: "東方靜物與自然",
    subtitle: "花卉色彩、海岸霧光與溫潤居家",
    href: "/explore?q=花",
    image:
      "https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=900",
  },
  {
    title: "大尺寸客廳主牆",
    subtitle: "寬幅 110cm 以上・空間焦點與商辦首選",
    href: "/explore?size=L",
    image:
      "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=900",
  },
];

const TRUST_PILLARS = [
  {
    num: "01",
    title: "藝術家親簽真品保證 (COA)",
    desc: "每件作品賦予永久唯一編號（ART-2026-xxxxx）與獨立 COA 真品保證書，並永久保存歷次流轉與展示履歷。",
  },
  {
    num: "02",
    title: "14 天鑑賞期資金託管",
    desc: "買家款項由平台託管，作品安全抵達並於居家空間實際試掛滿 14 天確認無誤後，方撥款予賣家。",
  },
  {
    num: "03",
    title: "防撞木箱全額藝術運輸險",
    desc: "搭配專業藝術物流與裝箱前防弊存證影像紀錄，全程投保作品估值 100% 藝術品運輸險。",
  },
  {
    num: "04",
    title: "二級轉售藝術家追續權版稅",
    desc: "藏家透過「一鍵再次展售」進入二級流通成交時，系統自動提撥 5%–10% 版稅回饋原創藝術家，打造永續生態。",
  },
];

export default async function HomePage() {
  const [artworks, artists, exhibitions] = await Promise.all([
    getAllArtworksForStorefront(),
    getArtistsWithArtworkCounts(),
    getAllExhibitions(),
  ]);

  const weeklyAvailable = artworks
    .filter((a) => a.current_status === "Available")
    .slice(0, 4);

  const popularTracked = [...artworks]
    .sort((a, b) => b.watchlistCount - a.watchlistCount)
    .slice(0, 4);

  return (
    <main>
      {/* 1. 策展人巨幅主視覺 */}
      <HeroBanner />

      {/* 1.5 當期精選策展（虛實整合實體展 & 純線上特展） */}
      {exhibitions.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
                CURATED EXHIBITIONS · ONLINE & PHYSICAL
              </p>
              <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1.5">
                當期精選策展
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1.5">
                涵蓋台北實體畫廊同步展出特展與純線上策展，線上鑑賞亦可預約現場導覽。
              </p>
            </div>
            <Link
              href="/exhibitions"
              className="text-xs font-medium text-[#1C1917] border-b border-[#1C1917] pb-0.5 hover:text-[#9A3412] hover:border-[#9A3412] transition-colors self-start sm:self-auto"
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

      {/* 2. 依風格與空間快速探索入口 */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
              CURATED DISCOVERY
            </p>
            <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1.5">
              依風格與空間快速探索
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-medium text-[#1C1917] border-b border-[#1C1917] pb-0.5 hover:text-[#9A3412] hover:border-[#9A3412] transition-colors self-start sm:self-auto"
          >
            開啟多維度篩選器 →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CURATED_SPACES.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group relative rounded-xl overflow-hidden bg-white border border-[#E7E5E4] hover:border-[#1C1917]/40 transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-serif-gallery text-base font-semibold text-[#1C1917] group-hover:text-[#9A3412] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-[#57534E] mt-1">{item.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. 本週新上架精選 */}
      <section className="border-t border-[#E7E5E4] bg-white/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
                NEW ARRIVALS · AVAILABLE NOW
              </p>
              <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1.5">
                本週新上架精選
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1.5">
                涵蓋原創藝術家直售、簽約畫廊限量版畫與藏家二級釋出，全數附帶完整來源紀錄。
              </p>
            </div>
            <Link
              href="/explore?status=Available"
              className="text-xs font-medium text-[#1C1917] border-b border-[#1C1917] pb-0.5 hover:text-[#9A3412] hover:border-[#9A3412] transition-colors self-start sm:self-auto"
            >
              檢視全部可購買作品 →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {weeklyAvailable.map((artwork) => (
              <ArtworkCard key={artwork.artwork_id} artwork={artwork} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. 高人氣追蹤典藏榜 */}
      <section className="border-t border-[#E7E5E4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
                MOST WATCHED · PERMANENT ARCHIVE
              </p>
              <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1.5">
                高人氣追蹤典藏榜
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1.5">
                即使作品處於出租中或已進入私人藏家收藏庫，您仍可追蹤永久檔案，第一時間接收歸還或再次展售通知。
              </p>
            </div>
            <Link
              href="/explore"
              className="text-xs font-medium text-[#1C1917] border-b border-[#1C1917] pb-0.5 hover:text-[#9A3412] hover:border-[#9A3412] transition-colors self-start sm:self-auto"
            >
              探索全部 10 件典藏 →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularTracked.map((artwork) => (
              <ArtworkCard key={artwork.artwork_id} artwork={artwork} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. 亞洲藝術家名錄精選 */}
      <section id="artists" className="border-t border-[#E7E5E4] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="mb-10">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
              ARTISTS DIRECTORY
            </p>
            <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1.5">
              亞洲藝術家名錄
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {artists.map((artist) => (
              <Link
                key={artist.artist_id}
                href={`/explore?q=${encodeURIComponent(
                  artist.display_name.split(" ")[0]
                )}`}
                className="group rounded-xl border border-[#E7E5E4] bg-[#FAF9F6]/60 p-5 hover:bg-white hover:border-[#1C1917]/40 transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#57534E]">
                      {artist.location ?? "亞洲當代"}
                    </span>
                    <span className="rounded-full bg-white border border-[#E7E5E4] px-2.5 py-0.5 text-[11px] text-[#1C1917]">
                      {artist.artworkCount} 件建檔作品
                    </span>
                  </div>
                  <h3 className="font-serif-gallery text-lg font-semibold text-[#1C1917] group-hover:text-[#9A3412] transition-colors">
                    {artist.display_name}
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3">
                    {artist.bio}
                  </p>
                </div>
                {artist.artist_statement && (
                  <p className="text-[11px] italic text-[#78716C] border-l-2 border-[#9A3412]/40 pl-3 line-clamp-2">
                    「{artist.artist_statement}」
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. 亞洲畫廊四大信任承諾區塊 */}
      <section className="border-t border-[#E7E5E4] bg-[#1C1917] text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-[11px] uppercase tracking-[0.24em] text-amber-400 font-medium">
              COLLECTOR PROMISE
            </p>
            <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold mt-2">
              亞洲當代畫廊四大信任承諾
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.num}
                className="border-t border-stone-700 pt-5 space-y-2.5"
              >
                <span className="font-serif-gallery text-xs tracking-[0.2em] text-amber-400">
                  {pillar.num}
                </span>
                <h3 className="font-serif-gallery text-base font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="text-xs text-stone-300 leading-relaxed">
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
