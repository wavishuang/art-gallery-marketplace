import { NextRequest, NextResponse } from "next/server";
import {
  ArtworkStatus,
  ListingStatus,
  ListingType,
  OfferMode,
  SellerBadge,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface RelistRouteParams {
  params: Promise<{ artwork_id: string }>;
}

export async function POST(
  request: NextRequest,
  { params }: RelistRouteParams
) {
  try {
    const { artwork_id } = await params;
    const body = (await request.json()) as {
      sellerId?: string;
      price?: number;
      conditionReport?: string;
      verificationPhotos?: string[];
    };

    const price = Number(body.price);
    const conditionReport = body.conditionReport?.trim() ?? "";
    const verificationPhotos = Array.isArray(body.verificationPhotos)
      ? body.verificationPhotos.filter(
          (u): u is string => typeof u === "string" && u.trim().length > 0
        )
      : [];

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "請填寫有效的本次轉售定價（需大於 0）" },
        { status: 400 }
      );
    }

    if (conditionReport.length < 5) {
      return NextResponse.json(
        { error: "請填寫完整最新品況說明（至少 5 個字）" },
        { status: 400 }
      );
    }

    const artwork = await prisma.artworks.findUnique({
      where: { artwork_id },
      include: {
        artist: true,
        watchlists: { select: { watch_id: true } },
      },
    });

    if (!artwork) {
      return NextResponse.json(
        { error: `找不到永久作品編號 ${artwork_id}` },
        { status: 404 }
      );
    }

    if (artwork.current_status !== ArtworkStatus.In_Collection) {
      return NextResponse.json(
        {
          error: `目前作品狀態為 ${artwork.current_status}，僅「私人收藏中 (In_Collection)」的藏品可申請一鍵再次展售。`,
        },
        { status: 409 }
      );
    }

    const sellerId =
      body.sellerId?.trim() || artwork.current_owner_id || "collector-lin-vip";
    const platformFeeRate = 0.15;
    const royaltyRate = artwork.is_anonymous
      ? 0
      : (artwork.royalty_rate_bps || 800) / 10000;
    const platformFee = Math.round(price * platformFeeRate);
    const artistRoyalty = Math.round(price * royaltyRate);
    const netPayout = Math.max(0, price - platformFee - artistRoyalty);

    const photosToStore =
      verificationPhotos.length > 0
        ? verificationPhotos
        : artwork.primary_image_url
        ? [artwork.primary_image_url]
        : [];

    const result = await prisma.$transaction(async (tx) => {
      const listing = await tx.listings.create({
        data: {
          artwork_id: artwork.artwork_id,
          seller_id: sellerId,
          seller_badge: SellerBadge.Collector,
          seller_kyc_verified: true,
          listing_type: ListingType.Platform_Relist,
          offer_mode: OfferMode.SALE_ONLY,
          price,
          condition_report: conditionReport,
          provenance_note: `藏家透過「我的藏品庫」一鍵再次展售，沿用永久編號 ${artwork.artwork_id} 與 COA ${artwork.coa_serial_number ?? "檔案"}，等待 Admin 比對實拍照審核。`,
          current_photos: photosToStore,
          status: ListingStatus.Pending_Review,
        },
      });

      const updatedArtwork = await tx.artworks.update({
        where: { artwork_id: artwork.artwork_id },
        data: {
          current_status: ArtworkStatus.Under_Review,
        },
      });

      return { listing, updatedArtwork };
    });

    return NextResponse.json(
      {
        message:
          "已送出一鍵再次展售申請！作品已轉為 Under_Review，Admin 核對實拍照後將自動上架並通知所有追蹤者。",
        artworkId: artwork.artwork_id,
        newStatus: result.updatedArtwork.current_status,
        listingId: result.listing.listing_id,
        watcherCountToNotify: artwork.watchlists.length,
        payoutBreakdown: {
          grossPrice: price,
          platformFee,
          platformFeeRate: 0.15,
          artistRoyalty,
          royaltyRate,
          netPayout,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/artworks/[artwork_id]/relist] 失敗:", error);
    return NextResponse.json(
      { error: "送出再次展售申請失敗，請稍後再試" },
      { status: 500 }
    );
  }
}
