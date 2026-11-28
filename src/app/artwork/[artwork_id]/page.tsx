import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllArtworksForStorefront,
  getArtworkDetailById,
} from "@/lib/artworks";
import { ArtworkVisualViewer } from "@/components/artwork/ArtworkVisualViewer";
import { ArtworkDecisionPanel } from "@/components/artwork/ArtworkDecisionPanel";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { formatDateZh, type ProvenanceDTO } from "@/types/artwork";

export const dynamic = "force-dynamic";

interface ArtworkPageProps {
  params: Promise<{ artwork_id: string }>;
}

const PROVENANCE_LABELS: Record<
  ProvenanceDTO["event_type"],
  { title: string; dotClass: string }
> = {
  Created_Listed: { title: "原作建檔與首度發表", dotClass: "bg-[#1C1917]" },
  Sold: { title: "完成交易與所有權移轉", dotClass: "bg-[#9A3412]" },
  Relisted: { title: "藏家一鍵再次展售", dotClass: "bg-[#B45309]" },
  Exhibited_via_Rental: { title: "企業／空間租賃公開展示", dotClass: "bg-[#57534E]" },
};

export default async function ArtworkDetailPage({ params }: ArtworkPageProps) {
  const { artwork_id } = await params;
  const [artwork, allArtworks] = await Promise.all([
    getArtworkDetailById(artwork_id),
    getAllArtworksForStorefront(),
  ]);

  if (!artwork) {
    notFound();
  }

  const listing = artwork.activeListing;
  const relatedArtworks = allArtworks
    .filter((a) => a.artwork_id !== artwork.artwork_id)
    .sort((a, b) => {
      const sameArtistA = a.artist_id && a.artist_id === artwork.artist_id ? 1 : 0;
      const sameArtistB = b.artist_id && b.artist_id === artwork.artist_id ? 1 : 0;
      return sameArtistB - sameArtistA;
    })
    .slice(0, 4);

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* 麵包屑導覽 */}
        <nav
          aria-label="麵包屑"
          className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-6"
        >
          <Link href="/" className="hover:text-[#1C1917]">
            首頁
          </Link>
          <span className="text-[#D6D3D1]">/</span>
          <Link href="/explore" className="hover:text-[#1C1917]">
            探索所有作品
          </Link>
          <span className="text-[#D6D3D1]">/</span>
          <span className="font-mono text-[#1C1917]">{artwork.artwork_id}</span>
        </nav>

        {/* 主內容雙欄：左側 58%（7/12）視覺與履歷 / 右側 42%（5/12）Sticky 決策面板 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* 左側：高清檢視、虛擬試掛、品況報告、創作理念與流轉履歷時間軸 */}
          <div className="lg:col-span-7 space-y-10">
            <ArtworkVisualViewer artwork={artwork} />

            {/* 創作理念與藝術家背景 */}
            <section className="rounded-2xl border border-[#E7E5E4] bg-white p-6 sm:p-8 space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
                  CURATORIAL NOTES & CONDITION
                </p>
                <h2 className="font-serif-gallery text-xl font-semibold text-[#1C1917] mt-1">
                  創作理念、品況報告與來源說明
                </h2>
              </div>

              {artwork.artist?.artist_statement && (
                <blockquote className="border-l-2 border-[#9A3412] pl-4 py-1 italic font-serif-gallery text-sm sm:text-base text-[#1C1917] leading-relaxed">
                  「{artwork.artist.artist_statement}」
                </blockquote>
              )}

              {artwork.artist?.bio && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#1C1917]">
                    藝術家簡介 · {artwork.artist.display_name}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {artwork.artist.bio}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E7E5E4]">
                <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E5E4] p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#1C1917]">
                    最新品況報告 (Condition Report)
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    {listing?.condition_report ??
                      "畫作保存狀態良好，出貨前皆會再次拍攝四邊護角與封箱存證照。"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E5E4] p-4 space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#1C1917]">
                    來源與流轉說明 (Provenance Note)
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    {listing?.provenance_note ??
                      "來源清晰並已登錄於墨境畫廊永久作品檔案系統。"}
                  </p>
                </div>
              </div>

              {/* 風格與色票標籤 */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {artwork.style_tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-[#FAF9F6] border border-[#E7E5E4] px-3 py-1 text-[11px] text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
                  >
                    #{tag}
                  </Link>
                ))}
                {artwork.subject_tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-[#FAF9F6] border border-[#E7E5E4] px-3 py-1 text-[11px] text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
                  >
                    #{tag}
                  </Link>
                ))}
                {artwork.dominant_colors.length > 0 && (
                  <div className="ml-auto flex items-center gap-1.5">
                    <span className="text-[11px] text-[#78716C]">主色調：</span>
                    {artwork.dominant_colors.map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="h-4 w-4 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 作品流轉與展示履歷時間軸 (Provenance_History) */}
            <section className="rounded-2xl border border-[#E7E5E4] bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
                    PERMANENT PROVENANCE TIMELINE
                  </p>
                  <h2 className="font-serif-gallery text-xl font-semibold text-[#1C1917] mt-1">
                    作品流轉與展示履歷時間軸
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-[#78716C]">
                  共 {artwork.provenance_history.length} 筆永久存證紀錄
                </span>
              </div>

              {artwork.provenance_history.length === 0 ? (
                <p className="text-xs text-[#57534E]">
                  此作品已建立永久檔案編號 {artwork.artwork_id}，歷次交易與展示紀錄將自動寫入此時間軸。
                </p>
              ) : (
                <ol className="relative border-l border-[#E7E5E4] ml-2.5 space-y-6">
                  {artwork.provenance_history.map((event) => {
                    const meta = PROVENANCE_LABELS[event.event_type];
                    return (
                      <li key={event.history_id} className="pl-6 relative">
                        <span
                          className={`absolute -left-[5.5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${meta.dotClass}`}
                        />
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono text-[#78716C]">
                            {formatDateZh(event.event_date)}
                          </span>
                          <span className="rounded bg-[#FAF9F6] border border-[#E7E5E4] px-2 py-0.5 text-[11px] font-medium text-[#1C1917]">
                            {meta.title}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#1C1917] mt-1">
                          {event.owner_display_label}
                        </p>
                        {event.note && (
                          <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                            {event.note}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </div>

          {/* 右側：Sticky 商業決策側欄 */}
          <div className="lg:col-span-5">
            <ArtworkDecisionPanel artwork={artwork} />
          </div>
        </div>

        {/* 延伸鑑賞推薦 */}
        <section className="mt-20 pt-12 border-t border-[#E7E5E4]">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A3412] font-medium">
                RELATED CURATION
              </p>
              <h2 className="font-serif-gallery text-2xl font-semibold text-[#1C1917] mt-1">
                延伸鑑賞典藏
              </h2>
            </div>
            <Link
              href="/explore"
              className="text-xs font-medium text-[#1C1917] border-b border-[#1C1917] pb-0.5 hover:text-[#9A3412] hover:border-[#9A3412]"
            >
              返回探索全部作品 →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedArtworks.map((item) => (
              <ArtworkCard key={item.artwork_id} artwork={item} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
