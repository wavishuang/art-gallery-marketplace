"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ImageUploader,
  type UploadedImageItem,
} from "@/components/ui/ImageUploader";
import { PayoutCalculatorCard } from "@/components/seller/PayoutCalculatorCard";
import { AiPhotoEnhancer } from "@/components/seller/AiPhotoEnhancer";
import { StudioPhotoAndDetailsSection } from "@/components/seller/StudioPhotoAndDetailsSection";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import type {
  DescriptionStylesResult,
  PricingSuggestionResult,
} from "@/app/api/seller/ai-assist/route";
import type { StudioPortalData } from "@/lib/portals";
import { formatDateZh, formatNTD } from "@/types/artwork";

type StudioTab = "listing" | "fulfillment" | "earnings";

interface SellerPersona {
  id: string;
  name: string;
  badge: "Artist" | "Gallery_Dealer" | "Collector";
  badgeLabel: string;
  artistId: string | null;
  kycStatus: string;
  payoutAccount: string;
  defaultTrack: "primary_artist" | "secondary_or_anonymous";
}

const SELLER_PERSONAS: SellerPersona[] = [
  {
    id: "seller-artist-lin",
    name: "林澄川工作室 (Cheng-Chuan Lin)",
    badge: "Artist",
    badgeLabel: "Artist · 原創藝術家",
    artistId: "ARTIST-2026-0001",
    kycStatus: "KYC 實名驗證通過",
    payoutAccount: "玉山銀行 (808) ****-4821（已核驗自動撥款）",
    defaultTrack: "primary_artist",
  },
  {
    id: "dealer-songshan-gallery",
    name: "松菸當代畫廊 (Songshan Contemporary)",
    badge: "Gallery_Dealer",
    badgeLabel: "Gallery / Dealer · 簽約畫廊",
    artistId: null,
    kycStatus: "企業統編與 KYC 實名通過",
    payoutAccount: "國泰世華 (013) ****-9103（企業對公帳戶）",
    defaultTrack: "secondary_or_anonymous",
  },
  {
    id: "collector-wang-01",
    name: "私人藏家 Wang (台北大安)",
    badge: "Collector",
    badgeLabel: "Collector · 私人藏家",
    artistId: null,
    kycStatus: "個人實名 KYC 驗證通過",
    payoutAccount: "台新銀行 (812) ****-6230（已綁定）",
    defaultTrack: "secondary_or_anonymous",
  },
];

const DEMO_FULFILLMENTS = [
  {
    orderId: "ORD-2026-0912",
    artworkId: "ART-2026-00001",
    title: "晨霧中的淡海 (Tamsui Morning Mist)",
    buyerArea: "台北市信義區（白手套掛畫服務）",
    amount: 128000,
    dueDate: "2026/12/02",
    imageUrl:
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=900",
  },
  {
    orderId: "ORD-2026-0915",
    artworkId: "ART-2026-00009",
    title: "藍色溫室的午後 (Afternoon in the Blue Conservatory)",
    buyerArea: "台中市西區（防撞木箱藝術專車）",
    amount: 38000,
    dueDate: "2026/12/03",
    imageUrl:
      "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=900",
  },
];

