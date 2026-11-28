import { NextRequest, NextResponse } from "next/server";
import {
  ArtworkStatus,
  ListingStatus,
  ProvenanceEventType,
  RentalSwapStatus,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      logId?: string;
      buyerUserId?: string;
      buyerDisplayLabel?: string;
    };

    const logId = body.logId?.trim();
    if (!logId) {
      return NextResponse.json(
        { error: "缺少必要參數 logId" },
        { status: 400 }
      );
    }

    const log = await prisma.rental_Item_Logs.findUnique({
      where: { log_id: logId },
      include: {
        contract: true,
        artwork: {
          include: {
            listings: { orderBy: { created_at: "desc" }, take: 1 },
          },
        },
      },
    });

    if (!log) {
      return NextResponse.json(
        { error: "找不到該筆租賃明細紀錄" },
        { status: 404 }
      );
    }

    if (
      log.swap_status === RentalSwapStatus.Bought_Out ||
      log.swap_status === RentalSwapStatus.Returned
    ) {
      return NextResponse.json(
        { error: "該租賃項目已結案或已買斷" },
        { status: 409 }
      );
    }

    const activeListing = log.artwork.listings[0] ?? null;
    const originalPrice = Number(activeListing?.price ?? 0);
    const cumulativeRentPaid = Number(log.cumulative_rent_paid);
    // 以租代買 100% 累積租金折抵
    const rentCreditApplied = Math.min(originalPrice, cumulativeRentPaid);
    const finalBalance = Math.max(0, originalPrice - rentCreditApplied);

    const buyerUserId = body.buyerUserId?.trim() || log.contract.renter_user_id;
    const buyerDisplayLabel =
      body.buyerDisplayLabel?.trim() || "認證租轉買藏家 (台北)";

    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
      await tx.rental_Item_Logs.update({
        where: { log_id: log.log_id },
        data: {
          swap_status: RentalSwapStatus.Bought_Out,
          actual_return_date: now,
        },
      });

      const updatedArtwork = await tx.artworks.update({
        where: { artwork_id: log.artwork_id },
        data: {
          current_status: ArtworkStatus.In_Collection,
          current_owner_id: buyerUserId,
          current_owner_label: buyerDisplayLabel,
        },
      });

      if (activeListing) {
        await tx.listings.update({
          where: { listing_id: activeListing.listing_id },
          data: { status: ListingStatus.Sold },
        });
      }

      const provenance = await tx.provenance_History.create({
        data: {
          artwork_id: log.artwork_id,
          event_date: now,
          event_type: ProvenanceEventType.Sold,
          owner_display_label: buyerDisplayLabel,
          note: `透過「以租代買 (Rent-to-Own)」100% 折抵累積租金 NT$ ${rentCreditApplied.toLocaleString()}，支付買斷尾款 NT$ ${finalBalance.toLocaleString()} 完成所有權移轉。`,
        },
      });

      return { updatedArtwork, provenance };
    });

    return NextResponse.json({
      message: `恭喜！《${log.artwork.title}》已完成以租代買所有權移轉，並正式寫入永久流轉履歷。`,
      artworkId: log.artwork_id,
      newStatus: result.updatedArtwork.current_status,
      originalPrice,
      rentCreditApplied,
      finalBalance,
      provenanceId: result.provenance.history_id,
    });
  } catch (error) {
    console.error("[POST /api/rentals/buyout] 以租代買失敗:", error);
    return NextResponse.json(
      { error: "以租代買結算失敗，請稍後再試" },
      { status: 500 }
    );
  }
}
