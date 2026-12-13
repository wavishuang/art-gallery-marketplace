import Link from "next/link";
import { ArtintoLogo } from "@/components/brand/ArtintoLogo";

const PHASE_2_ROADMAP = [
  {
    name: "1:1 WebAR 空間預覽",
    desc: "手機即時等比例預覽畫作掛於自家牆面",
  },
  {
    name: "AI 心境搜尋",
    desc: "依光線情緒與居家色調智慧媒合作品",
  },
  {
    name: "以租代買方案",
    desc: "先於空間試掛體驗，租金可折抵典藏買斷",
  },
  {
    name: "空間月付訂閱",
    desc: "企業商辦與私宅季／年度策展換畫計畫",
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-[#0B3D36] bg-[#0B3D36] text-[#E8E6E1] mt-16 sm:mt-24 pb-16 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* 品牌識別與核心定位（深墨綠底反白雲白 Logo） */}
        <div className="lg:col-span-4 space-y-4">
          <Link href="/" className="inline-block">
            <ArtintoLogo theme="dark" size="md" />
          </Link>
          <p className="font-serif-gallery text-sm font-medium text-[#F7F5EF]">
            在留白的日常裡，點亮一抹朱青。
            <span className="block text-xs italic text-[#E8E6E1]/75 mt-0.5">
              Art into quiet spaces.
            </span>
          </p>
          <p className="text-xs leading-relaxed text-[#E8E6E1]/80">
            墨白朱青 ARTINTO 空間美學線上藝廊，專注於 B2B 商業空間與住宅軟裝選畫、原創現貨直購、7 天鑑賞期履約託管（Escrow）與藝術家風格委託。
          </p>
          <div className="pt-1 space-y-1 text-xs font-mono">
            <p className="text-[#E8E6E1]/80">
              藏家顧問：
              <a
                href="mailto:concierge@artinto.art"
                className="text-[#F7F5EF] hover:text-[#C63D2F] transition-colors"
              >
                concierge@artinto.art
              </a>
            </p>
            <p className="text-[#E8E6E1]/80">
              空間專案：
              <a
                href="mailto:b2b@artinto.art"
                className="text-[#F7F5EF] hover:text-[#C63D2F] transition-colors"
              >
                b2b@artinto.art
              </a>
            </p>
            <p className="text-[#E8E6E1]/80">
              策展合作：
              <a
                href="mailto:curatorial@artinto.art"
                className="text-[#F7F5EF] hover:text-[#C63D2F] transition-colors"
              >
                curatorial@artinto.art
              </a>
            </p>
          </div>
        </div>

        {/* Phase 1 核心服務入口 */}
        <div className="lg:col-span-2 space-y-3 text-xs">
          <h3 className="font-semibold text-[#F7F5EF] tracking-wider">
            策展與空間服務
          </h3>
          <ul className="space-y-2.5 text-[#E8E6E1]/80">
            <li>
              <Link
                href="/explore"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                探索原創作品
              </Link>
            </li>
            <li>
              <Link
                href="/b2b-inquiry"
                className="text-[#F7F5EF] font-medium hover:text-[#C63D2F] transition-colors"
              >
                空間專案諮詢（For Trade / B2B）
              </Link>
            </li>
            <li>
              <Link
                href="/b2b-inquiry?type=commission"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                藝術家風格委託
              </Link>
            </li>
            <li>
              <Link
                href="/exhibitions"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                精選線上／實體策展
              </Link>
            </li>
            <li>
              <Link
                href="/explore?source=Platform_Relist"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                藏家二級流通履歷
              </Link>
            </li>
          </ul>
        </div>

        {/* 會員與法務合規 */}
        <div className="lg:col-span-3 space-y-3 text-xs">
          <h3 className="font-semibold text-[#F7F5EF] tracking-wider">
            典藏保障與法務中心
          </h3>
          <ul className="space-y-2.5 text-[#E8E6E1]/80">
            <li>
              <Link
                href="/dashboard"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                收藏家個人中心與訂單核帳
              </Link>
            </li>
            <li>
              <Link
                href="/studio"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                藝術家與畫廊上架工作台
              </Link>
            </li>
            <li>
              <Link
                href="/return-policy"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                退換貨政策（7 天鑑賞期履約託管）
              </Link>
            </li>
            <li>
              <Link
                href="/privacy-policy"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                隱私權政策
              </Link>
            </li>
            <li>
              <Link
                href="/terms-of-service"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                使用條款與版權聲明
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-[#F7F5EF] transition-colors"
              >
                聯絡我們與私人展間預約
              </Link>
            </li>
          </ul>
        </div>

        {/* Phase 2 即將推出 / 未來計畫預留欄位 */}
        <div className="lg:col-span-3 space-y-3 text-xs">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-[#F7F5EF] tracking-wider">
              Phase 2 即將推出
            </h3>
            <span className="rounded-full bg-[#2A5C6A] border border-[#F7F5EF]/20 px-2 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
              未來計畫
            </span>
          </div>
          <ul className="space-y-2.5">
            {PHASE_2_ROADMAP.map((item) => (
              <li
                key={item.name}
                className="rounded-lg border border-[#F7F5EF]/15 bg-[#F7F5EF]/[0.06] px-3 py-2"
              >
                <p className="font-medium text-[#F7F5EF] flex items-center justify-between gap-2">
                  <span>{item.name}</span>
                  <span className="text-[10px] text-[#E8E6E1]/70">規劃中</span>
                </p>
                <p className="text-[11px] text-[#E8E6E1]/75 mt-0.5 leading-snug">
                  {item.desc}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 底部版權列 */}
      <div className="border-t border-[#F7F5EF]/15 bg-[#082F29] text-[#E8E6E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px]">
          <p className="text-[#E8E6E1]/85">
            © 2026 ARTINTO｜墨白朱青 空間美學線上藝廊 · All Artworks Permanently Archived.
          </p>
          <nav
            aria-label="底部法務與服務導覽"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[#E8E6E1]/80"
          >
            <Link
              href="/b2b-inquiry"
              className="hover:text-[#F7F5EF] transition-colors"
            >
              空間專案諮詢
            </Link>
            <span aria-hidden="true" className="text-[#2A5C6A]">
              ·
            </span>
            <Link
              href="/return-policy"
              className="hover:text-[#F7F5EF] transition-colors"
            >
              退換貨政策
            </Link>
            <span aria-hidden="true" className="text-[#2A5C6A]">
              ·
            </span>
            <Link
              href="/privacy-policy"
              className="hover:text-[#F7F5EF] transition-colors"
            >
              隱私權政策
            </Link>
            <span aria-hidden="true" className="text-[#2A5C6A]">
              ·
            </span>
            <Link
              href="/terms-of-service"
              className="hover:text-[#F7F5EF] transition-colors"
            >
              使用條款
            </Link>
            <span aria-hidden="true" className="text-[#2A5C6A]">
              ·
            </span>
            <Link
              href="/contact"
              className="hover:text-[#F7F5EF] transition-colors"
            >
              聯絡我們
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
