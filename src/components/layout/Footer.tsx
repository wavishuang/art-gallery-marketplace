import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#E7E5E4] bg-white text-[#57534E] mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#9A3412] text-[#FAF9F6] font-serif-gallery text-xs font-semibold">
              墨
            </span>
            <span className="font-serif-gallery text-base font-semibold tracking-[0.12em] text-[#1C1917]">
              墨境畫廊 MOJING
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#57534E]">
            亞洲當代商業畫廊開放平台，串聯原創藝術家直售、藏家透明二級流通、永久履歷存證與企業居家藝術租賃換畫。
          </p>
          <p className="text-[11px] leading-relaxed text-[#78716C] pt-1">
            14 天鑑賞期資金託管 (Escrow) · COA 親簽真品保證 · 防撞木箱與全額藝術品運輸險 · 二級轉售 8% 追續權版稅
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-[#1C1917] tracking-wider uppercase">
            探索與典藏
          </h3>
          <ul className="space-y-2">
            <li>
              <Link href="/exhibitions" className="hover:text-[#9A3412] transition-colors">
                精選策展（線上／實體展）
              </Link>
            </li>
            <li>
              <Link href="/explore" className="hover:text-[#9A3412] transition-colors">
                探索所有作品
              </Link>
            </li>
            <li>
              <Link href="/explore?rentable=1" className="hover:text-[#9A3412] transition-colors">
                藝術租賃與年度換畫
              </Link>
            </li>
            <li>
              <Link
                href="/explore?source=Platform_Relist"
                className="hover:text-[#9A3412] transition-colors"
              >
                藏家二級流通市集
              </Link>
            </li>
            <li>
              <Link
                href="/explore?status=In_Collection"
                className="hover:text-[#9A3412] transition-colors"
              >
                永久典藏與流轉檔案
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-[#1C1917] tracking-wider uppercase">
            法務合規與服務
          </h3>
          <ul className="space-y-2">
            <li>
              <Link
                href="/policies/returns-and-claims"
                className="hover:text-[#9A3412] transition-colors"
              >
                退換貨與理賠政策
              </Link>
            </li>
            <li>
              <Link
                href="/policies/terms-of-service"
                className="hover:text-[#9A3412] transition-colors"
              >
                使用者服務條款
              </Link>
            </li>
            <li>
              <Link
                href="/policies/privacy-policy"
                className="hover:text-[#9A3412] transition-colors"
              >
                隱私權政策
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="hover:text-[#9A3412] transition-colors"
              >
                聯絡我們
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-[#1C1917] tracking-wider uppercase">
            會員與平台入口
          </h3>
          <ul className="space-y-2">
            <li>
              <Link href="/dashboard" className="hover:text-[#9A3412] transition-colors">
                買家／藏家整合個人中心 (/dashboard)
              </Link>
            </li>
            <li>
              <Link href="/studio" className="hover:text-[#9A3412] transition-colors">
                賣家工作台 (/studio)
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#9A3412] transition-colors">
                Admin 審核與風控中心 (/admin)
              </Link>
            </li>
            <li>
              <Link href="/test-upload" className="hover:text-[#9A3412] transition-colors">
                Cloudflare R2 圖資上傳中心
              </Link>
            </li>
            <li>
              <Link
                href="/artwork/ART-2026-00004"
                className="hover:text-[#9A3412] transition-colors"
              >
                範例：出租中 48H 優先買斷
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E7E5E4] bg-[#FAF9F6]/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-[#78716C]">
          <p>© 2026 墨境畫廊 MOJING GALLERY · All Artworks Permanently Archived.</p>
          <nav
            aria-label="底部法務與服務導覽"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
          >
            <Link
              href="/policies/returns-and-claims"
              className="hover:text-[#1C1917] transition-colors"
            >
              退換貨與理賠政策
            </Link>
            <span aria-hidden="true" className="text-[#D6D3D1]">
              ·
            </span>
            <Link
              href="/policies/terms-of-service"
              className="hover:text-[#1C1917] transition-colors"
            >
              使用者服務條款
            </Link>
            <span aria-hidden="true" className="text-[#D6D3D1]">
              ·
            </span>
            <Link
              href="/policies/privacy-policy"
              className="hover:text-[#1C1917] transition-colors"
            >
              隱私權政策
            </Link>
            <span aria-hidden="true" className="text-[#D6D3D1]">
              ·
            </span>
            <Link
              href="/contact"
              className="hover:text-[#1C1917] transition-colors"
            >
              聯絡我們
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
