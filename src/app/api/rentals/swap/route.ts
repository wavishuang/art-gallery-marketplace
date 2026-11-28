import { NextRequest, NextResponse } from "next/server";
import {
  ArtworkStatus,
  RentalContractStatus,
  RentalSwapStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      contractId?: string;
      currentLogId?: string;
      newArtworkId?: string;
    };

    const contractId = body.contractId?.trim();
    const currentLogId = body.currentLogId?.trim();
    const newArtworkId = body.newArtworkId?.trim();

    if (!contractId || !currentLogId || !newArtworkId) {
      return NextResponse.json(
        { error: "缺少必要參數（contractId, currentLogId, newArtworkId）" },
        { status: 400 }
      );
    }

    const [contract, currentLog, newArtwork] = await Promise.all([
      prisma.rental_Contracts.findUnique({
        where: { contract_id: contractId },
      }),
      prisma.rental_Item_Logs.findUnique({
        where: { log_id: currentLogId },
      }),
      prisma.artworks.findUnique({
        where: { artwork_id: newArtworkId },
        include: {
          listings: { orderBy: { created_at: "desc" }, take: 1 },
        },
      }),
    ]);

    if (!contract || contract.status !== RentalContractStatus.Active) {
      return NextResponse.json(
        { error: "找不到啟用中的租賃合約" },
        { status: 404 }
      );
    }

    if (contract.swap_quota_remaining <= 0) {
      return NextResponse.json(
        { error: "本月免費換畫額度已用畢，請於下月續約週期再申請。" },
        { status: 409 }
      );
    }

    if (!currentLog || currentLog.contract_id !== contract.contract_id) {
      return NextResponse.json(
        { error: "找不到對應的在租作品紀錄" },
        { status: 404 }
      );
    }

    if (
      !newArtwork ||
      newArtwork.current_status !== ArtworkStatus.Available ||
      !newArtwork.is_rentable
    ) {
      return NextResponse.json(
        { error: "所選新作品目前不可預約租賃換畫，請挑選其他作品。" },
        { status: 409 }
      );
    }

    const newPrice = Number(newArtwork.listings[0]?.price ?? 0);
    const tierLimit = Number(contract.tier_artwork_value_limit);
    if (newPrice > tierLimit) {
      return NextResponse.json(
        {
          error: `所選畫作估值（NT$ ${newPrice.toLocaleString()}）超過合約額度上限（NT$ ${tierLimit.toLocaleString()}）。`,
        },
        { status: 400 }
      );
    }

    const scheduledDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    const nextReturnDate = new Date(
      scheduledDate.getTime() + 90 * 24 * 60 * 60 * 1000
    );

    const result = await prisma.$transaction(async (tx) => {
      await tx.rental_Item_Logs.update({
        where: { log_id: currentLog.log_id },
        data: {
          swap_status: RentalSwapStatus.Swap_Requested,
          expected_return_date: scheduledDate,
        },
      });

      const createdLog = await tx.rental_Item_Logs.create({
        data: {
          contract_id: contract.contract_id,
          artwork_id: newArtwork.artwork_id,
          rent_start_date: scheduledDate,
          expected_return_date: nextReturnDate,
          cumulative_rent_paid: 0,
          buyout_credit_rate: 1.0,
          swap_status: RentalSwapStatus.Scheduled_Delivery,
          packing_proof_photos: [],
        },
      });

      await tx.artworks.update({
        where: { artwork_id: newArtwork.artwork_id },
        data: { current_status: ArtworkStatus.Reserved },
      });

      const updatedContract = await tx.rental_Contracts.update({
        where: { contract_id: contract.contract_id },
        data: {
          swap_quota_remaining: { decrement: 1 },
        },
      });

      return { createdLog, updatedContract };
    });

    return NextResponse.json(
      {
        message: `已排定「送新畫《${newArtwork.title}》＋收舊畫」同步物流換畫，預計於 ${scheduledDate.toISOString().slice(0, 10)} 抵達。`,
        newLogId: result.createdLog.log_id,
        swapQuotaRemaining: result.updatedContract.swap_quota_remaining,
        scheduledDate: scheduledDate.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/rentals/swap] 預約換畫失敗:", error);
    return NextResponse.json(
      { error: "預約換畫排程失敗，請稍後再試" },
      { status: 500 }
    );
  }
}
