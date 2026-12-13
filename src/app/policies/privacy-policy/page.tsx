import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocumentLayout } from "@/components/legal/LegalDocumentLayout";

export const metadata: Metadata = {
  title:
    "隱私權與資料保護政策 | 墨白朱青｜空間美學線上藝廊（Artinto｜Online Spatial Art Gallery）",
  description:
    "墨白朱青｜空間美學線上藝廊（Artinto）個人資料蒐集與 PCI-DSS 金流安全、賣家 KYC 加密保護、藏家流轉履歷匿名化機制、AI 藝術顧問與 Cloudflare R2 圖片儲存規範。",
};

const SECTIONS = [
  { id: "data-and-kyc", number: "01", title: "個人資料蒐集、金流安全與賣家 KYC 保護" },
  { id: "provenance-anonymity", number: "02", title: "藏家流轉履歷與互動匿名化機制" },
  { id: "ai-and-r2-storage", number: "03", title: "AI 服務與圖片儲存規範（Cloudflare R2）" },
  { id: "cookies-and-rights", number: "04", title: "Cookie 使用與用戶資料權利" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      currentPath="/policies/privacy-policy"
      documentCode="DOC-LEGAL-03 · PRIVACY & DATA PROTECTION"
      eyebrow="隱私權與資安合規"
      title="隱私權與資料保護政策"
      subtitle="墨白朱青｜空間美學線上藝廊（Artinto｜Online Spatial Art Gallery）高度重視藝術家、藏家與空間設計夥伴之個人隱私與資產機密。本政策詳述我們如何蒐集、加密儲存、去識別化呈現與保護您的個人資料、金流交易資訊及上傳圖片。"
      lastUpdated="2026 年 12 月"
      sections={SECTIONS}
      calloutTitle="隱私保護核心承諾"
      calloutBody={
        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li>
            <strong className="text-[#1E1E20]">零完整卡號儲存：</strong>
            所有信用卡託管與定期租賃扣款皆交由通過 PCI-DSS Level 1 認證之第三方金流處理，本平台絕不留存您的完整信用卡卡號或安全碼（CVV）。
          </li>
          <li>
            <strong className="text-[#1E1E20]">藏家身分嚴格匿名化：</strong>
            公開之作品流轉履歷與追蹤清單僅顯示城市與匿名標籤（如「台北私人藏家」），絕不對外洩露藏家真實姓名、電話或居家地址。
          </li>
          <li>
            <strong className="text-[#1E1E20]">AI 上傳照片不作商業轉售：</strong>
            您上傳至 AI 藝術顧問之空間照片與作品圖檔僅供視覺搭畫模擬、色票分析與品況存證使用，儲存於受保護之 Cloudflare R2 物件空間。
          </li>
        </ul>
      }
    >
      {/* 第一章：個人資料蒐集與賣家 KYC 保護 */}
      <section
        id="data-and-kyc"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 01</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            個人資料蒐集與賣家 KYC 保護
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          本平台依據中華民國《個人資料保護法》及國際資料保護原則，僅於提供藝術品交易、資金託管、專車物流、保險投保及法定洗錢防制（AML）所必要之範圍內蒐集以下資料：
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 space-y-2">
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              1. 會員註冊、訂單與藝術物流資料
            </h3>
            <p className="text-[#5C6360] leading-relaxed">
              包含姓名／機構名稱、電子郵件、聯絡電話、藝術專車收送地址、收件聯絡窗口與開立發票所需之統一編號或載具資訊。上述地址與電話僅於履約期間授權予簽約藝術物流與運輸保險單位使用。
            </p>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 space-y-2">
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              2. PCI-DSS 第三方金流託管扣款
            </h3>
            <p className="text-[#5C6360] leading-relaxed">
              銀行匯款託管、線上刷卡買斷、7 天鑑賞期履約託管（Escrow）與專案款項處理，均透過符合{" "}
              <strong className="text-[#1E1E20]">PCI-DSS 國際支付卡產業資料安全標準</strong>{" "}
              之合作金流機構（Stripe、藍新金流 NewebPay、綠界科技 ECPay）加密代幣化（Tokenization）處理，本平台伺服器{" "}
              <strong className="text-[#C63D2F]">絕不儲存您的完整卡號與安全碼</strong>。
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#DDDAD3] bg-white p-5 space-y-2 text-xs sm:text-sm border-l-4 border-l-[#1E1E20]">
          <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
            3. 賣家 KYC 實名證件與撥款銀行帳戶之加密儲存與用途限制
          </h3>
          <p className="text-[#5C6360] leading-relaxed">
            藝術家、畫廊及二級轉售賣家於提領款項前提交之身分證件影像、公司商業登記證明及收款銀行帳戶資訊，皆採用{" "}
            <strong className="text-[#1E1E20]">傳輸層 TLS 1.3 加密與靜態 AES-256 加密儲存</strong>
            ，並實施嚴格之權限隔離（僅限受權之風控與財務人員依稽核軌跡存取）。KYC 資料僅用於身分核驗、反洗錢法遵、扣繳憑單申報、追續權版稅撥付及贗品爭議司法協查，絕不揭露予任何買家或第三方行銷商。
          </p>
        </div>
      </section>

      {/* 第二章：藏家流轉履歷匿名化機制 */}
      <section
        id="provenance-anonymity"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 02</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            藏家流轉履歷匿名化機制
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          高端藝術品市場極為重視藏家隱私與居所安全。本平台在維護作品公開流轉公信力之同時，採取嚴格之預設匿名化（Privacy by Default）設計：
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 space-y-1.5">
            <p className="font-semibold text-[#1E1E20]">
              公開呈現資訊（僅限去識別化標籤）
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[#5C6360]">
              <li>
                作品流轉履歷（<code className="font-mono text-xs">Provenance_History</code>）：僅顯示年度與城市匿名標籤，例如{" "}
                <strong className="text-[#1E1E20]">「2026 · 台北私人藏家」</strong> 或{" "}
                <strong className="text-[#1E1E20]">「2026 · 東京企業典藏」</strong>。
              </li>
              <li>
                追蹤清單（Watchlist）與表達購買意願：僅彙整顯示匿名收藏關注人數或由平台代為轉達詢價意向。
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#C63D2F]/25 bg-[#C63D2F]/[0.03] p-4 space-y-1.5">
            <p className="font-semibold text-[#C63D2F]">
              絕不對外公開之機密欄位
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[#5C6360]">
              <li>藏家真實姓名、身分證字號或企業負責人個資。</li>
              <li>行動電話、個人電子郵件與任何形式之精確收件／懸掛地址。</li>
              <li>未經藏家主動公開同意之私下成交細項與個人資產清單。</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 第三章：AI 服務與圖片儲存規範 */}
      <section
        id="ai-and-r2-storage"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 03</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            AI 服務與圖片儲存規範（Cloudflare R2）
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          當您使用本平台內建之 AI 智慧服務時，所上傳之空間照片或畫作影像均遵循嚴格之用途限制與雲端安全規範：
        </p>

        <ul className="space-y-3 text-sm text-[#5C6360] leading-relaxed">
          <li className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4">
            <strong className="text-[#1E1E20] block mb-1">
              1. AI 線上藝術顧問（空間牆面照片）
            </strong>
            買家或企業客戶上傳之客廳、大廳或辦公室實景照片，僅用於即時分析牆面色調、採光條件與比例，以執行館藏作品匹配推薦及視覺掛畫模擬，
            <strong className="text-[#1E1E20]">不會公開顯示於網站前台</strong>
            ，亦不會用於未經授權之第三方廣告追蹤或商業轉售。
          </li>
          <li className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4">
            <strong className="text-[#1E1E20] block mb-1">
              2. AI 智慧上架助手（作品主圖與細節圖）
            </strong>
            賣家上傳之作品照片僅用於生成策展簡介建議、自動萃取主色票（Dominant Colors）、偵測筆觸特寫裁切框、品況建檔及防掉包比對存證。本平台嚴格遵守作品保真原則，絕不以生成式 AI 篡改畫作原貌。
          </li>
          <li className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4">
            <strong className="text-[#1E1E20] block mb-1">
              3. Cloudflare R2 安全物件儲存與生命週期管理
            </strong>
            所有作品高解析圖資、雙向裝箱／開箱存證影音與輔助圖片，皆加密儲存於{" "}
            <strong className="text-[#1E1E20]">Cloudflare R2 安全物件儲存空間</strong>
            。賣家與買家之裝箱／開箱存證檔案僅供交易期間爭議仲裁與保險理賠核對，嚴格限制外部未授權存取，且絕不對外販售或供作未經授權之商業資料集。
          </li>
        </ul>
      </section>

      {/* 第四章：Cookie 使用與用戶資料權利 */}
      <section
        id="cookies-and-rights"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 04</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            Cookie 使用與用戶資料權利
          </h2>
        </div>

        <div className="space-y-4 text-sm text-[#5C6360] leading-relaxed">
          <div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20] mb-1.5">
              一、Cookie 與本地儲存技術之運用
            </h3>
            <p>
              本平台使用必要功能性 Cookie 與瀏覽器本地儲存（LocalStorage），以維持會員登入工作階段、保存典藏購物袋與追蹤清單（Watchlist）狀態、記憶多維度探索篩選偏好，以及防範跨站請求偽造（CSRF）攻擊。您可透過瀏覽器設定停用非必要 Cookie，惟停用必要 Cookie 可能影響購物袋結帳與登入體驗。
            </p>
          </div>

          <div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20] mb-1.5">
              二、您的個人資料法定權利（查詢、更正、匯出與刪除）
            </h3>
            <p className="mb-2">
              依《個人資料保護法》第 3 條規定，您隨時可就本平台保有之個人資料行使以下權利：
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>查詢、請求閱覽或請求製給個人資料複製本（資料匯出）。</li>
              <li>請求補充或更正不正確之會員資料與聯絡方式。</li>
              <li>請求停止蒐集、處理、利用或申請刪除您的會員帳號與個人資料。</li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 text-xs leading-relaxed">
            <strong className="text-[#1E1E20]">法定保留例外說明與聯繫窗口：</strong>
            當您申請刪除帳號時，我們將於完成身分核對後 15 個工作日內移除您的可識別個人資料；惟依中華民國《商業會計法》、《稅捐稽徵法》與洗錢防制規定須法定保存之交易帳務憑證（保存 5–10 年），以及已完成完全去識別化處理之公開作品流轉履歷紀錄（<code className="font-mono">Provenance_History</code>），不在此限。如需行使資料權利，請來信{" "}
            <a
              href="mailto:concierge@artinto.art"
              className="text-[#C63D2F] font-medium underline underline-offset-4"
            >
              concierge@artinto.art
            </a>{" "}
            或透過{" "}
            <Link
              href="/contact"
              className="text-[#C63D2F] font-medium underline underline-offset-4"
            >
              聯絡我們表單
            </Link>{" "}
            提出申請。
          </div>
        </div>
      </section>
    </LegalDocumentLayout>
  );
}
