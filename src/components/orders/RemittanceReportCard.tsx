"use client";

import React, { useEffect, useState } from "react";
import {
  BANK_REMITTANCE_INFO,
  formatDateTimeZh,
  getOrderStatusMeta,
  type OrderDTO,
} from "@/lib/bank-info";
import { formatNTD } from "@/types/artwork";

interface RemittanceReportCardProps {
  order: OrderDTO;
  compact?: boolean;
  onUpdated?: (updated: OrderDTO) => void;
}

function computeRemainingLabel(deadlineIso: string): {
  expired: boolean;
  text: string;
} {
  const diffMs = new Date(deadlineIso).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return { expired: true, text: "已超過匯款期限（系統將自動釋出畫作）" };
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return {
    expired: false,
    text: `剩餘 ${hours} 小時 ${minutes} 分鐘`,
  };
}

export function RemittanceReportCard({
  order,
  compact = false,
  onUpdated,
}: RemittanceReportCardProps) {
  const [lastFive, setLastFive] = useState(order.remittance_last_five ?? "");
  const [note, setNote] = useState(order.remittance_note ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<{
    expired: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (order.status !== "pending_payment") return;
    const tick = () => setCountdown(computeRemainingLabel(order.payment_deadline));
    const initTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 30000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [order.payment_deadline, order.status]);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleaned = lastFive.trim();
    if (!/^\d{5}$/.test(cleaned)) {
      setErrorMsg("請輸入正確的 5 碼純數字「匯款帳號後五碼」（例如：84921）。");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(order.order_id)}/report-remittance`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            remittanceLastFive: cleaned,
            remittanceNote: note.trim() || undefined,
          }),
        }
      );
      const data = (await res.json()) as {
        order?: OrderDTO;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setErrorMsg(data.error ?? "回報匯款資訊失敗，請稍後再試。");
      } else {
        setSuccessMsg(
          data.message ?? "已成功回報匯款後五碼，等待管理員人工核帳。"
        );
        onUpdated?.(data.order);
      }
    } catch {
      setErrorMsg("網路連線異常，請稍後再試。");
    } finally {
      setSubmitting(false);
    }
  };

  const statusMeta = getOrderStatusMeta(order.status);

  return (
    <div className="space-y-4">
      {/* 銀行匯款專戶資訊卡片 */}
      {(order.status === "pending_payment" || order.status === "verifying") && (
        <div
          className={`rounded-2xl border border-[#C63D2F]/30 bg-[#F7F5EF] ${
            compact ? "p-4" : "p-5 sm:p-6"
          } space-y-4`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDDAD3] pb-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#C63D2F] font-semibold">
                ESCROW BANK TRANSFER · 14-DAY PROTECTION
              </p>
              <h3 className="font-serif-gallery text-base sm:text-lg font-semibold text-[#1E1E20] mt-0.5">
                專屬託管銀行匯款資訊
              </h3>
            </div>
            {order.status === "pending_payment" && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  countdown?.expired
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-amber-300 bg-amber-50 text-amber-900"
                }`}
              >
                <span>⏱</span>
                <span>
                  {countdown
                    ? countdown.text
                    : `截止：${formatDateTimeZh(order.payment_deadline)}`}
                </span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[#DDDAD3] bg-white p-3.5">
              <p className="text-[11px] text-[#5C6360]">收款銀行與代碼</p>
              <p className="font-semibold text-[#1E1E20] mt-1 text-sm">
                ({BANK_REMITTANCE_INFO.bankCode}) {BANK_REMITTANCE_INFO.bankName}
              </p>
            </div>

            <div className="rounded-xl border border-[#DDDAD3] bg-white p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] text-[#5C6360]">託管匯款帳號</p>
                <p className="font-mono font-semibold text-[#1E1E20] mt-1 text-sm tracking-wider">
                  {BANK_REMITTANCE_INFO.accountNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    "account",
                    BANK_REMITTANCE_INFO.accountNumber.replace(/-/g, "")
                  )
                }
                className="rounded-full border border-[#DDDAD3] bg-[#F7F5EF] px-2.5 py-1 text-[11px] text-[#1E1E20] hover:border-[#C63D2F] hover:text-[#C63D2F] shrink-0 cursor-pointer"
              >
                {copiedField === "account" ? "✓ 已複製" : "複製帳號"}
              </button>
            </div>

            <div className="rounded-xl border border-[#DDDAD3] bg-white p-3.5">
              <p className="text-[11px] text-[#5C6360]">託管戶名</p>
              <p className="font-semibold text-[#1E1E20] mt-1 text-sm">
                {BANK_REMITTANCE_INFO.accountHolder}
              </p>
            </div>

            <div className="rounded-xl border border-[#C63D2F]/35 bg-[#C63D2F]/[0.04] p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#C63D2F]">應付匯款總金額</p>
                <p className="font-serif-gallery text-lg font-semibold text-[#C63D2F] mt-0.5">
                  {formatNTD(order.total_amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("amount", String(order.total_amount))}
                className="rounded-full border border-[#C63D2F]/35 bg-white px-2.5 py-1 text-[11px] text-[#C63D2F] hover:bg-[#C63D2F] hover:text-white shrink-0 cursor-pointer"
              >
                {copiedField === "amount" ? "✓ 已複製" : "複製金額"}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-[#5C6360] leading-relaxed">
            匯款截止時間：
            <strong className="text-[#1E1E20]">
              {formatDateTimeZh(order.payment_deadline)}
            </strong>
            （逾時未完成匯款，系統將自動取消訂單並釋出畫作供其他藏家購買）。
            {BANK_REMITTANCE_INFO.escrowNote}
          </p>
        </div>
      )}

      {/* 狀態：待匯款 -> 顯示「回報匯款資訊」表單 */}
      {order.status === "pending_payment" && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`rounded-2xl border border-[#DDDAD3] bg-white ${
            compact ? "p-4" : "p-5 sm:p-6"
          } space-y-4`}
        >
          <div>
            <h4 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
              回報匯款資訊（人工核帳用）
            </h4>
            <p className="text-xs text-[#5C6360] mt-0.5">
              完成轉帳後，請填寫您的「匯款帳號後五碼」與轉帳時間備註，送出後訂單將立即進入人工核帳佇列。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label
                htmlFor={`remittance-last-five-${order.order_id}`}
                className="block font-semibold text-[#1E1E20]"
              >
                匯款帳號後五碼 *（限 5 碼數字）
              </label>
              <input
                id={`remittance-last-five-${order.order_id}`}
                type="text"
                inputMode="numeric"
                maxLength={5}
                required
                value={lastFive}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 5);
                  setLastFive(digitsOnly);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="例如：84921"
                className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 font-mono text-sm tracking-[0.22em] text-[#1E1E20] placeholder:font-sans placeholder:tracking-normal placeholder:text-[#A8A29E] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`remittance-note-${order.order_id}`}
                className="block font-semibold text-[#1E1E20]"
              >
                匯款時間／備註（選填）
              </label>
              <input
                id={`remittance-note-${order.order_id}`}
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：12/03 21:30 網銀轉帳、匯款人姓名"
                className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs sm:text-sm text-[#1E1E20] placeholder:text-[#A8A29E] focus:border-[#C63D2F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900"
            >
              {successMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-[#5C6360]">
              送出後訂單狀態將轉為 <strong className="text-[#1E1E20]">verifying（待人工核帳）</strong>
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#C63D2F] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#A83226] disabled:opacity-55 transition-colors cursor-pointer"
            >
              {submitting ? "送出回報中..." : "送出匯款後五碼"}
            </button>
          </div>
        </form>
      )}

      {/* 狀態：已回報後五碼，核帳中 */}
      {order.status === "verifying" && (
        <div
          role="status"
          className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 sm:p-5 space-y-2 text-xs text-sky-950"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-sm">
              ✓ {statusMeta.label}
            </p>
            <span className="rounded-full bg-white border border-sky-300 px-3 py-0.5 font-mono text-xs font-semibold text-sky-900">
              後五碼：{order.remittance_last_five}
            </span>
          </div>
          <p className="leading-relaxed text-sky-900">
            回報時間：{formatDateTimeZh(order.remittance_reported_at)}
            {order.remittance_note ? ` · 備註：${order.remittance_note}` : ""}
          </p>
          <p className="text-[11px] text-sky-800">
            畫作已持續為您鎖定保留中，管理員於後台核對銀行入帳並確認收款後，畫作即轉為您的正式典藏並啟動 7 天鑑賞期履約託管（Escrow）與出貨排程。
          </p>
        </div>
      )}

      {/* 狀態：核帳通過已收款 */}
      {order.status === "paid" && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 space-y-1.5 text-xs text-emerald-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-sm">✓ {statusMeta.label}</p>
            <span className="font-mono text-[11px] text-emerald-800">
              核帳完成：{formatDateTimeZh(order.paid_at)}
            </span>
          </div>
          {order.remittance_last_five && (
            <p className="text-emerald-900">
              核對匯款帳號後五碼：
              <span className="font-mono font-semibold">
                {order.remittance_last_five}
              </span>
            </p>
          )}
          {order.admin_review_note && (
            <p className="text-[11px] text-emerald-800 leading-relaxed">
              管理員備註：{order.admin_review_note}
            </p>
          )}
        </div>
      )}

      {/* 狀態：已取消／逾時釋出 */}
      {order.status === "cancelled" && (
        <div className="rounded-2xl border border-[#D6D3D1] bg-stone-100/80 p-4 sm:p-5 space-y-1.5 text-xs text-[#44403C]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-sm">{statusMeta.label}</p>
            <span className="font-mono text-[11px] text-[#5C6360]">
              取消時間：{formatDateTimeZh(order.cancelled_at)}
            </span>
          </div>
          {order.admin_review_note && (
            <p className="text-xs text-[#5C6360] leading-relaxed">
              說明：{order.admin_review_note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
