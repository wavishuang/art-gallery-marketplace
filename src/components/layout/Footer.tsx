import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#E7E5E4] bg-white text-[#57534E] mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-3 md:col-span-1">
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
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-[#1C1917] tracking-wider uppercase">
            探索與典藏
          </h3>
          <ul className="space-y-2">
            <li>
              <Link href="/exhibitions" className="hover:text-[#1C1917]">
                精選策展（線上／實體展）
              </Link>
            </li>
            <li>
              <Link href="/explore" className="hover:text-[#1C1917]">
                探索所有作品
              </Link>
            </li>
            <li>
              <Link href="/explore?rentable=1" className="hover:text-[#1C1917]">
                藝術租賃與年度換畫
              </Link>
            </li>
            <li>
              <Link
                href="/explore?source=Platform_Relist"
                className="hover:text-[#1C1917]"
              >
                藏家二級流通市集
              </Link>
            </li>
            <li>
              <Link
                href="/explore?status=In_Collection"
                className="hover:text-[#1C1917]"
              >
                永久典藏與流轉檔案
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-[#1C1917] tracking-wider uppercase">
            藏家與藝術家保障
          </h3>
          <ul className="space-y-2">
            <li>14 天鑑賞期資金託管 (Escrow)</li>
            <li>藝術家親簽真品保證書 (COA)</li>
            <li>防撞木箱與全額藝術品運輸險</li>
            <li>二級轉售 5%–10% 追續權版稅</li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <h3 className="font-semibold text-[#1C1917] tracking-wider uppercase">
            平台工具與開發狀態
          </h3>
          <ul className="space-y-2">
            <li>
              <Link href="/dashboard" className="hover:text-[#1C1917]">
                買家／藏家整合個人中心 (/dashboard)
              </Link>
            </li>
            <li>
              <Link href="/studio" className="hover:text-[#1C1917]">
                賣家工作台 (/studio)
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#1C1917]">
                Admin 審核與風控中心 (/admin)
              </Link>
            </li>
            <li>
              <Link href="/test-upload" className="hover:text-[#1C1917]">
                Cloudflare R2 圖資上傳中心
              </Link>
            </li>
            <li>
              <Link
                href="/artwork/ART-2026-00004"
                className="hover:text-[#1C1917]"
              >
                範例：出租中 48H 優先買斷
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E7E5E4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#78716C]">
          <p>© 2026 墨境畫廊 MOJING GALLERY · All Artworks Permanently Archived.</p>
          <p>Asian Contemporary Curatorial Storefront · Next.js + Prisma + R2</p>
        </div>
      </div>
    </footer>
  );
}
