"use client";

import Link from "next/link";
import { useRef, useState } from "react";

const INQUIRY_CATEGORIES = [
  {
    value: "訂單與開箱存證／退貨爭議",
    code: "CLM",
    sla: "4 工作小時內優先由風控與客服專員立案回覆（週一至週五 10:00–18:30）",
    routedEmail: "support@ARTINTO-gallery.example",
  },
  {
    value: "企業與商業空間租賃專案（B2B Trade Program）",
    code: "B2B",
    sla: "1 個工作日內由企業藝術顧問聯繫並提供空間配置提案",
    routedEmail: "b2b@ARTINTO-gallery.example",
  },
  {
    value: "藝術家與畫廊入駐合作",
    code: "CUR",
    sla: "2 個工作日內由策展團隊進行作品集初審與回覆",
    routedEmail: "curatorial@ARTINTO-gallery.example",
  },
  {
    value: "私人藏家高單價作品委託上架",
    code: "CON",
    sla: "1 個工作日內由資深藏家顧問安排預約鑑定與估價",
    routedEmail: "curatorial@ARTINTO-gallery.example",
  },
  {
    value: "一般客服與媒體聯繫",
    code: "GEN",
    sla: "1–2 個工作日內由專人透過電子郵件回覆",
    routedEmail: "support@ARTINTO-gallery.example",
  },
] as const;

interface SubmittedReceipt {
  caseNumber: string;
  category: string;
  name: string;
  email: string;
  referenceId: string;
  sla: string;
  routedEmail: string;
}

