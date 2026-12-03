import Link from "next/link";
import type { ReactNode } from "react";
import { PrintDocumentButton } from "./PrintDocumentButton";

export interface LegalSectionItem {
  id: string;
  number: string;
  title: string;
}

interface LegalDocumentLayoutProps {
  currentPath:
    | "/return-policy"
    | "/terms-of-service"
    | "/privacy-policy"
    | "/policies/returns-and-claims"
    | "/policies/terms-of-service"
    | "/policies/privacy-policy"
    | "/contact";
  documentCode: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated?: string;
  sections: LegalSectionItem[];
  calloutTitle: string;
  calloutBody: ReactNode;
  children: ReactNode;
}

const LEGAL_NAV_LINKS = [
  {
    href: "/return-policy" as const,
    aliases: [
      "/return-policy",
      "/policies/returns-and-claims",
    ] as readonly string[],
    label: "退換貨政策",
    en: "Return & Claims Policy",
  },
  {
    href: "/privacy-policy" as const,
    aliases: [
      "/privacy-policy",
      "/policies/privacy-policy",
    ] as readonly string[],
    label: "隱私權政策",
    en: "Privacy Policy",
  },
  {
    href: "/terms-of-service" as const,
    aliases: [
      "/terms-of-service",
      "/policies/terms-of-service",
    ] as readonly string[],
    label: "使用條款",
    en: "Terms of Service",
  },
  {
    href: "/contact" as const,
    aliases: ["/contact"] as readonly string[],
    label: "聯絡方式",
    en: "Contact & Advisory",
  },
];

