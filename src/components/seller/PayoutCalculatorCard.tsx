"use client";

import React from "react";
import { formatNTD } from "@/types/artwork";

export interface PayoutCalculatorCardProps {
  price: number;
  listingType: "Primary_Artist" | "Secondary_Dealer" | "Platform_Relist";
  hasLinkedArtist: boolean;
  customCommissionRate?: number; // 例如 0.30, 0.20, 0.15
  isRentable?: boolean;
  monthlyRentPrice?: number;
}

function resolveCommissionRate(
  listingType: PayoutCalculatorCardProps["listingType"],
  customRate?: number
): number {
  if (typeof customRate === "number" && customRate >= 0 && customRate < 1) {
    return customRate;
  }
  if (listingType === "Primary_Artist") return 0.3;
  if (listingType === "Secondary_Dealer") return 0.2;
  return 0.15; // Platform_Relist
}

function getListingTypeLabel(
  listingType: PayoutCalculatorCardProps["listingType"]
): string {
  if (listingType === "Primary_Artist") return "一級原創直售";
  if (listingType === "Secondary_Dealer") return "畫廊／二手委託";
  return "平台藏品二次展售 (Relist)";
}

export function PayoutCalculatorCard({
  price,
  listingType,
  hasLinkedArtist,
  customCommissionRate,
  isRentable = false,
  monthlyRentPrice = 0,
}: PayoutCalculatorCardProps) {
  const safePrice = Number.isFinite(price) && price > 0 ? Math.round(price) : 0;
  const safeMonthlyRent =
    Number.isFinite(monthlyRentPrice) && monthlyRentPrice > 0
      ? Math.round(monthlyRentPrice)
      : 0;

  if (safePrice <= 0 && (!isRentable || safeMonthlyRent <= 0)) {
    return (
      <div className="rounded-xl border border-dashed border-[#DDDAD3] bg-[#F7F5EF] px-4 py-3 text-xs text-[#5C6360]">
        輸入有效定價或月租金後，系統將即時試算扣除平台佣金與追續權版稅後的預估實得淨額。
      </div>
    );
  }

  const commissionRate = resolveCommissionRate(
    listingType,
    customCommissionRate
  );
  const commissionAmount = Math.round(safePrice * commissionRate);

  // 僅 Platform_Relist 且具原創藝術家連結時扣除 8% 追續權版稅
  const applyRoyalty = listingType === "Platform_Relist" && hasLinkedArtist;
  const royaltyRate = applyRoyalty ? 0.08 : 0;
  const royaltyAmount = applyRoyalty ? Math.round(safePrice * royaltyRate) : 0;

  const netSalePayout = Math.max(
    0,
    safePrice - commissionAmount - royaltyAmount
  );

  // 租賃賣家分潤：扣除 30% 平台營運與藝術運輸保險費後實得 70%
  const rentalPlatformFee = Math.round(safeMonthlyRent * 0.3);
  const netMonthlyRentalPayout = Math.max(
    0,
    safeMonthlyRent - rentalPlatformFee
  );

  return (
    <div
      data-testid="payout-calculator-card"
      className="rounded-2xl border border-[#DDDAD3] bg-gradient-to-br from-[#F7F5EF] via-white to-[#F7F5EF] p-4 sm:p-5 space-y-3.5 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#DDDAD3]">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#0B3D36] text-[10px] font-semibold text-[#F7F5EF]">
            試
          </span>
          <h4 className="text-xs font-semibold text-[#1E1E20] tracking-wide">
            售價即時收益試算明細
          </h4>
        </div>
        <span className="rounded-full bg-[#F7F5EF] border border-[#DDDAD3] px-2.5 py-0.5 text-[10px] font-medium text-[#5C6360]">
          {getListingTypeLabel(listingType)}
        </span>
      </div>

      {safePrice > 0 && (
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between text-[#5C6360]">
            <span>作品買斷定價</span>
            <span className="font-medium text-[#1E1E20]">
              {formatNTD(safePrice)}
            </span>
          </div>

          <div className="flex items-center justify-between text-[#5C6360]">
            <span>
              平台服務佣金 ({Math.round(commissionRate * 100)}%)
            </span>
            <span className="font-medium text-[#5C6360]">
              - {formatNTD(commissionAmount)}
            </span>
          </div>

          {applyRoyalty && (
            <div className="flex items-center justify-between text-[#C63D2F]">
              <span>原創藝術家追續權版稅 (8%)</span>
              <span className="font-medium">- {formatNTD(royaltyAmount)}</span>
            </div>
          )}

          <div className="pt-2.5 mt-1 border-t border-[#DDDAD3] flex items-baseline justify-between gap-2">
            <span className="font-semibold text-[#1E1E20]">
              預估賣家實得淨額
            </span>
            <span
              data-testid="payout-net-sale"
              className="font-serif-gallery text-xl font-bold text-[#C63D2F]"
            >
              {formatNTD(netSalePayout)}
            </span>
          </div>
        </div>
      )}

      {isRentable && safeMonthlyRent > 0 && (
        <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-[11px] text-[#5C6360]">
            <span>
              開放租賃月租定價 {formatNTD(safeMonthlyRent)}（扣 30% 營運與運輸險）
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium text-[#1E1E20]">
              預估每月租賃實得淨額（70%）
            </span>
            <span
              data-testid="payout-net-rent"
              className="font-serif-gallery text-base font-semibold text-emerald-800"
            >
              {formatNTD(netMonthlyRentalPayout)} / 月
            </span>
          </div>
        </div>
      )}

      <p className="text-[11px] text-[#5C6360] leading-relaxed">
        * 款項採 14 天鑑賞期資金託管（Escrow）機制，買家安全簽收且滿 14 天鑑賞期無異議後，系統將於 2 個營業日內自動撥款至您已通過 KYC 實名認證的收款帳戶。
      </p>
    </div>
  );
}
