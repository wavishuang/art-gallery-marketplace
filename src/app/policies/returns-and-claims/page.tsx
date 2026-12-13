import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocumentLayout } from "@/components/legal/LegalDocumentLayout";

export const metadata: Metadata = {
  title:
    "退換貨與理賠政策 | 墨白朱青｜空間美學線上藝廊（Artinto｜Online Spatial Art Gallery）",
  description:
    "墨白朱青｜空間美學線上藝廊（Artinto）7 天鑑賞期履約託管退貨責任矩陣、雙向裝箱與一鏡到底開箱錄影存證規定（Video Proof Policy），以及藝術品租賃四級損壞與遺失理賠標準。",
};

const SECTIONS = [
  { id: "return-matrix", number: "01", title: "買賣 7 天鑑賞期與退貨責任矩陣" },
  { id: "video-proof", number: "02", title: "強制雙向裝箱與開箱錄影存證規定" },
  { id: "rental-tiers", number: "03", title: "租賃期間四級損壞與遺失理賠標準" },
  { id: "claim-process", number: "04", title: "爭議仲裁流程與退款時效" },
];

export default function ReturnsAndClaimsPage() {
  return (
    <LegalDocumentLayout
      currentPath="/policies/returns-and-claims"
      documentCode="DOC-LEGAL-01 · RETURNS & CLAIMS"
      eyebrow="退換貨與理賠保障"
      title="退換貨與理賠政策"
      subtitle="為保障原創藝術品於空間典藏、二級轉售與藝術租賃期間之雙方權益，墨白朱青｜空間美學線上藝廊（Artinto｜Online Spatial Art Gallery）明定 7 天鑑賞期履約託管（Escrow）退貨責任矩陣、強制雙向開箱存證機制及租賃四級損壞保險理賠標準。"
      lastUpdated="2026 年 12 月"
      sections={SECTIONS}
      calloutTitle="核心保障摘要（7 天鑑賞期履約託管與開箱存證）"
      calloutBody={
        <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
          <li>
            所有原創買斷與二級轉售交易均採{" "}
            <strong className="text-[#0B3D36]">7 天鑑賞期履約託管（Escrow）</strong>
            ，買家確認收貨無誤且屆滿 7 日後，平台始將款項撥付予賣家。
          </li>
          <li>
            為杜絕運送損壞與掉包爭議，賣家出貨前須上傳防護包裝照，買家簽收後須於拆封時錄製{" "}
            <strong className="text-[#C63D2F]">一鏡到底開箱影片（Video Proof）</strong>
            ；無開箱錄影恕不受理運送途中損壞之保險理賠申請。
          </li>
          <li>
            如有鑑賞期退換貨或開箱存證需求，請聯繫專屬客服信箱{" "}
            <a
              href="mailto:concierge@artinto.art"
              className="font-mono font-semibold text-[#C63D2F] underline underline-offset-2"
            >
              concierge@artinto.art
            </a>
            。
          </li>
        </ul>
      }
    >
      {/* 第一章：買賣 7 天鑑賞期與退貨責任矩陣 */}
      <section
        id="return-matrix"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 01</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#0B3D36] mt-1">
            買賣 7 天鑑賞期與退貨責任矩陣
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          凡透過墨白朱青｜空間美學線上藝廊（Artinto｜Online Spatial Art Gallery，以下稱「本平台」）完成之一級直售及二級藏家轉售買斷交易，買家自藝術專車或指定物流簽收次日起算{" "}
          <strong className="text-[#0B3D36]">7 個日曆天</strong>{" "}
          內享有符合台灣《消費者保護法》規範之鑑賞期履約託管保障。依退貨與爭議事由不同，運費、運輸險與退款責任歸屬如下表所示：
        </p>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-[#0B3D36] bg-[#F7F5EF] text-[#0B3D36]">
                <th className="py-3 px-3.5 font-semibold w-[22%]">退貨／爭議情境</th>
                <th className="py-3 px-3.5 font-semibold w-[22%]">適用條件與認定標準</th>
                <th className="py-3 px-3.5 font-semibold w-[24%]">運費與運輸險負擔</th>
                <th className="py-3 px-3.5 font-semibold w-[32%]">退款與處置方式</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDDAD3] text-[#5C6360]">
              <tr className="align-top">
                <td className="py-4 px-3.5 font-semibold text-[#1E1E20]">
                  1. 簽收後 7 日內無理由退貨
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  個人風格偏好、居家尺寸或光線不符等非作品瑕疵因素，於簽收後 7 日內於個人中心提出申請。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  <strong className="text-[#1E1E20]">買家負擔</strong>
                  退回之藝術物流運費與全額運輸險（原寄出運費不予退還）。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  須使用<strong className="text-[#1E1E20]">原專用木箱／防撞保護箱原樣完整包裝寄回</strong>
                  （附原 COA 真品保證書）；賣家簽收並確認作品無損後，於 5–7 個工作日內退還作品本金。
                </td>
              </tr>

              <tr className="align-top bg-[#F7F5EF]/50">
                <td className="py-4 px-3.5 font-semibold text-[#1E1E20]">
                  2. 實品與描述嚴重不符／品況隱瞞
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  作品存在未於頁面揭露之明顯裂紋、畫布受潮發霉、顏料剝落、外框結構損傷，或實測尺寸誤差{" "}
                  <strong className="text-[#C63D2F]">大於 2cm</strong>。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  經 Admin 仲裁成立後，<strong className="text-[#C63D2F]">來回雙趟運費與保險全額由賣家承擔</strong>。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  本平台直接從託管資金中辦理<strong className="text-[#1E1E20]">全額退款（含原寄出運費）</strong>
                  ，並記錄賣家品況申報異常點數。
                </td>
              </tr>

              <tr className="align-top">
                <td className="py-4 px-3.5 font-semibold text-[#1E1E20]">
                  3. 運送途中損壞（Transit Damage）
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  外箱遭受撞擊、穿刺或浸水導致作品受損，並於簽收後 48 小時內提交完整一鏡到底開箱影片。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  賣家符合包裝 SOP 者由保險負擔；未依 SOP 包裝者由賣家負擔雙趟物流與損失。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  <span className="block mb-1.5">
                    • <strong className="text-[#1E1E20]">符合包裝 SOP 且有開箱錄影：</strong>
                    由本平台「藝術品運輸險」全額理賠買家與賣家。
                  </span>
                  <span className="block">
                    • <strong className="text-[#C63D2F]">賣家未依 SOP 包裝致損：</strong>
                    保險免責，由賣家負全責並全額退款予買家。
                  </span>
                </td>
              </tr>

              <tr className="align-top bg-[#C63D2F]/[0.03]">
                <td className="py-4 px-3.5 font-semibold text-[#C63D2F]">
                  4. 贗品／侵權／二次轉售掉包爭議
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  經原創藝術家確認非真跡、涉著作權侵權，或二級轉售實品經 Admin 與原始檔案比對判定遭掉包。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  <strong className="text-[#C63D2F]">賣家全額負擔</strong>
                  專業鑑定費、退貨物流費與法律追償費用。
                </td>
                <td className="py-4 px-3.5 leading-relaxed">
                  立即<strong className="text-[#C63D2F]">凍結賣家待撥款項與 KYC 實名帳戶</strong>
                  ，全額退款予買家，對涉案賣家執行永久停權並保留民刑事法律追訴權。
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 text-xs text-[#5C6360] leading-relaxed">
          <strong className="text-[#1E1E20]">補充說明（退貨狀態要求）：</strong>
          無理由退貨之作品不得有任何人為刮損、改框、煙味殘留或自行修補痕跡；附隨之原創藝術家親簽真品保證書（COA）與數位編號證卡須一併完整退回。若遺失 COA 證書，將酌收重新核發與認證手續費 NT$ 3,000。
        </div>
      </section>

      {/* 第二章：強制雙向裝箱與開箱錄影存證規定 */}
      <section
        id="video-proof"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 02</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            強制雙向裝箱與開箱錄影存證規定（Video Proof Policy）
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          原創藝術品具有高度獨特性與不可替代性。為建立客觀、無爭議之責任界線，本平台全面實施「出貨端裝箱存證」與「收貨端開箱錄影」雙向存證規範，所有檔案皆加密上傳至 Cloudflare R2 留存備查。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#0B3D36] px-3 py-0.5 text-[11px] font-medium text-[#F7F5EF]">
                賣家端 · 出貨裝箱 SOP
              </span>
              <span className="font-mono text-[11px] text-[#5C6360]">出貨前強制</span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              賣家出貨前防護包裝存證
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#5C6360] leading-relaxed">
              <li>
                出貨前須於「賣家工作台」上傳至少 3 組清晰照片：
                <strong className="text-[#1E1E20]">作品正反面與簽名細節</strong>、
                <strong className="text-[#1E1E20]">無酸隔紙與四邊防撞護角包覆狀態</strong>、
                <strong className="text-[#1E1E20]">專用木箱或雙層強化瓦楞保護箱封箱外觀照</strong>。
              </li>
              <li>
                高單價（NT$ 100,000 以上）或含玻璃／壓克力裝裱之作品，強制使用客製防震木箱（Crate）並張貼防傾斜與防潮標籤。
              </li>
              <li>
                未依包裝 SOP 完成防護並上傳存證者，若發生運送毀損，藝術品運輸險將不予理賠，賣家須自負全額退款責任。
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#C63D2F]/30 bg-[#C63D2F]/[0.03] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#C63D2F] px-3 py-0.5 text-[11px] font-medium text-white">
                買家／租戶端 · 開箱錄影強制規定
              </span>
              <span className="font-mono text-[11px] text-[#C63D2F]">簽收 48H 內</span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              一鏡到底開箱存證影片（必要條件）
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#5C6360] leading-relaxed">
              <li>
                買家或租戶簽收作品拆封時，須以手機或攝影設備錄製{" "}
                <strong className="text-[#C63D2F]">
                  「從未拆封外箱六面與物流封條，一路至剪開包材、取出作品並展示正反面與四邊」
                </strong>{" "}
                之連續、未剪輯一鏡到底影片。
              </li>
              <li>
                若發現外箱明顯凹陷、破裂或潮濕，請於錄影畫面中清晰特寫外箱受損處及物流單號，並於簽收後{" "}
                <strong className="text-[#1E1E20]">48 小時內</strong> 上傳至個人中心「訂單與開箱存證」。
              </li>
              <li>
                <strong className="text-[#C63D2F]">重要免責條款：</strong>
                若未提供完整一鏡到底開箱影片，恕不受理運送途中損壞之運輸險理賠與退換貨請求。
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 第三章：租賃期間四級損壞與遺失理賠標準 */}
      <section
        id="rental-tiers"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 03</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            租賃期間四級損壞與遺失理賠標準
          </h2>
        </div>

        <p className="text-sm leading-relaxed text-[#5C6360]">
          無論為單件月租方案或「年度每月換畫訂閱制」，作品自物流點交簽收起至同步收回檢驗完成止，均適用以下四級品況認定與理賠分級制度。租戶於展示期間須維持室內恆溫乾燥、避免陽光長期直射及高濕環境（如浴室、戶外陽台），並禁止自行拆解畫框。
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 第一級 */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-emerald-800 px-2.5 py-0.5 text-[11px] font-medium text-white">
                第一級 · 自然耗損
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-900">
                租戶負擔：NT$ 0
              </span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              正常懸掛微磨損（免責）
            </h3>
            <p className="text-xs sm:text-sm text-[#5C6360] leading-relaxed">
              因正常室內懸掛所產生之背面掛勾、鋼索或防滑墊片輕微摩擦痕跡，以及可輕易拂去之表層灰塵，屬合理自然耗損，
              <strong className="text-emerald-900">租戶完全免責（NT$ 0）</strong>
              ，不扣除任何履約保證金。
            </p>
          </div>

          {/* 第二級 */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-amber-700 px-2.5 py-0.5 text-[11px] font-medium text-white">
                第二級 · 輕微可修復損傷
              </span>
              <span className="font-mono text-xs font-semibold text-amber-900">
                保證金實報實銷
              </span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              外框或壓克力保護面刮傷
            </h3>
            <p className="text-xs sm:text-sm text-[#5C6360] leading-relaxed">
              作品本體未受損，但外框掉漆、木框邊角輕微磕碰或防眩壓克力／玻璃保護面出現明顯刮痕。由本平台特約專業裝裱師或修復師出具正式報價單，
              <strong className="text-[#1E1E20]">從履約保證金中實報實銷扣除</strong>
              ，餘額於結算後退還。
            </p>
          </div>

          {/* 第三級 */}
          <div className="rounded-xl border border-[#C63D2F]/35 bg-[#C63D2F]/[0.04] p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#C63D2F] px-2.5 py-0.5 text-[11px] font-medium text-white">
                第三級 · 嚴重結構受損
              </span>
              <span className="font-mono text-xs font-semibold text-[#C63D2F]">
                自負額 10% 或 70%–85%
              </span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              畫布穿刺、斷裂、浸水或顏料剝落
            </h3>
            <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-[#5C6360] leading-relaxed">
              <li>
                <strong className="text-[#1E1E20]">一般意外事故（符合展示環境規範）：</strong>
                啟動「展示意外險」，租戶僅負擔自負額——
                <strong className="text-[#C63D2F]">
                  作品買斷定價之 10% 或最低 NT$ 3,000（以較高者計）
                </strong>
                。
              </li>
              <li>
                <strong className="text-[#C63D2F]">重大過失或違規環境：</strong>
                如置於陽光強烈直射處、高濕浴室／廚房油煙區、戶外空間，或未經許可自行拆框改裝，保險公司將予拒賠，租戶須賠償{" "}
                <strong className="text-[#C63D2F]">作品買斷售價之 70%～85%</strong>{" "}
                （依修復評估或全損折價認定）。
              </li>
            </ul>
          </div>

          {/* 第四級 */}
          <div className="rounded-xl border border-[#0B3D36]/30 bg-stone-100/70 p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#0B3D36] px-2.5 py-0.5 text-[11px] font-medium text-[#F7F5EF]">
                第四級 · 遺失、遭竊或惡意不還
              </span>
              <span className="font-mono text-xs font-semibold text-[#1E1E20]">
                失竊險 15% ／ 強制買斷
              </span>
            </div>
            <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              失竊理賠與惡意不還強制買斷條款
            </h3>
            <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-[#5C6360] leading-relaxed">
              <li>
                <strong className="text-[#1E1E20]">遭竊（檢附警方報案三聯單）：</strong>
                於知悉失竊 24 小時內報警並提交警方報案三聯單予本平台，即可啟動「藝術品失竊險」，租戶負擔{" "}
                <strong className="text-[#1E1E20]">作品買斷定價之 15% 自負額</strong>。
              </li>
              <li>
                <strong className="text-[#C63D2F]">惡意不還或失聯：</strong>
                租約到期或終止後拒絕配合回收點交，經本平台以電子郵件及書面存證信函催告{" "}
                <strong className="text-[#C63D2F]">14 個日曆天仍無效者</strong>
                ，本平台有權立即沒收全部履約保證金，並依租約授權自租戶綁定之信用卡執行{" "}
                <strong className="text-[#C63D2F]">「強制買斷扣款」</strong>
                （扣除已付保證金後之作品買斷餘額），同時保留侵占罪刑事告訴權利。
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 第四章：爭議仲裁流程與退款時效 */}
      <section
        id="claim-process"
        className="scroll-mt-28 rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="border-b border-[#DDDAD3] pb-4">
          <span className="font-mono text-xs text-[#C63D2F]">SECTION 04</span>
          <h2 className="font-serif-gallery text-xl sm:text-2xl font-semibold text-[#1E1E20] mt-1">
            爭議仲裁流程與退款時效
          </h2>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
          <li className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 space-y-1.5">
            <span className="font-mono text-xs font-semibold text-[#C63D2F]">
              STEP 01 · 線上立單存證
            </span>
            <p className="font-semibold text-[#1E1E20]">提交申請與開箱影音</p>
            <p className="text-xs text-[#5C6360] leading-relaxed">
              於「個人中心 → 訂單與開箱存證」或透過{" "}
              <Link href="/contact" className="text-[#C63D2F] underline">
                聯絡我們
              </Link>{" "}
              上傳一鏡到底開箱影片與瑕疵細節照，系統立即鎖定託管款項暫緩撥付。
            </p>
          </li>

          <li className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 space-y-1.5">
            <span className="font-mono text-xs font-semibold text-[#C63D2F]">
              STEP 02 · Admin 雙向比對仲裁
            </span>
            <p className="font-semibold text-[#1E1E20]">3 個工作日內完成初判</p>
            <p className="text-xs text-[#5C6360] leading-relaxed">
              風控專員將並排比對「原始永久建檔圖資」、「賣家出貨裝箱照」與「買家開箱存證」，必要時協同第三方修復師或保險公證人出具鑑定意見。
            </p>
          </li>

          <li className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 space-y-1.5">
            <span className="font-mono text-xs font-semibold text-[#C63D2F]">
              STEP 03 · 人工核帳託管退款與原路刷退
            </span>
            <p className="font-semibold text-[#1E1E20]">5–7 個工作日入帳</p>
            <p className="text-xs text-[#5C6360] leading-relaxed">
              仲裁成立或退貨檢驗無損後：採「銀行匯款（人工核帳託管）」訂單者，由財務專員核對原匯款帳戶後，於 5 個工作日內自專案託管帳戶原額匯回買家指定帳戶（免收平台退款手續費）；線上刷卡訂單則透過原支付通道（Stripe／藍新／綠界）原路刷退。
            </p>
          </li>
        </ol>

        <div className="rounded-xl border border-[#C63D2F]/25 bg-[#C63D2F]/[0.03] p-4 text-xs text-[#5C6360] leading-relaxed space-y-1">
          <p className="font-semibold text-[#1E1E20]">
            銀行匯款人工核帳與逾時釋出退款規範
          </p>
          <p>
            買家於結帳頁選擇「銀行匯款（人工核帳託管）」後，系統將鎖定畫作保留 24 小時（<code className="font-mono">Reserved</code>）。若逾時未完成匯款，訂單將自動取消並釋出畫作；若買家因誤轉或金額短溢導致核帳未通過，請提供匯款憑證與原轉出帳號，財務專員將於 3–5 個工作日內全額退還至原匯款帳戶。
          </p>
        </div>
      </section>
    </LegalDocumentLayout>
  );
}
