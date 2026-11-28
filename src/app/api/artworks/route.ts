import { NextRequest, NextResponse } from "next/server";
import {
  ArtworkOrientation,
  ArtworkStatus,
  EditionType,
  ListingStatus,
  ListingType,
  OfferMode,
  ProvenanceEventType,
  RentedBuyoutPolicy,
  SellerBadge,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface CreateArtworkPayload {
  mode?: "primary_artist" | "secondary_or_anonymous";
  sellerId?: string;
  sellerBadge?: SellerBadge;
  sellerDisplayLabel?: string;
  // 創作者設定
  artistMode?: "self" | "existing" | "new" | "anonymous";
  artistId?: string;
  newArtistName?: string;
  newArtistLocation?: string;
  // 作品核心資訊
  title?: string;
  creationYear?: number | null;
  medium?: string;
  support?: string;
  framing?: string;
  heightCm?: number;
  widthCm?: number;
  depthCm?: number;
  editionType?: EditionType;
  editionNumber?: string;
  styleTags?: string[];
  dominantColors?: string[];
  // 銷售與租賃策略
  offerMode?: OfferMode;
  price?: number | null;
  monthlyRentPrice?: number | null;
  rentedBuyoutPolicy?: RentedBuyoutPolicy;
  // 品況、來源與法律聲明
  conditionReport?: string;
  provenanceNote?: string;
  legalDeclarationAccepted?: boolean;
  // R2 圖片
  primaryImageUrl?: string;
  detailImageUrls?: string[];
}

function inferOrientation(
  heightCm: number,
  widthCm: number
): ArtworkOrientation {
  const ratio = widthCm / Math.max(1, heightCm);
  if (ratio >= 1.75) return ArtworkOrientation.PANORAMIC;
  if (ratio > 1.1) return ArtworkOrientation.LANDSCAPE;
  if (ratio < 0.9) return ArtworkOrientation.PORTRAIT;
  return ArtworkOrientation.SQUARE;
}

async function generateNextPermanentIds(): Promise<{
  artworkId: string;
  coaSerial: string;
}> {
  const existing = await prisma.artworks.findMany({
    select: { artwork_id: true },
    orderBy: { artwork_id: "desc" },
    take: 50,
  });

  let maxSeq = 10;
  for (const row of existing) {
    const match = /^ART-2026-(\d+)$/.exec(row.artwork_id);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxSeq) maxSeq = n;
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(5, "0");
  return {
    artworkId: `ART-2026-${nextSeq}`,
    coaSerial: `COA-2026-${nextSeq}`,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateArtworkPayload;
    const mode = body.mode ?? "primary_artist";
    const title = body.title?.trim() ?? "";
    const medium = body.medium?.trim() ?? "";
    const heightCm = Number(body.heightCm);
    const widthCm = Number(body.widthCm);
    const depthCm = body.depthCm ? Number(body.depthCm) : 4;
    const offerMode = body.offerMode ?? OfferMode.SALE_ONLY;
    const price = body.price != null ? Number(body.price) : null;
    const monthlyRentPrice =
      body.monthlyRentPrice != null ? Number(body.monthlyRentPrice) : null;

    if (!title || !medium) {
      return NextResponse.json(
        { error: "請填寫作品名稱與媒材。" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(heightCm) || heightCm <= 0 || !Number.isFinite(widthCm) || widthCm <= 0) {
      return NextResponse.json(
        { error: "請填寫有效的作品真實尺寸（高 × 寬公分數）。" },
        { status: 400 }
      );
    }

    if (
      (offerMode === OfferMode.SALE_ONLY || offerMode === OfferMode.SALE_AND_RENT) &&
      (!price || price <= 0)
    ) {
      return NextResponse.json(
        { error: "開放購買的作品必須填寫有效售價。" },
        { status: 400 }
      );
    }

    const isRentable =
      offerMode === OfferMode.RENT_ONLY || offerMode === OfferMode.SALE_AND_RENT;
    if (isRentable && (!monthlyRentPrice || monthlyRentPrice <= 0)) {
      return NextResponse.json(
        { error: "開放租賃的作品必須填寫有效月租金。" },
        { status: 400 }
      );
    }

    // 模式 B 強制檢查：來源說明、品況報告、合法所有權與非贗品法律聲明
    if (mode === "secondary_or_anonymous") {
      if (!body.provenanceNote?.trim() || body.provenanceNote.trim().length < 5) {
        return NextResponse.json(
          { error: "二手或佚名作品上架必須填寫完整的作品來源說明（provenance_note）。" },
          { status: 400 }
        );
      }
      if (!body.conditionReport?.trim() || body.conditionReport.trim().length < 5) {
        return NextResponse.json(
          { error: "二手或佚名作品上架必須填寫完整的最新品況報告（condition_report）。" },
          { status: 400 }
        );
      }
      if (!body.legalDeclarationAccepted) {
        return NextResponse.json(
          { error: "請勾選「合法所有權與非贗品法律聲明」後方可送審。" },
          { status: 400 }
        );
      }
    }

    const { artworkId, coaSerial } = await generateNextPermanentIds();
    const orientation = inferOrientation(heightCm, widthCm);
    const sellerId = body.sellerId?.trim() || "seller-artist-lin";
    const sellerBadge: SellerBadge =
      body.sellerBadge ??
      (mode === "primary_artist"
        ? SellerBadge.Artist
        : SellerBadge.Gallery_Dealer);

    const primaryImageUrl =
      body.primaryImageUrl?.trim() ||
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1400";
    const detailImageUrls = Array.isArray(body.detailImageUrls)
      ? body.detailImageUrls.filter(
          (u): u is string => typeof u === "string" && u.trim().length > 0
        )
      : [];

    const created = await prisma.$transaction(async (tx) => {
      let resolvedArtistId: string | null = null;
      let isAnonymous = false;

      if (mode === "primary_artist" || body.artistMode === "self") {
        const linked = await tx.artists_Directory.findUnique({
          where: { linked_seller_id: sellerId },
        });
        resolvedArtistId = linked?.artist_id ?? body.artistId ?? "ARTIST-2026-0001";
      } else if (body.artistMode === "anonymous") {
        isAnonymous = true;
        resolvedArtistId = null;
      } else if (body.artistMode === "new" && body.newArtistName?.trim()) {
        const newArtist = await tx.artists_Directory.create({
          data: {
            display_name: body.newArtistName.trim(),
            location: body.newArtistLocation?.trim() || "亞洲當代",
            bio: "透過賣家工作台建檔之創作者名錄。",
          },
        });
        resolvedArtistId = newArtist.artist_id;
      } else {
        resolvedArtistId = body.artistId?.trim() || null;
        if (!resolvedArtistId) isAnonymous = true;
      }

      const artwork = await tx.artworks.create({
        data: {
          artwork_id: artworkId,
          artist_id: resolvedArtistId,
          is_anonymous: isAnonymous,
          title,
          creation_year: body.creationYear ?? new Date().getFullYear(),
          medium,
          support: body.support?.trim() || "亞麻畫布 Linen Canvas",
          framing: body.framing?.trim() || "原木浮框",
          dimensions: {
            height_cm: heightCm,
            width_cm: widthCm,
            depth_cm: depthCm,
          },
          orientation,
          style_tags:
            body.styleTags && body.styleTags.length > 0
              ? body.styleTags
              : ["當代藝術"],
          subject_tags: [],
          dominant_colors:
            body.dominantColors && body.dominantColors.length > 0
              ? body.dominantColors
              : ["#1C1917", "#E9DFD3"],
          edition_type: body.editionType ?? EditionType.UNIQUE_ORIGINAL,
          edition_number: body.editionNumber?.trim() || null,
          coa_serial_number:
            mode === "primary_artist" ? coaSerial : `${coaSerial}-SEC`,
          primary_image_url: primaryImageUrl,
          detail_image_urls: detailImageUrls,
          is_rentable: isRentable,
          monthly_rent_price: isRentable ? monthlyRentPrice : null,
          rented_buyout_policy:
            body.rentedBuyoutPolicy ?? RentedBuyoutPolicy.ROFR_48H,
          royalty_rate_bps: isAnonymous ? 0 : 800,
          current_status: ArtworkStatus.Under_Review,
          current_owner_id: sellerId,
          current_owner_label:
            body.sellerDisplayLabel?.trim() ||
            (mode === "primary_artist" ? "原創藝術家工作室" : "認證賣家"),
        },
      });

      const listing = await tx.listings.create({
        data: {
          artwork_id: artwork.artwork_id,
          seller_id: sellerId,
          seller_badge: sellerBadge,
          seller_kyc_verified: true,
          listing_type:
            mode === "primary_artist"
              ? ListingType.Primary_Artist
              : ListingType.Secondary_Dealer,
          offer_mode: offerMode,
          price,
          condition_report:
            body.conditionReport?.trim() ||
            "原創工作室全新直出，附藝術家親簽真品保證書 (COA)。",
          provenance_note:
            body.provenanceNote?.trim() ||
            "原創藝術家首次於平台公開建檔直售。",
          current_photos: [primaryImageUrl, ...detailImageUrls],
          status: ListingStatus.Pending_Review,
        },
      });

      await tx.provenance_History.create({
        data: {
          artwork_id: artwork.artwork_id,
          event_date: new Date(),
          event_type: ProvenanceEventType.Created_Listed,
          owner_display_label:
            body.sellerDisplayLabel?.trim() ||
            (mode === "primary_artist" ? "原創藝術家工作室" : "認證畫廊／藏家"),
          note:
            mode === "primary_artist"
              ? `透過賣家工作台建檔直售，核發永久編號 ${artwork.artwork_id} 與 COA ${artwork.coa_serial_number}。`
              : `透過二級／佚名通道建檔送審（已簽署合法所有權與非贗品法律聲明）。`,
        },
      });

      return { artwork, listing };
    });

    return NextResponse.json(
      {
        message: `作品《${created.artwork.title}》建檔送審成功！`,
        artworkId: created.artwork.artwork_id,
        coaSerialNumber: created.artwork.coa_serial_number,
        listingId: created.listing.listing_id,
        status: created.artwork.current_status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/artworks] 建檔上架失敗:", error);
    return NextResponse.json(
      { error: "建立作品上架單失敗，請檢查欄位後再試" },
      { status: 500 }
    );
  }
}