export function StudioClient({
  initialData,
}: {
  initialData: StudioPortalData;
}) {
  const router = useRouter();
  const { openAiDrawerWithPrompt } = useStorefront();
  const [activeTab, setActiveTab] = useState<StudioTab>("listing");
  const [sellerId, setSellerId] = useState<string>("seller-artist-lin");

  const seller =
    SELLER_PERSONAS.find((s) => s.id === sellerId) ?? SELLER_PERSONAS[0];

  // =====================================
  // Tab 1：雙軌作品上架精靈狀態
  // =====================================
  const [listingTrack, setListingTrack] = useState<
    "primary_artist" | "secondary_or_anonymous"
  >("primary_artist");
  const [artistMode, setArtistMode] = useState<
    "existing" | "new" | "anonymous"
  >("existing");
  const [selectedArtistId, setSelectedArtistId] = useState<string>(
    initialData.artists[0]?.artist_id ?? "ARTIST-2026-0001"
  );
  const [newArtistName, setNewArtistName] = useState("");
  const [newArtistLocation, setNewArtistLocation] = useState("台北, 台灣");

  const [title, setTitle] = useState("");
  const [creationYear, setCreationYear] = useState("2026");
  const [medium, setMedium] = useState("油畫 Oil");
  const [support, setSupport] = useState("亞麻畫布 Linen Canvas");
  const [framing, setFraming] = useState("白橡木浮框 White Oak Floating Frame");
  const [heightCm, setHeightCm] = useState("90");
  const [widthCm, setWidthCm] = useState("120");
  const [depthCm, setDepthCm] = useState("4");

  const [offerMode, setOfferMode] = useState<
    "SALE_ONLY" | "RENT_ONLY" | "SALE_AND_RENT"
  >("SALE_AND_RENT");
  const [price, setPrice] = useState("118000");
  const [monthlyRentPrice, setMonthlyRentPrice] = useState("3800");
  const [buyoutPolicy, setBuyoutPolicy] = useState<
    "ROFR_48H" | "LOCKED" | "INSTANT_SWAP"
  >("ROFR_48H");

  const [artworkDescription, setArtworkDescription] = useState("");
  const [extractedColors, setExtractedColors] = useState<string[]>([
    "#2C4A6E",
    "#D8CFC4",
    "#C63D2F",
  ]);
  const [extractedStyleTags, setExtractedStyleTags] = useState<string[]>([
    "亞洲當代",
  ]);
  const [conditionReport, setConditionReport] = useState(
    "作品保存完好，無裂紋與修補紀錄，裝裱邊角完整。"
  );
  const [provenanceNote, setProvenanceNote] = useState("");
  const [legalAccepted, setLegalAccepted] = useState(false);

  const [mainImages, setMainImages] = useState<UploadedImageItem[]>([]);
  const [detailImages, setDetailImages] = useState<UploadedImageItem[]>([]);

  // AI 智慧上架助手狀態
  const [aiDescLoading, setAiDescLoading] = useState(false);
  const [aiDescResult, setAiDescResult] =
    useState<DescriptionStylesResult | null>(null);
  const [aiPricingLoading, setAiPricingLoading] = useState(false);
  const [aiPricingResult, setAiPricingResult] =
    useState<PricingSuggestionResult | null>(null);
  const [extractedSpaces, setExtractedSpaces] = useState<string[]>([
    "現代客廳主牆",
    "北歐留白空間",
    "商辦接待大廳",
  ]);
  const [showPhotoEnhancer, setShowPhotoEnhancer] = useState(false);

  const [submittingListing, setSubmittingListing] = useState(false);
  const [listingError, setListingError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    artworkId: string;
    coaSerialNumber: string;
    message: string;
  } | null>(null);

  // =====================================
  // Tab 2：出貨履約與裝箱存證狀態
  // =====================================
  const [trackingMap, setTrackingMap] = useState<Record<string, string>>({});
  const [carrierMap, setCarrierMap] = useState<Record<string, string>>({});
  const [packagingPhotos, setPackagingPhotos] = useState<
    Record<string, UploadedImageItem[]>
  >({});
  const [dispatchedOrders, setDispatchedOrders] = useState<string[]>([]);

  const handleSellerSwitch = (nextId: string) => {
    setSellerId(nextId);
    const next = SELLER_PERSONAS.find((s) => s.id === nextId);
    if (next) {
      setListingTrack(next.defaultTrack);
    }
  };

  const handleListingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setListingError(null);
    setCreatedResult(null);
    setSubmittingListing(true);

    try {
      const res = await fetch("/api/artworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: listingTrack,
          sellerId: seller.id,
          sellerBadge: seller.badge,
          sellerDisplayLabel: seller.name,
          artistMode:
            listingTrack === "primary_artist" ? "self" : artistMode,
          artistId:
            listingTrack === "primary_artist"
              ? seller.artistId ?? selectedArtistId
              : selectedArtistId,
          newArtistName,
          newArtistLocation,
          title,
          creationYear: Number(creationYear) || null,
          medium,
          support,
          framing,
          heightCm: Number(heightCm),
          widthCm: Number(widthCm),
          depthCm: Number(depthCm),
          offerMode,
          price: offerMode === "RENT_ONLY" ? null : Number(price),
          monthlyRentPrice:
            offerMode === "SALE_ONLY" ? null : Number(monthlyRentPrice),
          rentedBuyoutPolicy: buyoutPolicy,
          conditionReport,
          provenanceNote:
            listingTrack === "primary_artist"
              ? artworkDescription.trim() ||
                "原創藝術家工作室直出，附親簽真品保證書 (COA)。"
              : provenanceNote,
          styleTags: extractedStyleTags,
          dominantColors: extractedColors,
          legalDeclarationAccepted:
            listingTrack === "primary_artist" ? true : legalAccepted,
          primaryImageUrl: mainImages[0]?.url,
          detailImageUrls: detailImages.map((img) => img.url),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        artworkId?: string;
        coaSerialNumber?: string;
        message?: string;
      };

      if (!res.ok) {
        setListingError(data.error ?? "上架送審失敗");
      } else if (data.artworkId) {
        setCreatedResult({
          artworkId: data.artworkId,
          coaSerialNumber: data.coaSerialNumber ?? "",
          message: data.message ?? "作品已建檔送審！",
        });
        setTitle("");
        setMainImages([]);
        setDetailImages([]);
        router.refresh();
      }
    } catch {
      setListingError("網路連線異常，請稍後再試。");
    } finally {
      setSubmittingListing(false);
    }
  };

  const handleAiSuggestPricing = async () => {
    if (aiPricingLoading) return;
    setAiPricingLoading(true);
    try {
      const res = await fetch("/api/seller/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "suggest_pricing",
          title: title || "當代藝術新作",
          medium,
          support,
          framing,
          heightCm: Number(heightCm) || 90,
          widthCm: Number(widthCm) || 120,
          editionType: "UNIQUE_ORIGINAL",
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as PricingSuggestionResult;
        setAiPricingResult(data);
      }
    } finally {
      setAiPricingLoading(false);
    }
  };

  const handleAiGenerateDescription = async () => {
    if (aiDescLoading) return;
    setAiDescLoading(true);
    try {
      const res = await fetch("/api/seller/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_description",
          title: title || "未命名當代原作",
          medium,
          support,
          framing,
          heightCm: Number(heightCm) || 90,
          widthCm: Number(widthCm) || 120,
          imageUrl: mainImages[0]?.url,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as DescriptionStylesResult;
        setAiDescResult(data);
        if (data.dominant_colors.length > 0) {
          setExtractedColors(data.dominant_colors);
        }
        if (data.style_tags.length > 0) {
          setExtractedStyleTags(data.style_tags);
        }
        if (data.subject_tags && data.subject_tags.length > 0) {
          const w = Number(widthCm) || 120;
          const inferredSpaces =
            w >= 110
              ? ["大坪數客廳主牆", "企業接待大廳", "北歐簡約空間"]
              : w >= 75
              ? ["居家沙發主牆", "人文書房", "精品會客室"]
              : ["玄關端景牆", "茶室與臥室", "北歐溫潤小宅"];
          setExtractedSpaces(inferredSpaces);
        }
      }
    } finally {
      setAiDescLoading(false);
    }
  };

  const handleAiPriceAndDescCombo = async () => {
    await Promise.all([handleAiSuggestPricing(), handleAiGenerateDescription()]);
  };

  const handleOpenAiChatRefine = () => {
    const prompt = `我正在上架一件當代藝術作品，請協助我微調細節標籤與簡介文案：作品名稱「${
      title.trim() || "未命名新作"
    }」、媒材「${medium}」、尺寸「${heightCm}×${widthCm} cm」、目前主色票 ${extractedColors.join(
      " / "
    )}、風格標籤 ${extractedStyleTags.join(
      "、"
    )}、適合空間 ${extractedSpaces.join("、")}。請給我更精準的風格流派標籤與空間搭配建議。`;
    openAiDrawerWithPrompt(prompt);
  };

  // =====================================
  // Tab 3：收益與版稅帳務計算（真實資料庫）
  // =====================================
  const earningsSummary = useMemo(() => {
    const sellerArtworks = initialData.artworks.filter(
      (a) =>
        a.activeListing?.seller_id === seller.id ||
        (seller.artistId && a.artist_id === seller.artistId)
    );

    // 1. 一級直售估算收益（扣除 15% 平台佣金）
    const primaryDirectGross = sellerArtworks
      .filter(
        (a) =>
          a.activeListing?.seller_id === seller.id &&
          a.activeListing?.listing_type === "Primary_Artist"
      )
      .reduce((sum, a) => sum + (a.activeListing?.price ?? 0), 0);
    const primaryDirectNet = Math.round(primaryDirectGross * 0.85);

    // 2. 租賃按展示天數拆算收益（賣家分潤 70%）
    const sellerRentalLogs = initialData.rentalLogs.filter(
      (l) => l.owner_id === seller.id
    );
    const rentalGross = sellerRentalLogs.reduce(
      (sum, l) => sum + l.cumulative_rent_paid,
      0
    );
    const rentalShareNet = Math.round(rentalGross * 0.7);

    // 3. 二級轉售自動獲得之藝術家追續權版稅（5%~10%）
    const secondaryRelistedByOthers = initialData.artworks.filter(
      (a) =>
        seller.artistId &&
        a.artist_id === seller.artistId &&
        a.activeListing?.listing_type === "Platform_Relist"
    );
    const resaleRoyaltyTotal = secondaryRelistedByOthers.reduce((sum, a) => {
      const resalePrice = a.activeListing?.price ?? 0;
      const rate = (a.royalty_rate_bps || 800) / 10000;
      return sum + Math.round(resalePrice * rate);
    }, 0);

    return {
      primaryDirectGross,
      primaryDirectNet,
      rentalLogs: sellerRentalLogs,
      rentalShareNet,
      secondaryRelistedByOthers,
      resaleRoyaltyTotal,
      sellerArtworks,
    };
  }, [initialData, seller]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 1. 賣家身分與 KYC 實名驗證狀態列 */}
      <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                SELLER STUDIO
              </span>
              <span className="text-stone-300">·</span>
              <Link
                href="/dashboard"
                className="text-xs text-[#5C6360] hover:text-[#C63D2F] underline underline-offset-4"
              >
                切換至買家／藏家個人中心 (/dashboard) →
              </Link>
            </div>
            <h1 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1E1E20]">
              賣家工作台（藝術家 / 畫廊 / 藏家共用）
            </h1>
          </div>

          <div className="w-full lg:w-80 space-y-1">
            <label
              htmlFor="seller-persona"
              className="block text-[11px] font-semibold text-[#1E1E20]"
            >
              切換測試賣家身分
            </label>
            <select
              id="seller-persona"
              value={sellerId}
              onChange={(e) => handleSellerSwitch(e.target.value)}
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2 text-xs text-[#1E1E20] focus:border-[#0B3D36] focus:outline-none"
            >
              {SELLER_PERSONAS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.badge})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* KYC 實名與收款帳戶狀態橫條 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#DDDAD3] text-xs">
          <div className="rounded-xl bg-[#F7F5EF] border border-[#DDDAD3] p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] text-[#5C6360]">前台公開賣家標籤</p>
              <p className="font-semibold text-[#1E1E20] mt-0.5">
                {seller.badgeLabel}
              </p>
            </div>
            <span className="rounded-full bg-[#0B3D36] px-2.5 py-0.5 font-mono text-[10px] text-[#F7F5EF]">
              {seller.badge}
            </span>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5">
            <p className="text-[11px] text-emerald-800">後台 KYC 實名驗證</p>
            <p className="font-semibold text-emerald-950 mt-0.5">
              ✓ {seller.kycStatus}
            </p>
          </div>

          <div className="rounded-xl bg-[#F7F5EF] border border-[#DDDAD3] p-3.5">
            <p className="text-[11px] text-[#5C6360]">收款與版稅撥款帳戶</p>
            <p className="font-medium text-[#1E1E20] mt-0.5 truncate">
              {seller.payoutAccount}
            </p>
          </div>
        </div>
      </section>

      {/* 工作台分頁切換 */}
      <nav
        aria-label="賣家工作台模組"
        className="flex flex-wrap gap-2 border-b border-[#DDDAD3] pb-4"
      >
        {[
          { id: "listing" as const, label: "雙軌作品上架精靈 (New Listing)" },
          {
            id: "fulfillment" as const,
            label: `出貨履約與裝箱存證 (${DEMO_FULFILLMENTS.length})`,
          },
          { id: "earnings" as const, label: "收益與追續權版稅帳務總覽" },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-5 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-[#0B3D36] text-[#F7F5EF] border-[#0B3D36]"
                  : "bg-white text-[#5C6360] border-[#DDDAD3] hover:border-[#0B3D36] hover:text-[#1E1E20]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* ===================================================== */}
      {/* 模組 1：雙軌作品上架精靈 (POST /api/artworks) */}
      {/* ===================================================== */}
      {activeTab === "listing" && (
        <form onSubmit={handleListingSubmit} className="space-y-6">
          {/* 上架模式雙軌切換卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setListingTrack("primary_artist")}
              className={`rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                listingTrack === "primary_artist"
                  ? "border-[#C63D2F] bg-white ring-1 ring-[#C63D2F] shadow-xs"
                  : "border-[#DDDAD3] bg-white/60 hover:border-[#0B3D36]/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#0B3D36] px-2.5 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
                  模式 A · Primary Artist
                </span>
                {listingTrack === "primary_artist" && (
                  <span className="text-xs font-semibold text-[#C63D2F]">
                    ✓ 已選擇
                  </span>
                )}
              </div>
              <h2 className="font-serif-gallery text-lg font-semibold text-[#1E1E20] mt-2.5">
                藝術家本人直售建檔
              </h2>
              <p className="text-xs text-[#5C6360] mt-1 leading-relaxed">
                自動綁定創作者為本人，系統將核發唯一永久作品編號（
                <span className="font-mono">ART-2026-XXXXX</span>）與親簽{" "}
                <span className="font-mono">COA</span> 真品保證書編號，未來二級轉售永久享有 8% 追續權版稅。
              </p>
            </button>

            <button
              type="button"
              onClick={() => setListingTrack("secondary_or_anonymous")}
              className={`rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                listingTrack === "secondary_or_anonymous"
                  ? "border-[#C63D2F] bg-white ring-1 ring-[#C63D2F] shadow-xs"
                  : "border-[#DDDAD3] bg-white/60 hover:border-[#0B3D36]/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#B45309] px-2.5 py-0.5 text-[10px] font-medium text-white">
                  模式 B · Secondary / Anonymous
                </span>
                {listingTrack === "secondary_or_anonymous" && (
                  <span className="text-xs font-semibold text-[#C63D2F]">
                    ✓ 已選擇
                  </span>
                )}
              </div>
              <h2 className="font-serif-gallery text-lg font-semibold text-[#1E1E20] mt-2.5">
                藏家／畫廊二手或佚名上架
              </h2>
              <p className="text-xs text-[#5C6360] mt-1 leading-relaxed">
                支援指定既有藝術家、新建藝術家檔案，或勾選「作者不詳／佚名（Anonymous）」；須填寫完整來源、品況並簽署非贗品法律聲明。
              </p>
            </button>
          </div>

          {/* ===================================================== */}
          {/* 一、作品主圖上傳（橫幅滿版＋AI 自動判斷修圖與還原＋對話微調）
                  與其正下方的「AI 自動生成細節特寫（3–5 張＋左右 Slider＋增刪＋對話指定）」 */}
          {/* ===================================================== */}
          <StudioPhotoAndDetailsSection
            title={title}
            medium={medium}
            mainImages={mainImages}
            onMainImagesChange={setMainImages}
            onDetailImagesChange={setDetailImages}
            onOpenManualEnhancer={() => setShowPhotoEnhancer(true)}
            onTriggerPricingAndDesc={handleAiPriceAndDescCombo}
            aiComboLoading={aiPricingLoading || aiDescLoading}
          />

          {/* 二、創作者與作品基本規格 */}
          <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5">
            <h3 className="font-serif-gallery text-lg font-semibold text-[#1E1E20] border-b border-[#DDDAD3] pb-3">
              二、創作者歸屬與作品實體規格
            </h3>

            {/* 創作者設定區 */}
            {listingTrack === "primary_artist" ? (
              <div className="rounded-xl bg-[#F7F5EF] border border-[#DDDAD3] p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-[#5C6360]">自動綁定創作者：</span>
                  <strong className="text-[#1E1E20] ml-1">{seller.name}</strong>
                </div>
                <span className="font-mono text-[11px] text-[#C63D2F]">
                  送審時自動核發 ART-2026-XXXXX & COA-2026-XXXXX
                </span>
              </div>
            ) : (
              <div className="rounded-xl bg-[#F7F5EF] border border-[#DDDAD3] p-4 space-y-3 text-xs">
                <p className="font-semibold text-[#1E1E20]">
                  選擇創作者建檔方式（賣家與作者分離）
                </p>
                <div className="flex flex-wrap gap-3">
                  {[
                    { id: "existing" as const, label: "從名錄選擇既有藝術家" },
                    { id: "new" as const, label: "新建創作者名錄" },
                    {
                      id: "anonymous" as const,
                      label: "勾選「作者不詳／佚名 (Anonymous)」",
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center gap-1.5 cursor-pointer text-[#1E1E20]"
                    >
                      <input
                        type="radio"
                        name="artistMode"
                        checked={artistMode === opt.id}
                        onChange={() => setArtistMode(opt.id)}
                        className="accent-[#C63D2F]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>

                {artistMode === "existing" && (
                  <select
                    value={selectedArtistId}
                    onChange={(e) => setSelectedArtistId(e.target.value)}
                    className="w-full sm:w-80 rounded-lg border border-[#DDDAD3] bg-white px-3 py-2 text-xs text-[#1E1E20]"
                  >
                    {initialData.artists.map((a) => (
                      <option key={a.artist_id} value={a.artist_id}>
                        {a.display_name} ({a.location ?? "亞洲"})
                      </option>
                    ))}
                  </select>
                )}

                {artistMode === "new" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newArtistName}
                      onChange={(e) => setNewArtistName(e.target.value)}
                      placeholder="新藝術家姓名 / 藝名"
                      className="rounded-lg border border-[#DDDAD3] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={newArtistLocation}
                      onChange={(e) => setNewArtistLocation(e.target.value)}
                      placeholder="創作地點（例如：京都, 日本）"
                      className="rounded-lg border border-[#DDDAD3] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                )}

                {artistMode === "anonymous" && (
                  <p className="text-[11px] text-[#C63D2F]">
                    前台將標記為「作者不詳 / 佚名 (Anonymous)」，並引導藏家審閱下方填寫的年代、來源與品況報告。
                  </p>
                )}
              </div>
            )}

            {/* 作品名稱、年代、媒材與真實尺寸 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  作品標題 *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：秋霧淡水河岸 (Autumn Mist over Tamsui)"
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  創作年份
                </label>
                <input
                  type="number"
                  value={creationYear}
                  onChange={(e) => setCreationYear(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  媒材 *
                </label>
                <input
                  type="text"
                  required
                  value={medium}
                  onChange={(e) => setMedium(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  基底材
                </label>
                <input
                  type="text"
                  value={support}
                  onChange={(e) => setSupport(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  裝裱狀態
                </label>
                <input
                  type="text"
                  value={framing}
                  onChange={(e) => setFraming(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  高 Height (cm) *
                </label>
                <input
                  type="number"
                  required
                  min={5}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  寬 Width (cm) *
                </label>
                <input
                  type="number"
                  required
                  min={5}
                  value={widthCm}
                  onChange={(e) => setWidthCm(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  深 Depth (cm)
                </label>
                <input
                  type="number"
                  min={1}
                  value={depthCm}
                  onChange={(e) => setDepthCm(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs"
                />
              </div>
            </div>
          </section>

          {/* 銷售與租賃策略設定 */}
          <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5 text-xs">
            <h3 className="font-serif-gallery text-lg font-semibold text-[#1E1E20] border-b border-[#DDDAD3] pb-3">
              三、銷售定價、AI 建議售價與即時賣家淨收益試算
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  id: "SALE_ONLY" as const,
                  title: "僅售 (SALE_ONLY)",
                  desc: "僅開放買斷典藏",
                },
                {
                  id: "RENT_ONLY" as const,
                  title: "僅租 (RENT_ONLY)",
                  desc: "保留所有權，僅供月租／換畫",
                },
                {
                  id: "SALE_AND_RENT" as const,
                  title: "可租可買 (SALE_AND_RENT)",
                  desc: "同時支援買斷與以租代買",
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setOfferMode(m.id)}
                  className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                    offerMode === m.id
                      ? "border-[#C63D2F] bg-[#C63D2F]/5 text-[#C63D2F]"
                      : "border-[#DDDAD3] bg-[#F7F5EF] text-[#5C6360]"
                  }`}
                >
                  <p className="font-semibold text-[#1E1E20]">{m.title}</p>
                  <p className="text-[11px] mt-0.5">{m.desc}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {offerMode !== "RENT_ONLY" && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="studio-price-input"
                      className="block font-medium text-[#1E1E20]"
                    >
                      買斷售價 (NT$) *
                    </label>
                    <button
                      type="button"
                      disabled={aiPricingLoading}
                      onClick={handleAiSuggestPricing}
                      className="inline-flex items-center gap-1 rounded-full bg-[#C63D2F]/10 border border-[#C63D2F]/30 px-2.5 py-0.5 text-[11px] font-medium text-[#C63D2F] hover:bg-[#C63D2F] hover:text-white transition-colors cursor-pointer"
                    >
                      {aiPricingLoading ? "估價計算中..." : "💰 AI 估價建議"}
                    </button>
                  </div>
                  <input
                    id="studio-price-input"
                    type="number"
                    min={1000}
                    step={1000}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {offerMode !== "SALE_ONLY" && (
                <>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="studio-rent-input"
                      className="block font-medium text-[#1E1E20]"
                    >
                      每月租金 (NT$ / 月) *
                    </label>
                    <input
                      id="studio-rent-input"
                      type="number"
                      min={500}
                      step={100}
                      value={monthlyRentPrice}
                      onChange={(e) => setMonthlyRentPrice(e.target.value)}
                      className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-medium text-[#1E1E20]">
                      出租中遇人求購策略 (`rented_buyout_policy`)
                    </label>
                    <select
                      value={buyoutPolicy}
                      onChange={(e) =>
                        setBuyoutPolicy(e.target.value as typeof buyoutPolicy)
                      }
                      className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs"
                    >
                      <option value="ROFR_48H">
                        ROFR_48H · 賦予現任租戶 48H 優先買斷權
                      </option>
                      <option value="LOCKED">
                        LOCKED · 租期內完全鎖定並開放排隊
                      </option>
                      <option value="INSTANT_SWAP">
                        INSTANT_SWAP · 直接售出並免費為租戶換畫
                      </option>
                    </select>
                  </div>
                </>
              )}
            </div>

            {/* AI 智慧估價建議氣泡卡片 */}
            {aiPricingResult && (
              <div
                data-testid="ai-pricing-bubble"
                className="rounded-2xl border border-[#C63D2F]/30 bg-gradient-to-r from-amber-50/70 via-[#F7F5EF] to-white p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#C63D2F] px-2 py-0.5 text-[10px] font-semibold text-white">
                      💰 AI 智慧定價建議
                    </span>
                    <span className="text-[11px] text-[#5C6360]">
                      畫面面積 {aiPricingResult.areaCm2.toLocaleString()} cm² · 比對本館{" "}
                      {aiPricingResult.comparableCount} 件相似作品
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiPricingResult(null)}
                    className="text-[11px] text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
                  >
                    收合 ✕
                  </button>
                </div>

                <p className="text-xs text-[#44403C] leading-relaxed">
                  {aiPricingResult.pricingRationale}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {[
                    {
                      label: "低標快速成交",
                      val: aiPricingResult.lowPrice,
                      primary: false,
                    },
                    {
                      label: "★ 策展推薦定價",
                      val: aiPricingResult.recommendedPrice,
                      primary: true,
                    },
                    {
                      label: "高標典藏溢價",
                      val: aiPricingResult.highPrice,
                      primary: false,
                    },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setPrice(String(opt.val))}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        opt.primary
                          ? "bg-[#C63D2F] text-white border-[#C63D2F] hover:bg-[#A83226]"
                          : "bg-white text-[#1E1E20] border-[#DDDAD3] hover:border-[#C63D2F] hover:text-[#C63D2F]"
                      }`}
                    >
                      {opt.label}：{formatNTD(opt.val)}（點擊套用）
                    </button>
                  ))}

                  {offerMode !== "SALE_ONLY" && (
                    <button
                      type="button"
                      onClick={() =>
                        setMonthlyRentPrice(
                          String(aiPricingResult.recommendedMonthlyRent)
                        )
                      }
                      className="rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100 transition-colors cursor-pointer"
                    >
                      套用建議月租 (4%)：{formatNTD(aiPricingResult.recommendedMonthlyRent)} / 月
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 售價即時收益試算卡片 */}
            <PayoutCalculatorCard
              price={offerMode === "RENT_ONLY" ? 0 : Number(price) || 0}
              listingType={
                listingTrack === "primary_artist"
                  ? "Primary_Artist"
                  : "Secondary_Dealer"
              }
              hasLinkedArtist={
                listingTrack === "primary_artist" || artistMode !== "anonymous"
              }
              isRentable={offerMode !== "SALE_ONLY"}
              monthlyRentPrice={
                offerMode === "SALE_ONLY" ? 0 : Number(monthlyRentPrice) || 0
              }
            />
          </section>

          {/* 作品簡介（含 AI 3 風格撰寫與色票萃取）、品況報告與來源存證 */}
          <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDDAD3] pb-3">
              <h3 className="font-serif-gallery text-lg font-semibold text-[#1E1E20]">
                四、作品簡介、AI 細節標籤（風格／色調／空間）與來源存證
              </h3>
              <button
                type="button"
                disabled={aiDescLoading}
                onClick={handleAiGenerateDescription}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D36] px-4 py-1.5 text-xs font-medium text-[#F7F5EF] hover:bg-[#C63D2F] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {aiDescLoading
                  ? "✨ AI 撰寫 3 種風格與萃取色票中..."
                  : "✨ AI 協助撰寫簡介（3種風格一鍵套用）"}
              </button>
            </div>

            {/* AI 生成 3 種風格簡介選擇卡 */}
            {aiDescResult && (
              <div
                data-testid="ai-description-styles"
                className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
              >
                {(
                  [
                    aiDescResult.descriptions.poetic,
                    aiDescResult.descriptions.curatorial,
                    aiDescResult.descriptions.interior,
                  ] as const
                ).map((styleObj) => (
                  <div
                    key={styleObj.label}
                    className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block rounded-full bg-[#0B3D36] px-2.5 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
                        {styleObj.label}
                      </span>
                      <p className="text-xs text-[#44403C] leading-relaxed">
                        {styleObj.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setArtworkDescription(styleObj.text)}
                      className="w-full rounded-full border border-[#C63D2F] bg-white py-1.5 text-[11px] font-medium text-[#C63D2F] hover:bg-[#C63D2F] hover:text-white transition-colors cursor-pointer"
                    >
                      一鍵套用此風格
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 作品簡介輸入框 + 自動萃取主色票與標籤 */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="studio-description-input"
                  className="block font-medium text-[#1E1E20]"
                >
                  作品策展簡介（選填，可透過上方 AI 一鍵生成）
                </label>
                <textarea
                  id="studio-description-input"
                  rows={3}
                  value={artworkDescription}
                  onChange={(e) => setArtworkDescription(e.target.value)}
                  placeholder="描述作品的靈感來源、筆觸層次或適合懸掛的居家與商辦空間氛圍..."
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-2.5 rounded-xl bg-[#F7F5EF] border border-[#DDDAD3] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#1E1E20]">
                    AI 自動辨識細節標籤（風格流派 · 主色調 · 適合空間）
                  </span>
                  <button
                    type="button"
                    onClick={handleOpenAiChatRefine}
                    className="rounded-full border border-[#C63D2F]/35 bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#C63D2F] hover:bg-[#C63D2F] hover:text-white transition-colors cursor-pointer"
                  >
                    💬 開啟線上 AI 助理微調標籤 →
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#5C6360]">主色調：</span>
                    {extractedColors.map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DDDAD3] px-2 py-0.5 font-mono text-[10px] text-[#1E1E20]"
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                        {hex}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#5C6360]">風格流派：</span>
                    {extractedStyleTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white border border-[#DDDAD3] px-2.5 py-0.5 text-[10px] text-[#1E1E20]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#5C6360]">適合空間：</span>
                    {extractedSpaces.map((space) => (
                      <span
                        key={space}
                        className="rounded-full bg-[#C63D2F]/10 border border-[#C63D2F]/25 px-2.5 py-0.5 text-[10px] font-medium text-[#C63D2F]"
                      >
                        🏠 {space}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  品況報告 (`condition_report`) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={conditionReport}
                  onChange={(e) => setConditionReport(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-[#1E1E20]">
                  作品來源說明 (`provenance_note`)
                  {listingTrack === "secondary_or_anonymous" ? " *" : "（選填）"}
                </label>
                <textarea
                  rows={3}
                  required={listingTrack === "secondary_or_anonymous"}
                  value={provenanceNote}
                  onChange={(e) => setProvenanceNote(e.target.value)}
                  placeholder="例如：2018 年購自台北畫廊博覽會，附原畫廊收據與簽名..."
                  className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3 text-xs focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {listingTrack === "secondary_or_anonymous" && (
              <label className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 p-4 cursor-pointer text-amber-950">
                <input
                  type="checkbox"
                  checked={legalAccepted}
                  onChange={(e) => setLegalAccepted(e.target.checked)}
                  className="accent-[#C63D2F] mt-0.5"
                />
                <span className="leading-relaxed">
                  <strong>合法所有權與非贗品法律聲明（必填）</strong>：本人聲明對本件送審藝術品擁有完全合法之處分與所有權，絕非贗品、贓物或侵權複製品，願就來源真實性負完全法律責任，並同意遵守{" "}
                  <Link
                    href="/policies/terms-of-service"
                    className="text-[#C63D2F] font-semibold underline underline-offset-2"
                  >
                    使用者服務條款
                  </Link>{" "}
                  與{" "}
                  <Link
                    href="/policies/returns-and-claims"
                    className="text-[#C63D2F] font-semibold underline underline-offset-2"
                  >
                    退換貨與理賠政策
                  </Link>
                  。
                </span>
              </label>
            )}
          </section>

          {/* AI 光源與角度修圖器彈窗 */}
          {showPhotoEnhancer && (
            <AiPhotoEnhancer
              sourceImageUrl={mainImages[0]?.url}
              onClose={() => setShowPhotoEnhancer(false)}
              onApplyEnhanced={(uploaded) => {
                setMainImages([uploaded]);
              }}
            />
          )}

          {listingError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {listingError}
            </div>
          )}

          {createdResult && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-950">
              <div>
                <p className="font-semibold">{createdResult.message}</p>
                <p className="font-mono mt-1">
                  永久作品編號：{createdResult.artworkId} · COA：
                  {createdResult.coaSerialNumber}
                </p>
              </div>
              <Link
                href={`/artwork/${createdResult.artworkId}`}
                className="rounded-full bg-[#0B3D36] px-4 py-2 text-white hover:bg-[#C63D2F]"
              >
                立即檢視永久作品頁 →
              </Link>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#DDDAD3] bg-white p-5">
            <p className="text-xs text-[#5C6360] leading-relaxed">
              點擊送出上架即表示您已詳閱並同意{" "}
              <Link
                href="/policies/terms-of-service"
                className="text-[#C63D2F] font-medium underline underline-offset-2"
              >
                使用者服務條款
              </Link>{" "}
              （含 KYC 實名驗證、永久作品檔案與追續權分潤）及{" "}
              <Link
                href="/policies/returns-and-claims"
                className="text-[#C63D2F] font-medium underline underline-offset-2"
              >
                退換貨與理賠政策
              </Link>{" "}
              （含防撞木箱包裝 SOP 與出貨存證規範）。
            </p>
            <button
              type="submit"
              disabled={submittingListing}
              className="rounded-full bg-[#C63D2F] px-8 py-3.5 text-sm font-medium text-white hover:bg-[#A83226] disabled:opacity-60 transition-colors cursor-pointer shrink-0"
            >
              {submittingListing
                ? "建檔並寫入 Supabase 中..."
                : "送出上架審核（自動生成永久編號與 COA）"}
            </button>
          </div>
        </form>
      )}

      {/* ===================================================== */}
      {/* 模組 2：出貨履約與裝箱存證 (Fulfillment & Packaging Proof) */}
      {/* ===================================================== */}
      {activeTab === "fulfillment" && (
        <section className="space-y-6">
          <div>
            <h2 className="font-serif-gallery text-xl font-semibold text-[#1E1E20]">
              待出貨訂單與防撞木箱裝箱存證
            </h2>
            <p className="text-xs text-[#5C6360] mt-1">
              出貨前請務必透過雲端圖庫上傳「作品正面現況、標準防護包材盒護角與封箱外觀照」，並登錄物流單號以啟動 7 天鑑賞期履約託管與全額運輸險。
            </p>
          </div>

          <div className="space-y-6">
            {DEMO_FULFILLMENTS.map((order) => {
              const isDispatched = dispatchedOrders.includes(order.orderId);
              return (
                <article
                  key={order.orderId}
                  className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DDDAD3]">
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={order.imageUrl}
                        alt={order.title}
                        className="h-16 w-16 rounded-xl object-cover bg-stone-100"
                      />
                      <div>
                        <p className="font-mono text-xs text-[#5C6360]">
                          {order.orderId} · {order.artworkId} · 截止出貨日{" "}
                          {order.dueDate}
                        </p>
                        <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
                          {order.title}
                        </h3>
                        <p className="text-xs text-[#5C6360]">
                          配送目標：{order.buyerArea} · 託管金額{" "}
                          {formatNTD(order.amount)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium self-start sm:self-center ${
                        isDispatched
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-amber-50 text-amber-900 border border-amber-200"
                      }`}
                    >
                      {isDispatched ? "✓ 已完成裝箱存證並出貨" : "待裝箱存證出貨"}
                    </span>
                  </div>

                  <ImageUploader
                    category="proofs/packaging"
                    artworkId={order.artworkId}
                    multiple={true}
                    maxFiles={6}
                    label="出貨前作品現況與防撞木箱裝箱照"
                    initialImages={packagingPhotos[order.orderId] ?? []}
                    onChange={(imgs) =>
                      setPackagingPhotos((prev) => ({
                        ...prev,
                        [order.orderId]: imgs,
                      }))
                    }
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2">
                    <div className="space-y-1 text-xs">
                      <label className="block font-medium text-[#1E1E20]">
                        藝術物流商
                      </label>
                      <select
                        value={carrierMap[order.orderId] ?? "墨白朱青藝術專車"}
                        onChange={(e) =>
                          setCarrierMap((prev) => ({
                            ...prev,
                            [order.orderId]: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3 py-2.5 text-xs"
                      >
                        <option value="墨白朱青藝術專車">墨白朱青藝術專車（雙北白手套）</option>
                        <option value="黑貓藝術恆溫物流">黑貓藝術恆溫物流</option>
                        <option value="DHL Art Express">DHL Art Express 國際空運</option>
                      </select>
                    </div>

                    <div className="space-y-1 text-xs">
                      <label className="block font-medium text-[#1E1E20]">
                        物流追蹤單號
                      </label>
                      <input
                        type="text"
                        value={trackingMap[order.orderId] ?? ""}
                        onChange={(e) =>
                          setTrackingMap((prev) => ({
                            ...prev,
                            [order.orderId]: e.target.value,
                          }))
                        }
                        placeholder="輸入追蹤單號，例如 TW-ART-992104"
                        className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs font-mono"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setDispatchedOrders((prev) =>
                          Array.from(new Set([...prev, order.orderId]))
                        )
                      }
                      className="rounded-full bg-[#0B3D36] py-2.5 px-5 text-xs font-medium text-white hover:bg-[#C63D2F] transition-colors cursor-pointer"
                    >
                      {isDispatched ? "更新出貨與單號" : "確認出貨並鎖定防弊存證"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ===================================================== */}
      {/* 模組 3：收益與版稅帳務總覽 (Earnings & Royalties) */}
      {/* ===================================================== */}
      {activeTab === "earnings" && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6360]">
                PRIMARY DIRECT SALES
              </p>
              <h3 className="text-xs font-semibold text-[#1E1E20]">
                一級直售預估淨收益（扣 15% 佣金）
              </h3>
              <p className="font-serif-gallery text-3xl font-semibold text-[#1E1E20]">
                {formatNTD(earningsSummary.primaryDirectNet)}
              </p>
              <p className="text-[11px] text-[#5C6360]">
                架上與售出總額：{formatNTD(earningsSummary.primaryDirectGross)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#5C6360]">
                RENTAL DISPLAY REVENUE
              </p>
              <h3 className="text-xs font-semibold text-[#1E1E20]">
                租賃按展示天數拆算收益（70% 分潤）
              </h3>
              <p className="font-serif-gallery text-3xl font-semibold text-[#1E1E20]">
                {formatNTD(earningsSummary.rentalShareNet)}
              </p>
              <p className="text-[11px] text-[#5C6360]">
                目前涵蓋 {earningsSummary.rentalLogs.length} 筆有效租賃展示紀錄
              </p>
            </div>

            <div className="rounded-2xl border border-[#C63D2F]/30 bg-gradient-to-br from-white to-[#C63D2F]/5 p-6 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#C63D2F]">
                RESALE ROYALTY (5%–10%)
              </p>
              <h3 className="text-xs font-semibold text-[#1E1E20]">
                二級轉售自動獲得之藝術家追續權版稅
              </h3>
              <p className="font-serif-gallery text-3xl font-semibold text-[#C63D2F]">
                {formatNTD(earningsSummary.resaleRoyaltyTotal)}
              </p>
              <p className="text-[11px] text-[#5C6360]">
                追蹤中二級釋出原作：
                {earningsSummary.secondaryRelistedByOthers.length} 件
              </p>
            </div>
          </div>

          {/* 帳務分項明細表 */}
          <div className="rounded-2xl border border-[#DDDAD3] bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DDDAD3] flex items-center justify-between">
              <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
                名下作品與版稅帳務明細
              </h3>
              <span className="text-xs text-[#5C6360]">
                依 Supabase 實時資料計算
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F5EF] text-[#5C6360] border-b border-[#DDDAD3]">
                  <tr>
                    <th className="px-6 py-3 font-medium">永久作品編號</th>
                    <th className="px-6 py-3 font-medium">作品名稱</th>
                    <th className="px-6 py-3 font-medium">帳務類別</th>
                    <th className="px-6 py-3 font-medium">狀態</th>
                    <th className="px-6 py-3 font-medium text-right">
                      預估收益 / 版稅
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDDAD3]">
                  {earningsSummary.sellerArtworks.map((aw) => {
                    const isRelistRoyalty =
                      aw.activeListing?.listing_type === "Platform_Relist" &&
                      aw.activeListing?.seller_id !== seller.id;
                    const priceVal = aw.activeListing?.price ?? 0;
                    const amount = isRelistRoyalty
                      ? Math.round(
                          priceVal * ((aw.royalty_rate_bps || 800) / 10000)
                        )
                      : Math.round(priceVal * 0.85);
                    return (
                      <tr key={aw.artwork_id} className="hover:bg-[#F7F5EF]/60">
                        <td className="px-6 py-3.5 font-mono text-[#5C6360]">
                          {aw.artwork_id}
                        </td>
                        <td className="px-6 py-3.5 font-medium text-[#1E1E20]">
                          <Link
                            href={`/artwork/${aw.artwork_id}`}
                            className="hover:text-[#C63D2F] hover:underline"
                          >
                            {aw.title}
                          </Link>
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] ${
                              isRelistRoyalty
                                ? "bg-[#C63D2F]/10 text-[#C63D2F] font-medium"
                                : "bg-stone-100 text-[#44403C]"
                            }`}
                          >
                            {isRelistRoyalty
                              ? `二級轉售追續權版稅 (${(aw.royalty_rate_bps / 100).toFixed(0)}%)`
                              : "一級直售 / 代理上架"}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-[11px] text-[#5C6360]">
                          {aw.current_status}
                        </td>
                        <td className="px-6 py-3.5 text-right font-semibold text-[#1E1E20]">
                          {formatNTD(amount)}
                        </td>
                      </tr>
                    );
                  })}

                  {earningsSummary.rentalLogs.map((rl) => (
                    <tr key={rl.log_id} className="hover:bg-[#F7F5EF]/60">
                      <td className="px-6 py-3.5 font-mono text-[#5C6360]">
                        {rl.artwork_id}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-[#1E1E20]">
                        {rl.artwork_title}（自 {formatDateZh(rl.rent_start_date)} 起租）
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-0.5 text-[11px]">
                          租賃展示天數分潤 (70%)
                        </span>
                      </td>
                      <td className="px-6 py-3.5 font-mono text-[11px] text-[#5C6360]">
                        {rl.swap_status}
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold text-emerald-800">
                        {formatNTD(Math.round(rl.cumulative_rent_paid * 0.7))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
