import Link from "next/link";
import { notFound } from "next/navigation";
import {
  buildGoogleMapsUrl,
  getExhibitionDetailById,
  getExhibitionPhase,
  getExhibitionPhaseMeta,
  hasDisplayablePhysicalInfo,
} from "@/lib/exhibitions";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { formatDateZh } from "@/types/artwork";

export const dynamic = "force-dynamic";

interface ExhibitionDetailPageProps {
  params: Promise<{ exhibition_id: string }>;
}

export default async function ExhibitionDetailPage({
  params,
}: ExhibitionDetailPageProps) {
  const { exhibition_id } = await params;
  const exhibition = await getExhibitionDetailById(exhibition_id);

  if (!exhibition) {
    notFound();
  }

  const showPhysicalCard = hasDisplayablePhysicalInfo(exhibition);
  const phase = showPhysicalCard
    ? getExhibitionPhase(exhibition.start_date, exhibition.end_date)
    : null;
  const phaseMeta = getExhibitionPhaseMeta(phase);
  const mapsUrl = showPhysicalCard
    ? buildGoogleMapsUrl(exhibition.venue_name, exhibition.venue_address)
    : null;

  const dateRangeLabel =
    exhibition.start_date || exhibition.end_date
      ? `${exhibition.start_date ? formatDateZh(exhibition.start_date) : "即日起"} – ${
          exhibition.end_date ? formatDateZh(exhibition.end_date) : "常設展出"
        }`
      : null;

  return (
    <main className="min-h-screen bg-[#F7F5EF]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* 麵包屑導覽 */}
        <nav
          aria-label="麵包屑"
          className="flex flex-wrap items-center gap-2 text-xs text-[#5C6360]"
        >
          <Link href="/" className="hover:text-[#1E1E20]">
            首頁
          </Link>
          <span className="text-[#D6D3D1]">/</span>
          <Link href="/exhibitions" className="hover:text-[#1E1E20]">
            精選策展
          </Link>
          <span className="text-[#D6D3D1]">/</span>
          <span className="font-mono text-[#1E1E20]">
            {exhibition.exhibition_id}
          </span>
        </nav>

        {/* 策展主視覺與論述 */}
        <section className="rounded-2xl border border-[#DDDAD3] bg-white overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto bg-[#E8E6E1]">
              {exhibition.cover_image_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={exhibition.cover_image_url}
                  alt={exhibition.title}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                {showPhysicalCard ? (
                  <span className="inline-flex items-center rounded-[4px] bg-[#C63D2F] px-3 py-1 text-xs font-medium tracking-wider text-[#F7F5EF] shadow-sm">
                    📍 實體展同步展出
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-[4px] bg-[#0B3D36]/85 px-3 py-1 text-xs font-medium tracking-wider text-[#F7F5EF]">
                    線上特展
                  </span>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                  {exhibition.curator_name ?? "墨白朱青 ARTINTO策展團隊"}
                </p>
                <h1 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1E1E20] leading-snug">
                  {exhibition.title}
                </h1>
                {exhibition.subtitle && (
                  <p className="text-sm text-[#5C6360] font-medium">
                    {exhibition.subtitle}
                  </p>
                )}
                {exhibition.description && (
                  <p className="text-xs sm:text-sm text-[#5C6360] leading-relaxed pt-2 border-t border-[#DDDAD3]">
                    {exhibition.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#DDDAD3] text-xs text-[#5C6360]">
                <span>共展出 {exhibition.artworkCount} 件精選原作</span>
                <span className="font-mono">{exhibition.exhibition_id}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 條件式渲染：實體展覽資訊卡（僅於有填寫實體資訊時呈現；純線上策展完全隱藏） */}
        {showPhysicalCard && (
          <section
            aria-label="實體展覽資訊卡"
            data-testid="physical-exhibition-card"
            className="rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 shadow-xs"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#DDDAD3]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-semibold">
                    EXHIBITION VENUE & HOURS
                  </span>
                  {phaseMeta && (
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${phaseMeta.cls}`}
                    >
                      {phaseMeta.label}
                    </span>
                  )}
                </div>
                <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20]">
                  實體展覽資訊（現場同步展出）
                </h2>
              </div>

              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B3D36] px-5 py-2.5 text-xs font-medium text-[#F7F5EF] hover:bg-[#C63D2F] transition-colors self-start lg:self-auto"
                >
                  🗺️ 開啟 Google Maps 導航
                </a>
              )}
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 text-xs">
              {exhibition.venue_name && (
                <div className="space-y-1">
                  <dt className="text-[11px] text-[#5C6360] uppercase tracking-wider">
                    展館 / 畫廊名稱
                  </dt>
                  <dd className="text-sm font-semibold text-[#1E1E20]">
                    {exhibition.venue_name}
                  </dd>
                </div>
              )}

              {exhibition.venue_address && (
                <div className="space-y-1">
                  <dt className="text-[11px] text-[#5C6360] uppercase tracking-wider">
                    實體展覽地址
                  </dt>
                  <dd className="text-sm text-[#1E1E20] leading-relaxed">
                    {exhibition.venue_address}
                  </dd>
                </div>
              )}

              {dateRangeLabel && (
                <div className="space-y-1">
                  <dt className="text-[11px] text-[#5C6360] uppercase tracking-wider">
                    實體展期
                  </dt>
                  <dd className="font-mono text-sm font-medium text-[#C63D2F]">
                    {dateRangeLabel}
                  </dd>
                </div>
              )}

              {(exhibition.opening_hours || exhibition.admission_info) && (
                <div className="space-y-1">
                  <dt className="text-[11px] text-[#5C6360] uppercase tracking-wider">
                    開放時間與參觀方式
                  </dt>
                  <dd className="text-xs text-[#1E1E20] space-y-1 leading-relaxed">
                    {exhibition.opening_hours && (
                      <p>{exhibition.opening_hours}</p>
                    )}
                    {exhibition.admission_info && (
                      <p className="text-[#5C6360]">
                        {exhibition.admission_info}
                      </p>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {/* 本檔參展精選作品 */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                EXHIBITED ARTWORKS
              </p>
              <h2 className="font-serif-gallery text-2xl font-semibold text-[#1E1E20] mt-1">
                本檔參展作品（{exhibition.artworks.length} 件）
              </h2>
            </div>
            <Link
              href="/exhibitions"
              className="text-xs font-medium text-[#1E1E20] border-b border-[#0B3D36] pb-0.5 hover:text-[#C63D2F] hover:border-[#C63D2F]"
            >
              ← 返回所有精選策展
            </Link>
          </div>

          {exhibition.artworks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-white p-12 text-center text-xs text-[#5C6360]">
              本檔策展作品正在布展排程中，歡迎先前往「探索所有作品」瀏覽全館典藏。
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {exhibition.artworks.map((aw) => (
                <ArtworkCard key={aw.artwork_id} artwork={aw} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
