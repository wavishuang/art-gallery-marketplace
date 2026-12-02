import Link from "next/link";
import {
  getExhibitionPhase,
  getExhibitionPhaseMeta,
  hasDisplayablePhysicalInfo,
  type ExhibitionDTO,
} from "@/lib/exhibitions";
import { formatDateZh } from "@/types/artwork";

interface ExhibitionCardProps {
  exhibition: ExhibitionDTO;
}

export function ExhibitionCard({ exhibition }: ExhibitionCardProps) {
  const showPhysical = hasDisplayablePhysicalInfo(exhibition);
  const phase = showPhysical
    ? getExhibitionPhase(exhibition.start_date, exhibition.end_date)
    : null;
  const phaseMeta = getExhibitionPhaseMeta(phase);

  const dateRange =
    exhibition.start_date || exhibition.end_date
      ? `${exhibition.start_date ? formatDateZh(exhibition.start_date) : "即日起"} – ${
          exhibition.end_date ? formatDateZh(exhibition.end_date) : "常設展出"
        }`
      : null;

  return (
    <Link
      href={`/exhibitions/${exhibition.exhibition_id}`}
      className="group flex flex-col rounded-2xl border border-[#E7E5E4] bg-white overflow-hidden transition-all duration-300 hover:border-[#1C1917]/35 hover:shadow-[0_14px_36px_rgba(28,25,23,0.07)]"
    >
      {/* 主視覺圖片與東方印章式展訊標籤 */}
      <div className="relative aspect-[16/10] w-full bg-[#F5F3EE] overflow-hidden">
        {exhibition.cover_image_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={exhibition.cover_image_url}
            alt={exhibition.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-xs text-[#78716C]">
            尚無主視覺
          </div>
        )}

        {/* 左上角東方印章風格標籤：實體展同步展出 vs 線上特展 */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
          {showPhysical ? (
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#9A3412] px-2.5 py-1 text-[11px] font-medium tracking-wider text-[#FAF9F6] shadow-sm border border-white/15">
              📍 實體展同步展出
            </span>
          ) : (
            <span className="inline-flex items-center rounded-[4px] bg-[#1C1917]/85 backdrop-blur-sm px-2.5 py-1 text-[11px] font-medium tracking-wider text-[#FAF9F6]">
              線上特展
            </span>
          )}

          {phaseMeta && (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-sm ${phaseMeta.cls}`}
            >
              {phaseMeta.label}
            </span>
          )}
        </div>

        {/* 右下角參展件數 */}
        <span className="absolute bottom-3 right-3 rounded-full bg-white/90 backdrop-blur-sm border border-[#E7E5E4] px-2.5 py-0.5 text-[11px] font-medium text-[#1C1917]">
          精選 {exhibition.artworkCount} 件作品
        </span>
      </div>

      {/* 策展文案與實體展期摘要 */}
      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#78716C]">
            <span className="truncate">
              {exhibition.curator_name ?? "墨境畫廊策展團隊"}
            </span>
            <span className="font-mono shrink-0">
              {exhibition.exhibition_id}
            </span>
          </div>

          <h3 className="font-serif-gallery text-lg sm:text-xl font-semibold text-[#1C1917] leading-snug group-hover:text-[#9A3412] transition-colors">
            {exhibition.title}
          </h3>

          {exhibition.subtitle && (
            <p className="text-xs text-[#57534E] leading-relaxed line-clamp-2">
              {exhibition.subtitle}
            </p>
          )}
        </div>

        <div className="pt-3.5 border-t border-[#E7E5E4]/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          {showPhysical ? (
            <div className="min-w-0 space-y-0.5">
              {exhibition.venue_name && (
                <p className="font-medium text-[#1C1917] truncate">
                  {exhibition.venue_name}
                </p>
              )}
              {dateRange && (
                <p className="font-mono text-[11px] text-[#9A3412]">
                  展期：{dateRange}
                </p>
              )}
            </div>
          ) : (
            <p className="text-[11px] text-[#57534E]">
              24 小時線上展廳 · 支援 2.5× 放大鏡與虛擬試掛
            </p>
          )}

          <span className="text-xs font-medium text-[#9A3412] group-hover:translate-x-0.5 transition-transform shrink-0">
            進入展廳 →
          </span>
        </div>
      </div>
    </Link>
  );
}