export function LegalDocumentLayout({
  currentPath,
  documentCode,
  eyebrow,
  title,
  subtitle,
  lastUpdated = "2026 年 12 月",
  sections,
  calloutTitle,
  calloutBody,
  children,
}: LegalDocumentLayoutProps) {
  return (
    <div className="bg-[#FAF9F6] min-h-screen">
      {/* 頁首典雅文件標題區 */}
      <div className="border-b border-[#E7E5E4] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <nav
            aria-label="麵包屑導覽"
            className="print:hidden flex flex-wrap items-center gap-2 text-xs text-[#78716C] mb-5"
          >
            <Link href="/" className="hover:text-[#1C1917] transition-colors">
              首頁
            </Link>
            <span>/</span>
            <span>法務合規與服務中心</span>
            <span>/</span>
            <span className="text-[#1C1917] font-medium">{title}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9A3412]/10 border border-[#9A3412]/25 px-3 py-1 text-[11px] font-medium tracking-wider text-[#9A3412]">
                  {eyebrow}
                </span>
                <span className="font-mono text-[11px] text-[#78716C]">
                  {documentCode}
                </span>
              </div>

              <h1 className="font-serif-gallery text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1917]">
                {title}
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#57534E]">
                {subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-2.5 text-xs">
                <span className="text-[#78716C]">最後更新日期：</span>
                <span className="font-semibold text-[#1C1917]">{lastUpdated}</span>
              </div>
              <PrintDocumentButton />
            </div>
          </div>

          {/* 行動版快速章節導覽列 */}
          {sections.length > 0 && (
            <div className="lg:hidden print:hidden mt-6 pt-5 border-t border-[#E7E5E4]">
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#78716C] mb-2.5">
                章節快速跳轉
              </p>
              <div className="flex flex-wrap gap-2">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-1.5 text-xs text-[#57534E] hover:border-[#9A3412] hover:text-[#9A3412] transition-colors"
                  >
                    <span className="font-mono text-[10px] text-[#9A3412]">
                      {section.number}
                    </span>
                    <span>{section.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 主內容兩欄版面：左側目錄 + 右側正式條文 */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* 左側固定章節目錄與法務文件切換 */}
          <aside className="hidden lg:block lg:col-span-3 print:hidden sticky top-32 space-y-6">
            {sections.length > 0 && (
              <nav
                aria-label="本頁章節目錄"
                className="rounded-2xl border border-[#E7E5E4] bg-white p-5 space-y-3"
              >
                <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#78716C]">
                  章節快速目錄
                </p>
                <ol className="space-y-2 text-xs">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="group flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917] transition-colors"
                      >
                        <span className="font-mono text-[11px] text-[#9A3412] pt-0.5 shrink-0">
                          {section.number}
                        </span>
                        <span className="leading-snug group-hover:underline underline-offset-4">
                          {section.title}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="rounded-2xl border border-[#E7E5E4] bg-white p-5 space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#78716C]">
                法務合規與服務中心
              </p>
              <ul className="space-y-1.5 text-xs">
                {LEGAL_NAV_LINKS.map((item) => {
                  const isActive = item.aliases.includes(currentPath);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`block rounded-xl px-3 py-2.5 transition-colors ${
                          isActive
                            ? "bg-[#9A3412]/10 text-[#9A3412] font-semibold border border-[#9A3412]/25"
                            : "text-[#57534E] hover:bg-[#FAF9F6] hover:text-[#1C1917]"
                        }`}
                      >
                        <span className="block">{item.label}</span>
                        <span className="block text-[10px] opacity-75 mt-0.5">
                          {item.en}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E7E5E4] bg-[#1C1917] p-5 text-[#FAF9F6] space-y-2.5">
              <p className="font-serif-gallery text-sm font-semibold">
                需要條款釋疑或專人協助？
              </p>
              <p className="text-xs text-[#D6D3D1] leading-relaxed">
                若您對高單價典藏託管、開箱存證或企業租賃合約有任何疑問，歡迎直接聯繫法務與藝術顧問團隊。
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 rounded-full bg-[#9A3412] px-4 py-2 text-xs font-medium text-white hover:bg-[#7C2D12] transition-colors"
              >
                前往聯絡我們 →
              </Link>
            </div>
          </aside>

          {/* 右側正式法律條文閱讀區 */}
          <article className="lg:col-span-9 print:col-span-12 space-y-8 min-w-0">
            {/* 重點提示 Callout */}
            <div className="rounded-2xl border border-[#9A3412]/25 bg-white p-6 shadow-xs border-l-4 border-l-[#9A3412]">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#9A3412]/10 text-xs font-semibold text-[#9A3412]">
                  !
                </span>
                <div className="space-y-1.5 text-sm leading-relaxed text-[#57534E]">
                  <h2 className="font-serif-gallery text-base font-semibold text-[#1C1917]">
                    {calloutTitle}
                  </h2>
                  <div>{calloutBody}</div>
                </div>
              </div>
            </div>

            {/* 各章節內容 */}
            <div className="space-y-8">{children}</div>

            {/* 文件頁尾法務聲明 */}
            <div className="rounded-2xl border border-[#E7E5E4] bg-white p-6 text-xs text-[#57534E] space-y-2.5 leading-relaxed">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E5E4] pb-3">
                <span className="font-semibold text-[#1C1917]">
                  墨境畫廊 MOJING GALLERY · 營運合規與金流審查揭露
                </span>
                <span className="font-mono text-[11px] text-[#78716C]">
                  Effective {lastUpdated}
                </span>
              </div>
              <p>
                本文件依中華民國《消費者保護法》、《民法》、《個人資料保護法》及國際高端藝術品電商交易慣例訂定，並符合第三方金流機構（Stripe、藍新金流 NewebPay、綠界科技 ECPay）之高單價商品託管與風控審查要求。本平台保留因應法規修訂或服務升級更新條款之權利，重大變更將於生效日前 14 日於網站首頁與會員信箱公告。
              </p>
              <div className="print:hidden pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-[#1C1917] font-medium">
                <Link
                  href="/return-policy"
                  className="hover:text-[#9A3412] underline underline-offset-4"
                >
                  退換貨政策
                </Link>
                <Link
                  href="/privacy-policy"
                  className="hover:text-[#9A3412] underline underline-offset-4"
                >
                  隱私權政策
                </Link>
                <Link
                  href="/terms-of-service"
                  className="hover:text-[#9A3412] underline underline-offset-4"
                >
                  使用條款
                </Link>
                <Link
                  href="/contact"
                  className="hover:text-[#9A3412] underline underline-offset-4"
                >
                  聯絡方式
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