export function ContactFormClient() {
  const caseCounterRef = useRef(1041);

  const [category, setCategory] = useState<string>(INQUIRY_CATEGORIES[0].value);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("請填寫您的姓名或聯絡人稱謂（至少 2 個字元）。");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("請輸入有效的電子郵件信箱，以便我們發送案件編號與回覆。");
      return;
    }

    if (trimmedMessage.length < 10) {
      setErrorMessage("請詳述您的諮詢內容或預約需求（至少 10 個字元）。");
      return;
    }

    if (!agreed) {
      setErrorMessage("送出前請先勾選同意《隱私權與資料保護政策》。");
      return;
    }

    setSubmitting(true);

    const matchedCategory =
      INQUIRY_CATEGORIES.find((item) => item.value === category) ??
      INQUIRY_CATEGORIES[0];
    const seq = caseCounterRef.current;
    caseCounterRef.current += 1;
    const caseNumber = `MJ-202612-${matchedCategory.code}-${seq}`;

    window.setTimeout(() => {
      setReceipt({
        caseNumber,
        category: matchedCategory.value,
        name: trimmedName,
        email: trimmedEmail,
        referenceId: referenceId.trim(),
        sla: matchedCategory.sla,
        routedEmail: matchedCategory.routedEmail,
      });
      setSubmitting(false);
    }, 350);
  }

  function handleReset() {
    setReceipt(null);
    setName("");
    setEmail("");
    setPhone("");
    setReferenceId("");
    setMessage("");
    setErrorMessage(null);
  }

  if (receipt) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
              ✓
            </span>
            <div>
              <h3 className="font-serif-gallery text-lg font-semibold text-[#1E1E20]">
                諮詢案件已成功建立
              </h3>
              <p className="text-xs text-emerald-900">
                我們已將收件回執同步寄送至 {receipt.email}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white border border-emerald-300 px-3.5 py-1 font-mono text-xs font-semibold text-emerald-950">
            案件編號：{receipt.caseNumber}
          </span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="rounded-xl border border-emerald-200/80 bg-white p-4">
            <dt className="text-[#5C6360] text-xs">諮詢類別</dt>
            <dd className="font-semibold text-[#1E1E20] mt-1">
              {receipt.category}
            </dd>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-white p-4">
            <dt className="text-[#5C6360] text-xs">預計回覆時效（SLA）</dt>
            <dd className="font-semibold text-[#C63D2F] mt-1">{receipt.sla}</dd>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-white p-4">
            <dt className="text-[#5C6360] text-xs">承辦專責窗口</dt>
            <dd className="font-mono text-[#1E1E20] mt-1">
              {receipt.routedEmail}
            </dd>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-white p-4">
            <dt className="text-[#5C6360] text-xs">聯絡人與備查編號</dt>
            <dd className="text-[#1E1E20] mt-1">
              {receipt.name}
              {receipt.referenceId ? ` · 關聯單號 ${receipt.referenceId}` : ""}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#5C6360]">
            若需補充開箱錄影存證或空間照片，可直接回覆收件通知信並註明案件編號{" "}
            <span className="font-mono font-semibold text-[#1E1E20]">
              {receipt.caseNumber}
            </span>
            。
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-full border border-[#0B3D36] bg-white px-5 py-2 text-xs font-medium text-[#1E1E20] hover:bg-[#0B3D36] hover:text-white transition-colors cursor-pointer"
          >
            填寫另一筆諮詢
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 text-xs sm:text-sm">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="contact-category"
            className="block text-xs font-semibold text-[#1E1E20]"
          >
            諮詢類別 *
          </label>
          <select
            id="contact-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
          >
            {INQUIRY_CATEGORIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.value}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold text-[#1E1E20]"
          >
            姓名／聯絡人稱謂 *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：林先生 / 藝境室內設計事務所"
            className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] placeholder:text-[#A8A29E] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold text-[#1E1E20]"
          >
            電子郵件信箱 *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] placeholder:text-[#A8A29E] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-phone"
            className="block text-xs font-semibold text-[#1E1E20]"
          >
            聯絡電話（選填）
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0912-345-678 或市話分機"
            className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] placeholder:text-[#A8A29E] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-ref"
            className="block text-xs font-semibold text-[#1E1E20]"
          >
            訂單編號或作品永久編號（選填）
          </label>
          <input
            id="contact-ref"
            type="text"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
            placeholder="例如：ORD-2026-8841 或 ART-2026-00001"
            className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm font-mono text-[#1E1E20] placeholder:font-sans placeholder:text-[#A8A29E] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label
            htmlFor="contact-message"
            className="block text-xs font-semibold text-[#1E1E20]"
          >
            諮詢詳情／預約時段與需求說明 *
          </label>
          <textarea
            id="contact-message"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="請簡述您的空間尺寸與預算、預約南港／信義展間希望鑑賞之作品編號，或訂單開箱存證／退貨爭議詳情..."
            className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] placeholder:text-[#A8A29E] focus:border-[#C63D2F] focus:bg-white focus:outline-none leading-relaxed"
          />
        </div>
      </div>

      <label className="flex items-start gap-2.5 rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3.5 text-xs text-[#5C6360] cursor-pointer">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#D6D3D1] accent-[#C63D2F] shrink-0"
        />
        <span className="leading-relaxed">
          我已詳閱並同意墨白朱青 ARTINTO依{" "}
          <Link
            href="/policies/privacy-policy"
            className="text-[#C63D2F] font-medium underline underline-offset-4"
          >
            隱私權與資料保護政策
          </Link>{" "}
          蒐集與處理本次諮詢聯絡資料；若涉及訂單爭議與開箱理賠，並同意依{" "}
          <Link
            href="/policies/returns-and-claims"
            className="text-[#C63D2F] font-medium underline underline-offset-4"
          >
            退換貨與理賠政策
          </Link>{" "}
          辦理。
        </span>
      </label>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {errorMessage}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <p className="text-xs text-[#5C6360]">
          送出後將立即核發專屬案件編號，並依諮詢類別自動分派予對應顧問團隊。
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-[#C63D2F] px-7 py-3 text-sm font-medium text-white hover:bg-[#A83226] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
        >
          {submitting ? "建立案件中..." : "送出諮詢並取得案件編號"}
        </button>
      </div>
    </form>
  );
}
