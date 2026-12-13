import type { Metadata } from "next";
import Link from "next/link";
import { ContactFormClient } from "@/components/contact/ContactFormClient";
import { LegalDocumentLayout } from "@/components/legal/LegalDocumentLayout";

export const metadata: Metadata = {
  title: "聯絡我們與藝術顧問預約 | 墨白朱青 ARTINTO",
  description:
    "聯繫墨白朱青 ARTINTO 空間美學線上藝廊：7 天鑑賞期開箱存證協助、企業與商業空間軟裝選畫專案（B2B Trade Program）、藝術家風格委託（Art Commission）與私人展間預約。",
};

const SECTIONS = [
  { id: "inquiry-form", number: "01", title: "線上諮詢與藝術顧問預約表單" },
  { id: "service-channels", number: "02", title: "分流服務窗口與專屬信箱" },
  { id: "viewing-room", number: "03", title: "台北預約制鑑賞空間與營運據點" },
];

export default function ContactPage() {
  return (
    <LegalDocumentLayout
      currentPath="/contact"
      documentCode="DOC-SERVICE-04 · CONTACT & ADVISORY"
      eyebrow="藝術顧問與客服中心"
      title="聯絡我們與藝術顧問預約"
      subtitle="無論您需要 7 天鑑賞期履約託管與開箱存證協助、企業與住宅空間軟裝選畫專案、藝術家風格委託洽談，或希望預約台北私人展間親臨鑑賞原創作品，請透過以下分流表單或專屬信箱與我們聯繫。"
      lastUpdated="2026 年 12 月"
      sections={SECTIONS}
      calloutTitle="服務時效承諾（SLA）與急件指引"
      calloutBody={
        <p className="text-xs sm:text-sm leading-relaxed">
          一般營運與客服服務時間為{" "}
          <strong className="text-[#1E1E20]">週一至週五 10:00 – 18:30（國定假日除外）</strong>
          。凡涉及「運送途中損壞開箱存證」或「48 小時租戶優先買斷權（ROFR）」案件，系統將自動標記為高優先順序並於{" "}
          <strong className="text-[#C63D2F]">4 個工作小時內</strong>{" "}
          由專員回覆處置；您亦可隨時點擊頁面右下角「AI 藝術顧問」獲得即時挑畫與空間建議。
        </p>
      }
    >
      {/* 第一章：互動式聯絡與諮詢表單 */}
      <section
        id="inquiry-form"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 01</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            線上諮詢與藝術顧問預約表單
          </h2>
          <p className="text-xs sm:text-sm text-[#5C6360] mt-1.5">
            請選擇最符合您需求的諮詢類別，系統將自動生成案件編號並指派專責窗口跟進。
          </p>
        </div>

        <ContactFormClient />
      </section>

      {/* 第二章：分流服務窗口與營運資訊卡片 */}
      <section
        id="service-channels"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 02</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            分流服務窗口與專屬信箱
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-[#C63D2F]/10 border border-[#C63D2F]/25 px-2.5 py-0.5 text-[10px] font-semibold text-[#C63D2F]">
                客服與爭議處理
              </span>
              <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
                訂單、開箱存證與理賠專窗
              </h3>
              <p className="text-xs text-[#5C6360] leading-relaxed">
                處理 7 天鑑賞期履約託管退換貨、開箱錄影存證審核、藝術物流排程、金流託管釋放與個資權利申請。
              </p>
            </div>
            <div className="pt-3 border-t border-[#DDDAD3] space-y-1 text-xs">
              <a
                href="mailto:concierge@artinto.art"
                className="block font-mono font-semibold text-[#C63D2F] hover:underline break-all"
              >
                concierge@artinto.art
              </a>
              <p className="text-[#5C6360]">服務時間：週一至週五 10:00 – 18:30</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-[#2A5C6A] px-2.5 py-0.5 text-[10px] font-semibold text-[#F7F5EF]">
                B2B Trade Program
              </span>
              <h3 className="font-serif-gallery text-base font-semibold text-[#0B3D36]">
                企業空間軟裝與設計師專案
              </h3>
              <p className="text-xs text-[#5C6360] leading-relaxed">
                服務星級飯店、商辦大廳、建案公設與室內設計師，提供空間選畫媒合、高解析實景示意與專案報價。
              </p>
            </div>
            <div className="pt-3 border-t border-[#DDDAD3] space-y-1 text-xs">
              <a
                href="mailto:b2b@artinto.art"
                className="block font-mono font-semibold text-[#2A5C6A] hover:text-[#C63D2F] hover:underline break-all"
              >
                b2b@artinto.art
              </a>
              <p className="text-[#5C6360]">
                <Link href="/b2b-inquiry" className="text-[#2A5C6A] underline underline-offset-2">
                  前往專屬空間專案詢價表單 →
                </Link>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-[#E8E6E1] px-2.5 py-0.5 text-[10px] font-semibold text-[#0B3D36]">
                Curatorial &amp; Commission
              </span>
              <h3 className="font-serif-gallery text-base font-semibold text-[#0B3D36]">
                藝術家風格委託與畫廊合作
              </h3>
              <p className="text-xs text-[#5C6360] leading-relaxed">
                原創藝術家直售入駐、合作畫廊展售、藝術家風格委託（Art Commission）需求媒合與實體特展檔期提案。
              </p>
            </div>
            <div className="pt-3 border-t border-[#DDDAD3] space-y-1 text-xs">
              <a
                href="mailto:curatorial@artinto.art"
                className="block font-mono font-semibold text-[#0B3D36] hover:text-[#C63D2F] hover:underline break-all"
              >
                curatorial@artinto.art
              </a>
              <p className="text-[#5C6360]">受理中：2027 春夏策展檔期與藝術家風格委託</p>
            </div>
          </div>
        </div>
      </section>

      {/* 第三章：營運據點與預約制鑑賞空間資訊 */}
      <section
        id="viewing-room"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 03</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            營運據點與台北預約制鑑賞空間（Private Viewing Room）
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-[#C63D2F]">
                TAIPEI XINYI · 私人鑑賞空間
              </span>
              <span className="rounded-full bg-white border border-[#DDDAD3] px-2.5 py-0.5 text-[10px] text-[#5C6360]">
                完全預約制
              </span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              墨白朱青 ARTINTO・信義典藏展間（範本據點）
            </h3>
            <dl className="space-y-1.5 text-xs text-[#5C6360]">
              <div>
                <dt className="inline font-semibold text-[#1E1E20]">地址：</dt>
                <dd className="inline">
                  台北市信義區松仁路 100 號 14 樓（微風南山藝文商辦圈，實際門禁指引將於預約確認信提供）
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#1E1E20]">開放時段：</dt>
                <dd className="inline">週二至週六 11:00 – 19:00（需提前 2 個工作日預約）</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#1E1E20]">提供服務：</dt>
                <dd className="inline">
                  高單價原作近距鑑賞、自然光與美術館軌道燈模擬、專業藝術顧問一對一配置諮詢。
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-[#1E1E20]">
                TAIPEI NANGANG · 恆溫倉儲與裝裱中心
              </span>
              <span className="rounded-full bg-white border border-[#DDDAD3] px-2.5 py-0.5 text-[10px] text-[#5C6360]">
                營運總部／交件中心
              </span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              墨白朱青 ARTINTO・南港藝術品品檢與點交基地（範本據點）
            </h3>
            <dl className="space-y-1.5 text-xs text-[#5C6360]">
              <div>
                <dt className="inline font-semibold text-[#1E1E20]">地址：</dt>
                <dd className="inline">
                  台北市南港區經貿二路 188 號 5 樓（南港軟體園區藝文倉儲營運中心）
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#1E1E20]">開放時段：</dt>
                <dd className="inline">週一至週五 10:00 – 18:30（僅受理預約親送／委託鑑定與企業物流點交）</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#1E1E20]">提供服務：</dt>
                <dd className="inline">
                  二級轉售原作防掉包實品比對、無酸防撞木箱裝箱服務、年度換畫作品恆溫檢修保養。
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="rounded-xl border border-[#C63D2F]/25 bg-[#C63D2F]/[0.03] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5C6360]">
          <p className="leading-relaxed">
            <strong className="text-[#1E1E20]">預約鑑賞說明：</strong>
            為維護每件原創作品之恆溫保存條件並安排調度作品至展間，請於預計來訪日前至少{" "}
            <strong className="text-[#C63D2F]">48 小時</strong>{" "}
            透過上方表單填寫欲鑑賞之作品永久編號（Artwork_ID）及偏好時段。亦歡迎瀏覽最新{" "}
            <Link
              href="/exhibitions"
              className="text-[#C63D2F] font-medium underline underline-offset-4"
            >
              精選策展（線上／實體展）
            </Link>{" "}
            查詢免預約之公開展館檔期。
          </p>
        </div>
      </section>
    </LegalDocumentLayout>
  );
}
