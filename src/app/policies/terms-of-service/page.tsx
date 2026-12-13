import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocumentLayout } from "@/components/legal/LegalDocumentLayout";

export const metadata: Metadata = {
  title:
    "使用者服務條款 | 墨白朱青｜空間美學線上藝廊（Artinto｜Online Spatial Art Gallery）",
  description:
    "墨白朱青（ARTINTO）雙軌賣家生態與 KYC 實名規範、作品永久數位身分證（Artwork_ID）、7 天鑑賞期履約託管（Escrow）與二級轉售 8% 追續權版稅分潤條款。",
};

const SECTIONS = [
  { id: "seller-ecosystem", number: "01", title: "雙軌賣家生態與 KYC 身分規範" },
  { id: "permanent-provenance", number: "02", title: "作品永久數位身分證與二級流通" },
  { id: "escrow-royalties", number: "03", title: "資金託管與追續權版稅分潤機制" },
  { id: "rental-rofr", number: "04", title: "藝術租賃、以租代買與 48H ROFR" },
  { id: "ip-jurisdiction", number: "05", title: "智慧財產權、違約處置與準據法" },
];

export default function TermsOfServicePage() {
  return (
    <LegalDocumentLayout
      currentPath="/policies/terms-of-service"
      documentCode="DOC-LEGAL-02 · TERMS OF SERVICE"
      eyebrow="平台服務契約"
      title="使用者服務條款"
      subtitle="歡迎使用墨白朱青｜空間美學線上藝廊（Artinto｜Online Spatial Art Gallery，以下稱「本平台」）。當您註冊會員、購買典藏、提交空間專案詢價或上架展售作品時，即視為您已詳閱、瞭解並同意受本條款及相關政策之約束。"
      lastUpdated="2026 年 12 月"
      sections={SECTIONS}
      calloutTitle="關鍵商業規則一覽（透明費率與創作者永續生態）"
      calloutBody={
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3">
            <p className="text-[#5C6360]">一級原創直售分潤</p>
            <p className="font-semibold text-[#1E1E20] mt-0.5">
              平台 30% · 藝術家實拿 70%
            </p>
          </div>
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3">
            <p className="text-[#5C6360]">平台內二級轉售分潤</p>
            <p className="font-semibold text-[#C63D2F] mt-0.5">
              平台 15% · 原創追續權版稅 8%
            </p>
          </div>
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3">
            <p className="text-[#5C6360]">租賃與優先權保障</p>
            <p className="font-semibold text-[#1E1E20] mt-0.5">
              租金折抵 50%–100% · 48H ROFR
            </p>
          </div>
        </div>
      }
    >
      {/* 第一章：雙軌賣家生態與身分規範 */}
      <section
        id="seller-ecosystem"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 01</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            雙軌賣家生態與身分規範
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          本平台建構兼顧一級創作發行與二級透明流通之雙軌藝術市場，所有賣家均依其合法身分與作品來源明確標示於作品詳情頁：
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 space-y-2">
            <span className="inline-block rounded-full bg-[#0B3D36] px-2.5 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
              Artist · 一級創作者
            </span>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              藝術家直售
            </h3>
            <p className="text-xs text-[#5C6360] leading-relaxed">
              由原創藝術家本人（或其授權工作室）直接建檔與出貨。作品享有首發親簽 COA 認證，並永久綁定創作者帳戶以接收未來所有二級轉售之追續權版稅。
            </p>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 space-y-2">
            <span className="inline-block rounded-full bg-stone-700 px-2.5 py-0.5 text-[10px] font-medium text-white">
              Gallery / Dealer · 機構合作
            </span>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              簽約畫廊與經紀機構
            </h3>
            <p className="text-xs text-[#5C6360] leading-relaxed">
              具合法商業登記之藝廊、策展單位或經紀公司，代理一級或二級代理作品上架。須檢附藝術家經紀授權書或合法取得憑證供本平台審查。
            </p>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 space-y-2">
            <span className="inline-block rounded-full bg-[#C63D2F] px-2.5 py-0.5 text-[10px] font-medium text-white">
              Collector · 二級轉售
            </span>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              私人藏家轉售
            </h3>
            <p className="text-xs text-[#5C6360] leading-relaxed">
              包含「本平台購入之一鍵轉售（Platform Relist）」及「外部既有藏品委託上架（External Consignment）」。二級作品須通過本平台品況比對與防掉包審核後方得公開販售。
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#C63D2F]/25 bg-[#C63D2F]/[0.03] p-5 space-y-2 text-xs sm:text-sm text-[#5C6360] leading-relaxed">
          <p className="font-semibold text-[#1E1E20]">
            強制實名驗證（KYC）與原創／所有權聲明
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              所有身分之賣家（含個人藝術家、畫廊法人及轉售藏家）於{" "}
              <strong className="text-[#1E1E20]">申請提領交易款項或版稅撥款前，均須強制完成 KYC 實名驗證</strong>
              （檢附有效政府核發身分證件或公司登記文件及本人／法人同名銀行帳戶）。
            </li>
            <li>
              賣家於每次上架作品時，均須勾選並簽署具有法律效力之「原創著作權與合法完整所有權聲明」，擔保作品絕非贗品、臨摹侵權物、贓物或具權利瑕疵之抵押品；如有不實，須負全額賠償與民刑事責任。
            </li>
          </ul>
        </div>
      </section>

      {/* 第二章：作品永久數位身分證與二級循環流通 */}
      <section
        id="permanent-provenance"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 02</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            作品永久數位身分證與二級循環流通
          </h2>
        </div>

        <ul className="space-y-3 text-sm text-[#5C6360] leading-relaxed">
          <li className="flex items-start gap-3">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#C63D2F] shrink-0" />
            <span>
              <strong className="text-[#1E1E20]">唯一永久編號（Artwork_ID）：</strong>
              每件通過審核上架之作品均由系統核發永久唯一數位識別碼（例如{" "}
              <code className="rounded bg-[#F7F5EF] border border-[#DDDAD3] px-1.5 py-0.5 font-mono text-xs text-[#1E1E20]">
                ART-2026-00001
              </code>
              ）與對應之真品保證書編號（COA），作為作品於一級、租賃與二級流通全生命週期之防偽憑證。
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#C63D2F] shrink-0" />
            <span>
              <strong className="text-[#1E1E20]">公開流轉履歷時間軸（Provenance_History）：</strong>
              作品之首發建檔年份、策展展出紀錄、歷次成交年度與城市層級藏家轉移紀錄，將以去識別化方式永久登錄於作品專屬頁面之流轉時間軸，提升藝術品長期市場公信力與估值透明度。
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#C63D2F] shrink-0" />
            <span>
              <strong className="text-[#1E1E20]">售出永久典藏檔案不刪除原則：</strong>
              作品成交後將轉換狀態為「私人收藏中（In_Collection）」，其專屬網址與數位檔案{" "}
              <strong className="text-[#1E1E20]">將永久保留於本平台不予刪除</strong>
              。潛在藏家仍可透過該頁面加入追蹤清單（Watchlist）或匿名表達求購意願；現任藏家日後可於個人中心一鍵發起轉售，並承接原始高解析建檔圖資與流轉履歷。
            </span>
          </li>
        </ul>
      </section>

      {/* 第三章：資金託管與追續權版稅分潤 */}
      <section
        id="escrow-royalties"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 03</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            資金託管（Escrow）與追續權版稅分潤
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          墨白朱青（ARTINTO）所有交易款項均透過專案銀行託管帳戶或合規第三方金流進入{" "}
          <strong className="text-[#0B3D36]">7 天鑑賞期履約託管（Escrow）</strong>
          。買家簽收作品滿 7 日且無未決退貨或品況爭議時，系統即自動依以下公開費率結構進行分帳結算：
        </p>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-[#0B3D36] bg-[#F7F5EF] text-[#1E1E20]">
                <th className="py-3 px-4 font-semibold">交易類型</th>
                <th className="py-3 px-4 font-semibold">平台服務費</th>
                <th className="py-3 px-4 font-semibold">原創藝術家追續權版稅</th>
                <th className="py-3 px-4 font-semibold">賣家實收淨額</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDDAD3] text-[#5C6360]">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[#1E1E20]">
                  一級直售（Primary Sale）
                </td>
                <td className="py-3.5 px-4 font-mono">30%</td>
                <td className="py-3.5 px-4 text-[#5C6360]">—（藝術家即賣家）</td>
                <td className="py-3.5 px-4 font-mono font-semibold text-emerald-900">
                  70%（藝術家實得）
                </td>
              </tr>
              <tr className="bg-[#C63D2F]/[0.03]">
                <td className="py-3.5 px-4 font-semibold text-[#1E1E20]">
                  平台內二級轉售（One-Click Relist）
                </td>
                <td className="py-3.5 px-4 font-mono">15%</td>
                <td className="py-3.5 px-4 font-mono font-semibold text-[#C63D2F]">
                  8%（法規／專案區間 5%–10%）
                </td>
                <td className="py-3.5 px-4 font-mono font-semibold text-[#1E1E20]">
                  77%（藏家賣方實得）
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-[#1E1E20]">
                  外部藏品委託二級上架（External）
                </td>
                <td className="py-3.5 px-4 font-mono">15%</td>
                <td className="py-3.5 px-4 font-mono">
                  5%–10%（若藝術家已登錄平台名錄則自動提撥）
                </td>
                <td className="py-3.5 px-4 font-mono font-semibold text-[#1E1E20]">
                  75%–85%
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-[#5C6360] leading-relaxed">
          ※ 上述比例均以「作品成交未含運費金額」為計算基準；平台服務費已包含金流手續費、數位檔案永久託管、基本策展曝光及 7 天鑑賞期爭議仲裁服務。二級轉售之{" "}
          <strong className="text-[#C63D2F]">8% 追續權版稅（Resale Royalty，設定彈性區間為 5%～10%）</strong>
          將由系統於結算日自動撥入原創藝術家之 KYC 驗證帳戶。
        </p>
      </section>

      {/* 第四章：藝術租賃、以租代買與 48 小時優先買斷（ROFR） */}
      <section
        id="rental-rofr"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 04</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            藝術租賃、以租代買（Rent-to-Own）與 48 小時優先買斷（ROFR）
          </h2>
        </div>

        <div className="space-y-4 text-sm text-[#5C6360] leading-relaxed">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 space-y-2">
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              1. 單件月租與年度每月換畫訂閱制
            </h3>
            <p className="text-xs sm:text-sm">
              本平台提供個人居家與企業商業空間兩種租賃模式：
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>
                <strong className="text-[#1E1E20]">單件彈性月租：</strong>
                按月支付租金（一般為作品買斷價之 3%–5%）及履約保證金，最短租期為 1 個月，到期前可續租、買斷或預約收回。
              </li>
              <li>
                <strong className="text-[#1E1E20]">年度每月換畫訂閱制（Annual Monthly Swap）：</strong>
                訂戶享每年 12 次精選當代原畫輪替服務。為確保作品銜接無空窗並降低物流風險，每次換畫均採{" "}
                <strong className="text-[#1E1E20]">「送新畫＋收舊畫同步點交」</strong>
                標準作業程序，由專業藝術物流現場核對作品編號與外觀狀態後完成交接。
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 space-y-2">
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              2. 以租代買租金折抵（Rent-to-Own Credit）
            </h3>
            <p className="text-xs sm:text-sm">
              凡標示「可租可買（SALE_AND_RENT）」之作品，租戶於租賃期間隨時可申請轉為永久典藏買斷。租戶於該作品已實付之累積租金，依作品方案設定可{" "}
              <strong className="text-[#C63D2F]">折抵 50% 至 100% 買斷總價</strong>
              （例：單件月租前 6 期內申請買斷，最高享 100% 已付租金全額折抵），租戶僅需補齊折抵後差額即可取得永久所有權與親簽 COA 證書。
            </p>
          </div>

          <div className="rounded-xl border border-[#C63D2F]/30 bg-[#C63D2F]/[0.03] p-5 space-y-2">
            <h3 className="font-serif-gallery text-base font-semibold text-[#C63D2F]">
              3. 出租中遇第三方求購：48 小時租戶優先買斷權（ROFR）
            </h3>
            <p className="text-xs sm:text-sm">
              若租賃中之「可租可買」作品於平台接獲其他買家提出正式求購並鎖定意向保證金時，系統將立即以簡訊、電子郵件及個人中心橫幅通知現任租戶，啟動{" "}
              <strong className="text-[#C63D2F]">48 小時優先買斷權（Right of First Refusal, ROFR）</strong>
              ：
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>
                <strong className="text-[#1E1E20]">48 小時內行使優先權：</strong>
                現任租戶可優先以「買斷定價扣除已累積之 Rent-to-Own 租金折抵額」完成買斷，第三方求購單將自動取消並全額退還意向金。
              </li>
              <li>
                <strong className="text-[#1E1E20]">逾期未行使或主動放棄：</strong>
                系統將釋出予該第三方買家成交，並由客服免費協助現任租戶安排提前換畫、無痛銜接同等級新作或按日比例退還當期剩餘租金與押金。
              </li>
            </ul>
          </div>
        </div>

        <p className="text-xs text-[#5C6360]">
          租賃期間之損壞、遺失與惡意不還強制買斷規範，請詳閱{" "}
          <Link
            href="/policies/returns-and-claims#rental-tiers"
            className="text-[#C63D2F] font-medium underline underline-offset-4"
          >
            退換貨與理賠政策：第三章四級損壞與遺失理賠標準
          </Link>
          。
        </p>
      </section>

      {/* 第五章：智慧財產權、違約處置與準據法 */}
      <section
        id="ip-jurisdiction"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-4"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 05</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            智慧財產權、違約處置與準據法
          </h2>
        </div>

        <ul className="list-disc pl-5 space-y-2 text-sm text-[#5C6360] leading-relaxed">
          <li>
            <strong className="text-[#1E1E20]">藝術品著作權歸屬：</strong>
            買家購入實體藝術品後僅取得該實體物之所有權與私人／公開展示權；除另有書面轉讓合約外，作品之重製權、改作權及商業衍生授權仍歸原創藝術家所有。
          </li>
          <li>
            <strong className="text-[#1E1E20]">禁止私下繞過平台交易：</strong>
            透過本平台匿名詢價、Watchlist 或租賃媒合建立聯繫之買賣雙方，不得意圖規避資金託管與原創追續權版稅而進行私下交易；一經查獲，本平台得終止會員資格並追償相當於服務費與版稅之違約金。
          </li>
          <li>
            <strong className="text-[#1E1E20]">準據法與管轄法院：</strong>
            本條款之解釋與適用均以中華民國（台灣）法律為準據法。因本條款所生之一切爭議，雙方同意優先本於誠信協商解決；如涉訟時，除法律另有專屬管轄規定外，雙方合意以臺灣臺北地方法院為第一審管轄法院。
          </li>
        </ul>
      </section>
    </LegalDocumentLayout>
  );
}
