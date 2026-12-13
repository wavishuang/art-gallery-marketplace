"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RemittanceReportCard } from "@/components/orders/RemittanceReportCard";
import {
  formatDateTimeZh,
  getOrderStatusMeta,
  type OrderDTO,
} from "@/lib/bank-info";
import { formatNTD } from "@/types/artwork";

export function OrderCompleteClient({
  initialOrder,
}: {
  initialOrder: OrderDTO;
}) {
  const [order, setOrder] = useState<OrderDTO>(initialOrder);
  const statusMeta = getOrderStatusMeta(order.status);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      {/* 頂部訂單狀態標頭 */}
      <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
          <span className="font-mono text-xs text-[#5C6360]">
            訂單編號：{order.order_id}
          </span>
        </div>

        <h1 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1E1E20]">
          {order.status === "pending_payment"
            ? "訂單已建立，畫作已為您專屬保留 24 小時"
            : order.status === "verifying"
            ? "已收到您的匯款後五碼，待管理員人工核帳"
            : order.status === "paid"
            ? "收款核帳通過！進入 7 天鑑賞期履約託管（Escrow）與出貨"
            : "此訂單已取消，畫作已釋出"}
        </h1>

        <p className="text-xs sm:text-sm text-[#5C6360] leading-relaxed">
          {statusMeta.desc}
        </p>

        {/* 作品與買家摘要 */}
        <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-16 w-20 rounded-lg overflow-hidden bg-stone-100 shrink-0">
              {order.artwork.primary_image_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={order.artwork.primary_image_url}
                  alt={order.artwork.title}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="font-mono text-[11px] text-[#5C6360]">
                {order.artwork.artwork_id} · 建立於{" "}
                {formatDateTimeZh(order.created_at)}
              </p>
              <Link
                href={`/artwork/${order.artwork.artwork_id}`}
                className="font-serif-gallery text-base font-semibold text-[#1E1E20] hover:text-[#C63D2F] block truncate"
              >
                {order.artwork.title}
              </Link>
              <p className="text-xs text-[#5C6360] truncate">
                {order.artwork.artist_name} · {order.shipping_label}
              </p>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <p className="text-[11px] text-[#5C6360]">應付總計</p>
            <p className="font-serif-gallery text-xl font-semibold text-[#C63D2F]">
              {formatNTD(order.total_amount)}
            </p>
            <p className="text-[11px] text-[#5C6360]">
              收件人：{order.buyer_name}
            </p>
          </div>
        </div>
      </section>

      {/* 銀行匯款資訊與後五碼回報表單 */}
      <RemittanceReportCard order={order} onUpdated={setOrder} />

      {/* 底部快速導引 */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
        <Link
          href="/dashboard?tab=orders"
          className="rounded-full bg-[#0B3D36] px-5 py-2.5 font-medium text-[#F7F5EF] hover:bg-[#C63D2F] transition-colors"
        >
          前往「我的訂單」追蹤核帳進度 →
        </Link>
        <div className="flex flex-wrap items-center gap-4 text-[#5C6360]">
          <Link
            href={`/artwork/${order.artwork.artwork_id}`}
            className="hover:text-[#1E1E20] underline underline-offset-4"
          >
            檢視作品保留狀態頁
          </Link>
          <Link
            href="/explore"
            className="hover:text-[#1E1E20] underline underline-offset-4"
          >
            繼續瀏覽畫廊
          </Link>
        </div>
      </div>
    </div>
  );
}
