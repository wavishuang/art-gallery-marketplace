import Link from "next/link";
import { getAllExhibitions } from "@/lib/exhibitions";
import { ExhibitionCard } from "@/components/exhibitions/ExhibitionCard";

export const dynamic = "force-dynamic";

export default async function ExhibitionsPage() {
  const exhibitions = await getAllExhibitions();

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        {/* 頁首策展標題 */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E7E5E4]">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#9A3412] font-medium">
              CURATED EXHIBITIONS · ONLINE & PHYSICAL
            </p>
            <h1 className="font-serif-gallery text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              精選策展與當期特展
            </h1>
            <p className="text-sm text-[#57534E] leading-relaxed">
              由亞洲當代策展團隊企劃的主題特展。支援純線上高畫質鑑賞，亦整合實體畫廊展館資訊、展期狀態與地圖導航，讓線上典藏與現場體驗無縫銜接。
            </p>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center justify-center rounded-full border border-[#1C1917] px-5 py-2.5 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors self-start md:self-auto"
          >
            探索全館作品 →
          </Link>
        </section>

        {/* 策展卡片網格 */}
        {exhibitions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E7E5E4] bg-white py-20 px-6 text-center space-y-3">
            <p className="font-serif-gallery text-lg text-[#1C1917]">
              目前尚無公開發佈之精選策展
            </p>
            <p className="text-xs text-[#57534E]">
              管理員可於 /admin 策展管理頁籤新增線上或虛實整合展覽。
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {exhibitions.map((exh) => (
              <ExhibitionCard key={exh.exhibition_id} exhibition={exh} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
