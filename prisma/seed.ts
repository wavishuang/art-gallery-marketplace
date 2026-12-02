import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import {
  ArtworkOrientation,
  ArtworkStatus,
  EditionType,
  ListingStatus,
  ListingType,
  OfferMode,
  PrismaClient,
  ProvenanceEventType,
  RentalContractStatus,
  RentalPlanType,
  RentalSwapStatus,
  RentedBuyoutPolicy,
  SellerBadge,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 開始寫入 Art Gallery Marketplace 測試假資料...");

  // 依照外鍵依賴順序清除舊測試資料，確保可重複執行 (idempotent)
  await prisma.exhibition_Artworks.deleteMany();
  await prisma.curated_Exhibitions.deleteMany();
  await prisma.rental_Item_Logs.deleteMany();
  await prisma.rental_Contracts.deleteMany();
  await prisma.artwork_Watchlists.deleteMany();
  await prisma.provenance_History.deleteMany();
  await prisma.listings.deleteMany();
  await prisma.artworks.deleteMany();
  await prisma.artists_Directory.deleteMany();

  // =====================================================
  // 1. Artists_Directory (4 位原創藝術家)
  // =====================================================
  const artists = await Promise.all([
    prisma.artists_Directory.create({
      data: {
        artist_id: "ARTIST-2026-0001",
        display_name: "林澄川 (Cheng-Chuan Lin)",
        bio: "生於台南，現居台北與京都。擅長以厚塗油彩與冷暖層次表現台灣海岸霧氣與光線流動。",
        artist_statement: "每一層未乾的顏料，都是時間在空間裡留下的呼吸。",
        location: "台北, 台灣",
        cv_exhibitions: [
          { year: 2025, title: "微光潮汐個展", venue: "台北當代藝術空間" },
          { year: 2024, title: "亞洲新銳油畫聯展", venue: "京都藝術中心" },
        ],
        studio_photos: [
          "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200",
        ],
        linked_seller_id: "seller-artist-lin",
      },
    }),
    prisma.artists_Directory.create({
      data: {
        artist_id: "ARTIST-2026-0002",
        display_name: "蘇沐晴 (Mu-Ching Su)",
        bio: "當代水墨與礦物顏料創作者，結合傳統宣紙暈染與極簡幾何構圖，作品廣受建築設計師與藏家青睞。",
        artist_statement: "在墨色與留白之間，尋找都市人內在安靜的座標。",
        location: "台中, 台灣",
        cv_exhibitions: [
          { year: 2026, title: "靜墨之境", venue: "台中草悟道藝廊" },
          { year: 2023, title: "東亞紙本藝術博覽會", venue: "東京國際論壇" },
        ],
        studio_photos: [
          "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=1200",
        ],
        linked_seller_id: "seller-artist-su",
      },
    }),
    prisma.artists_Directory.create({
      data: {
        artist_id: "ARTIST-2026-0003",
        display_name: "陳柏均 (Po-Chun Chen)",
        bio: "跨媒材抽象藝術家，融合壓克力、石膏肌理與回收金屬箔，探索建築肌理與自然侵蝕的張力。",
        artist_statement: "物質的裂紋不是殘缺，而是力量經過的證據。",
        location: "高雄, 台灣",
        cv_exhibitions: [
          { year: 2025, title: "粗獷主義的溫柔", venue: "駁二當代館" },
        ],
        studio_photos: [
          "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200",
        ],
        linked_seller_id: "seller-artist-chen",
      },
    }),
    prisma.artists_Directory.create({
      data: {
        artist_id: "ARTIST-2026-0004",
        display_name: "高羽柔 (Yu-Jou Kao)",
        bio: "旅歐歸國視覺藝術家，作品以高飽和度花卉與夢境肖像聞名，深受精品旅宿與商業空間租賃喜愛。",
        artist_statement: "顏色是一種不需翻譯的情緒溫度。",
        location: "台北, 台灣",
        cv_exhibitions: [
          { year: 2025, title: "花園裡的午後", venue: "松菸當代畫廊" },
          { year: 2024, title: "柏林春季開放工作室", venue: "Berlin Mitte" },
        ],
        studio_photos: [
          "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=1200",
        ],
        linked_seller_id: "seller-artist-kao",
      },
    }),
  ]);

  console.log(`✅ 已建立 ${artists.length} 位創作者名錄`);

  // =====================================================
  // 2. Artworks (10 件涵蓋完整商業場景的永久作品主檔)
  // =====================================================
  const artworksData = [
    {
      artwork_id: "ART-2026-00001",
      artist_id: "ARTIST-2026-0001",
      is_anonymous: false,
      title: "晨霧中的淡海 (Tamsui Morning Mist)",
      creation_year: 2026,
      medium: "油畫 Oil",
      support: "亞麻畫布 Linen Canvas",
      framing: "白橡木浮框 White Oak Floating Frame",
      dimensions: { height_cm: 90, width_cm: 120, depth_cm: 4 },
      orientation: ArtworkOrientation.LANDSCAPE,
      style_tags: ["當代印象", "抒情抽象"],
      subject_tags: ["海景", "自然光影"],
      dominant_colors: ["#2C4A6E", "#D8CFC4", "#E9DFD3"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2026-00001",
      primary_image_url:
        "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1400",
      detail_image_urls: [
        "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1000",
      ],
      is_rentable: true,
      monthly_rent_price: 4200,
      rented_buyout_policy: RentedBuyoutPolicy.ROFR_48H,
      royalty_rate_bps: 800,
      current_status: ArtworkStatus.Available,
      current_owner_id: "seller-artist-lin",
      current_owner_label: "林澄川工作室 (原創藝術家)",
    },
    {
      artwork_id: "ART-2026-00002",
      artist_id: "ARTIST-2026-0002",
      is_anonymous: false,
      title: "山嵐留白 No.7 (Mountain Mist & Void No.7)",
      creation_year: 2025,
      medium: "水墨與礦物顏料 Ink & Mineral Pigments",
      support: "手工雲龍宣紙 Xuan Paper on Panel",
      framing: "胡桃木博物館級裝裱 Walnut Museum Frame",
      dimensions: { height_cm: 110, width_cm: 75, depth_cm: 3.5 },
      orientation: ArtworkOrientation.PORTRAIT,
      style_tags: ["極簡主義", "新水墨"],
      subject_tags: ["山水", "禪意"],
      dominant_colors: ["#1C1C1C", "#A8A59E", "#F5F2EB"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2026-00002",
      primary_image_url:
        "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=1400",
      detail_image_urls: [],
      is_rentable: false,
      monthly_rent_price: null,
      rented_buyout_policy: RentedBuyoutPolicy.LOCKED,
      royalty_rate_bps: 700,
      current_status: ArtworkStatus.Available,
      current_owner_id: "seller-artist-su",
      current_owner_label: "蘇沐晴工作室 (原創藝術家)",
    },
    {
      artwork_id: "ART-2026-00003",
      artist_id: null,
      is_anonymous: true,
      title: "無題：1980年代暖赭構成 (Untitled Ochre Composition, ca. 1984)",
      creation_year: 1984,
      medium: "油畫 Oil",
      support: "木板畫布 Canvas on Board",
      framing: "原裝古董鍍金木框 Vintage Gilt Frame",
      dimensions: { height_cm: 65, width_cm: 65, depth_cm: 5 },
      orientation: ArtworkOrientation.SQUARE,
      style_tags: ["復古現代", "抽象表現"],
      subject_tags: ["幾何", "色彩研究"],
      dominant_colors: ["#9B5228", "#C89B54", "#2E2520"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2026-00003-SEC",
      primary_image_url:
        "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1400",
      detail_image_urls: [
        "https://images.unsplash.com/photo-1515405295579-ba7b45403062?w=1000",
      ],
      is_rentable: false,
      monthly_rent_price: null,
      rented_buyout_policy: RentedBuyoutPolicy.LOCKED,
      royalty_rate_bps: 0, // 佚名老作品無原創追續權綁定
      current_status: ArtworkStatus.Available,
      current_owner_id: "collector-wang-01",
      current_owner_label: "私人藏家 Wang (台北大安)",
    },
    {
      artwork_id: "ART-2026-00004",
      artist_id: "ARTIST-2026-0001",
      is_anonymous: false,
      title: "夜泊基隆港 (Night Harbor in Keelung)",
      creation_year: 2025,
      medium: "油畫 Oil",
      support: "亞麻畫布 Linen Canvas",
      framing: "消光黑鋁合金框 Matte Black Aluminum Frame",
      dimensions: { height_cm: 100, width_cm: 150, depth_cm: 4.5 },
      orientation: ArtworkOrientation.LANDSCAPE,
      style_tags: ["都市夜景", "厚塗印象"],
      subject_tags: ["港口", "夜景燈火"],
      dominant_colors: ["#0F1E36", "#D9822B", "#4A6FA5"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2026-00004",
      primary_image_url:
        "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1400",
      detail_image_urls: [],
      is_rentable: true,
      monthly_rent_price: 5800,
      rented_buyout_policy: RentedBuyoutPolicy.ROFR_48H,
      royalty_rate_bps: 800,
      current_status: ArtworkStatus.Rented_Out,
      current_owner_id: "seller-artist-lin",
      current_owner_label: "林澄川工作室 (目前於商辦空間租賃展出)",
    },
    {
      artwork_id: "ART-2026-00005",
      artist_id: "ARTIST-2026-0003",
      is_anonymous: false,
      title: "玄武岩斷層 IV (Basalt Fault IV)",
      creation_year: 2026,
      medium: "壓克力與石膏複合媒材 Mixed Media & Plaster",
      support: "強化樺木板 Birch Wood Panel",
      framing: "無框立體側邊塗裝 Unframed Gallery Edge",
      dimensions: { height_cm: 120, width_cm: 120, depth_cm: 6 },
      orientation: ArtworkOrientation.SQUARE,
      style_tags: ["侘寂風", "立體肌理"],
      subject_tags: ["地質", "建築質感"],
      dominant_colors: ["#3E3D3B", "#8F8A82", "#C9B99B"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2026-00005",
      primary_image_url:
        "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1400",
      detail_image_urls: [],
      is_rentable: true,
      monthly_rent_price: 4900,
      rented_buyout_policy: RentedBuyoutPolicy.LOCKED,
      royalty_rate_bps: 700,
      current_status: ArtworkStatus.Rented_Out,
      current_owner_id: "seller-artist-chen",
      current_owner_label: "陳柏均工作室 (租期鎖定中)",
    },
    {
      artwork_id: "ART-2026-00006",
      artist_id: "ARTIST-2026-0004",
      is_anonymous: false,
      title: "盛夏橙花庭園 (Midsummer Neroli Garden)",
      creation_year: 2025,
      medium: "壓克力 Acrylic",
      support: "棉質畫布 Cotton Canvas",
      framing: "香檳金細框 Champagne Gold Frame",
      dimensions: { height_cm: 100, width_cm: 80, depth_cm: 3.5 },
      orientation: ArtworkOrientation.PORTRAIT,
      style_tags: ["當代具象", "色彩派"],
      subject_tags: ["花卉", "植物"],
      dominant_colors: ["#E06D3B", "#3B6E4C", "#F6D58E"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2026-00006",
      primary_image_url:
        "https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=1400",
      detail_image_urls: [],
      is_rentable: true,
      monthly_rent_price: 3600,
      rented_buyout_policy: RentedBuyoutPolicy.INSTANT_SWAP,
      royalty_rate_bps: 750,
      current_status: ArtworkStatus.Rented_Out,
      current_owner_id: "seller-artist-kao",
      current_owner_label: "高羽柔工作室 (支援即時售出換畫)",
    },
    {
      artwork_id: "ART-2026-00007",
      artist_id: "ARTIST-2026-0002",
      is_anonymous: false,
      title: "靜夜流金 (Silent Night Gold Flow)",
      creation_year: 2024,
      medium: "水墨與金箔 Ink & Gold Leaf",
      support: "絹本設色 Silk Mounted on Panel",
      framing: "深胡桃木訂製框 Custom Dark Walnut Frame",
      dimensions: { height_cm: 80, width_cm: 160, depth_cm: 4 },
      orientation: ArtworkOrientation.PANORAMIC,
      style_tags: ["當代東方", "極簡奢華"],
      subject_tags: ["抽象山水", "流金"],
      dominant_colors: ["#141414", "#C6A15B", "#524C44"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2024-00007",
      primary_image_url:
        "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=1400",
      detail_image_urls: [],
      is_rentable: false,
      monthly_rent_price: null,
      rented_buyout_policy: RentedBuyoutPolicy.LOCKED,
      royalty_rate_bps: 1000,
      current_status: ArtworkStatus.In_Collection,
      current_owner_id: "collector-lin-vip",
      current_owner_label: "私人藏家 L. (信義區)",
    },
    {
      artwork_id: "ART-2026-00008",
      artist_id: "ARTIST-2026-0001",
      is_anonymous: false,
      title: "冬日北海岸 (Winter North Coast)",
      creation_year: 2024,
      medium: "油畫 Oil",
      support: "亞麻畫布 Linen Canvas",
      framing: "原木浮框 Natural Oak Frame",
      dimensions: { height_cm: 73, width_cm: 91, depth_cm: 4 },
      orientation: ArtworkOrientation.LANDSCAPE,
      style_tags: ["當代寫意", "海景"],
      subject_tags: ["海岸", "冬季氛圍"],
      dominant_colors: ["#354F52", "#84A98C", "#CAD2C5"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2024-00008",
      primary_image_url:
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1400",
      detail_image_urls: [],
      is_rentable: false,
      monthly_rent_price: null,
      rented_buyout_policy: RentedBuyoutPolicy.LOCKED,
      royalty_rate_bps: 800, // 8% 原創藝術家追續權版稅
      current_status: ArtworkStatus.Available,
      current_owner_id: "collector-wu-02",
      current_owner_label: "私人藏家 Wu (平台一鍵再次展售)",
    },
    {
      artwork_id: "ART-2026-00009",
      artist_id: "ARTIST-2026-0004",
      is_anonymous: false,
      title: "藍色溫室的午後 (Afternoon in the Blue Conservatory)",
      creation_year: 2025,
      medium: "限量藝術微噴 Archival Giclée Print",
      support: "德國哈內姆勒 310g 棉紙 Hahnemühle Cotton Paper",
      framing: "霧白木框含抗 UV 壓克力 Matte White Frame",
      dimensions: { height_cm: 70, width_cm: 50, depth_cm: 3 },
      orientation: ArtworkOrientation.PORTRAIT,
      style_tags: ["現代插畫感", "色彩派"],
      subject_tags: ["室內空間", "植物"],
      dominant_colors: ["#264653", "#2A9D8F", "#E9C46A"],
      edition_type: EditionType.LIMITED_EDITION,
      edition_number: "4/25",
      coa_serial_number: "COA-2025-00009-04",
      primary_image_url:
        "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=1400",
      detail_image_urls: [],
      is_rentable: true,
      monthly_rent_price: 1800,
      rented_buyout_policy: RentedBuyoutPolicy.ROFR_48H,
      royalty_rate_bps: 600,
      current_status: ArtworkStatus.Available,
      current_owner_id: "dealer-songshan-gallery",
      current_owner_label: "松菸當代畫廊 (經銷商)",
    },
    {
      artwork_id: "ART-2026-00010",
      artist_id: "ARTIST-2026-0003",
      is_anonymous: false,
      title: "鏽鐵與微風 (Rust & Breeze)",
      creation_year: 2023,
      medium: "金屬氧化與壓克力 Oxidized Iron & Acrylic",
      support: "鋁複合板 Aluminum Composite Panel",
      framing: "鐵灰訂製盒框 Steel Gray Box Frame",
      dimensions: { height_cm: 90, width_cm: 90, depth_cm: 5 },
      orientation: ArtworkOrientation.SQUARE,
      style_tags: ["工業極簡", "材質藝術"],
      subject_tags: ["時間痕跡", "抽象"],
      dominant_colors: ["#7A3B2E", "#5C5C5C", "#D6CFC7"],
      edition_type: EditionType.UNIQUE_ORIGINAL,
      coa_serial_number: "COA-2023-00010",
      primary_image_url:
        "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=1400",
      detail_image_urls: [],
      is_rentable: false,
      monthly_rent_price: null,
      rented_buyout_policy: RentedBuyoutPolicy.LOCKED,
      royalty_rate_bps: 700,
      current_status: ArtworkStatus.Under_Review,
      current_owner_id: "collector-chang-03",
      current_owner_label: "私人藏家 Chang (二次展售審核中)",
    },
  ];

  for (const aw of artworksData) {
    await prisma.artworks.create({ data: aw });
  }
  console.log(`✅ 已建立 ${artworksData.length} 件永久作品主檔`);

  // =====================================================
  // 3. Listings (銷售/租賃上架單)
  // =====================================================
  const listingsData = [
    {
      listing_id: "LIST-2026-0001",
      artwork_id: "ART-2026-00001",
      seller_id: "seller-artist-lin",
      seller_badge: SellerBadge.Artist,
      seller_kyc_verified: true,
      listing_type: ListingType.Primary_Artist,
      offer_mode: OfferMode.SALE_AND_RENT,
      price: 128000,
      condition_report: "全新工作室直出，附親簽真品保證書 (COA)。",
      provenance_note: "藝術家 2026 年春季最新系列原作。",
      current_photos: [
        "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1400",
      ],
      status: ListingStatus.Active,
    },
    {
      listing_id: "LIST-2026-0002",
      artwork_id: "ART-2026-00002",
      seller_id: "seller-artist-su",
      seller_badge: SellerBadge.Artist,
      seller_kyc_verified: true,
      listing_type: ListingType.Primary_Artist,
      offer_mode: OfferMode.SALE_ONLY,
      price: 96000,
      condition_report: "全新裝裱完成，畫心無任何摺痕。",
      provenance_note: "2025 年個展精選保留作，首度釋出販售。",
      current_photos: [
        "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=1400",
      ],
      status: ListingStatus.Active,
    },
    {
      listing_id: "LIST-2026-0003",
      artwork_id: "ART-2026-00003",
      seller_id: "collector-wang-01",
      seller_badge: SellerBadge.Collector,
      seller_kyc_verified: true,
      listing_type: ListingType.Secondary_Dealer,
      offer_mode: OfferMode.SALE_ONLY,
      price: 54000,
      condition_report:
        "保存良好，畫框右上角有細微年代自然包漿與輕微磨痕，畫布無修補紀錄。",
      provenance_note:
        "1980 年代購自台北仁愛路老畫廊，背面留有畫廊原標籤，作者落款難以辨識故標記為佚名。",
      current_photos: [
        "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1400",
      ],
      status: ListingStatus.Active,
    },
    {
      listing_id: "LIST-2026-0004",
      artwork_id: "ART-2026-00004",
      seller_id: "seller-artist-lin",
      seller_badge: SellerBadge.Artist,
      seller_kyc_verified: true,
      listing_type: ListingType.Primary_Artist,
      offer_mode: OfferMode.SALE_AND_RENT,
      price: 185000,
      condition_report: "品況極佳，目前由年度換畫訂閱戶承租展出中。",
      provenance_note: "支援 48 小時優先買斷機制 (ROFR_48H)。",
      current_photos: [
        "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1400",
      ],
      status: ListingStatus.Rented,
    },
    {
      listing_id: "LIST-2026-0005",
      artwork_id: "ART-2026-00005",
      seller_id: "seller-artist-chen",
      seller_badge: SellerBadge.Artist,
      seller_kyc_verified: true,
      listing_type: ListingType.Primary_Artist,
      offer_mode: OfferMode.RENT_ONLY,
      price: 145000, // 參考估值（僅供租賃與押金級距計算）
      condition_report: "品況完美，現正於單件月租合約期間內鎖定。",
      provenance_note: "藝術家保留作品，目前僅開放租賃方案。",
      current_photos: [
        "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1400",
      ],
      status: ListingStatus.Rented,
    },
    {
      listing_id: "LIST-2026-0006",
      artwork_id: "ART-2026-00006",
      seller_id: "seller-artist-kao",
      seller_badge: SellerBadge.Artist,
      seller_kyc_verified: true,
      listing_type: ListingType.Primary_Artist,
      offer_mode: OfferMode.SALE_AND_RENT,
      price: 112000,
      condition_report: "目前出租於大安區精品旅宿，若新買家直接購買可立即安排換畫交付。",
      provenance_note: "出租策略為 INSTANT_SWAP。",
      current_photos: [
        "https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=1400",
      ],
      status: ListingStatus.Rented,
    },
    {
      listing_id: "LIST-2026-0007",
      artwork_id: "ART-2026-00007",
      seller_id: "seller-artist-su",
      seller_badge: SellerBadge.Artist,
      seller_kyc_verified: true,
      listing_type: ListingType.Primary_Artist,
      offer_mode: OfferMode.SALE_ONLY,
      price: 240000,
      condition_report: "2024 年底售出並完成 14 天鑑賞期交割。",
      provenance_note: "現已轉入私人藏家收藏庫。",
      current_photos: [
        "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=1400",
      ],
      status: ListingStatus.Sold,
    },
    {
      listing_id: "LIST-2026-0008",
      artwork_id: "ART-2026-00008",
      seller_id: "collector-wu-02",
      seller_badge: SellerBadge.Collector,
      seller_kyc_verified: true,
      listing_type: ListingType.Platform_Relist,
      offer_mode: OfferMode.SALE_ONLY,
      price: 118000,
      condition_report: "恆溫除濕空間收藏兩年，畫況近全新，含原裝木箱與平台 COA。",
      provenance_note:
        "透過平台「我的藏品庫」一鍵再次展售，成交後將自動撥付 8% 追續權版稅予原創藝術家林澄川。",
      current_photos: [
        "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1400",
      ],
      status: ListingStatus.Active,
      review_note: "Admin 比對原始建檔圖與最新實拍照吻合，COA 編號核驗通過。",
    },
    {
      listing_id: "LIST-2026-0009",
      artwork_id: "ART-2026-00009",
      seller_id: "dealer-songshan-gallery",
      seller_badge: SellerBadge.Gallery_Dealer,
      seller_kyc_verified: true,
      listing_type: ListingType.Secondary_Dealer,
      offer_mode: OfferMode.SALE_AND_RENT,
      price: 38000,
      condition_report: "限量 25 版之第 4 版，畫廊專業恆濕倉儲保存。",
      provenance_note: "松菸當代畫廊代理授權限量版畫，附藝術家鉛筆親簽。",
      current_photos: [
        "https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=1400",
      ],
      status: ListingStatus.Active,
    },
    {
      listing_id: "LIST-2026-0010",
      artwork_id: "ART-2026-00010",
      seller_id: "collector-chang-03",
      seller_badge: SellerBadge.Collector,
      seller_kyc_verified: true,
      listing_type: ListingType.Platform_Relist,
      offer_mode: OfferMode.SALE_ONLY,
      price: 92000,
      condition_report: "藏家搬家釋出，已上傳最新四邊與背面 COA 實拍照待審核。",
      provenance_note: "平台一鍵再次展售申請中。",
      current_photos: [
        "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=1400",
      ],
      status: ListingStatus.Pending_Review,
    },
  ];

  for (const lst of listingsData) {
    await prisma.listings.create({ data: lst });
  }
  console.log(`✅ 已建立 ${listingsData.length} 筆上架單`);

  // =====================================================
  // 4. Provenance_History (流轉與展示履歷時間軸)
  // =====================================================
  const provenanceData = [
    {
      artwork_id: "ART-2026-00001",
      event_date: new Date("2026-03-10T10:00:00Z"),
      event_type: ProvenanceEventType.Created_Listed,
      owner_display_label: "林澄川工作室",
      note: "藝術家完成創作並於平台首度直售建檔。",
    },
    {
      artwork_id: "ART-2026-00003",
      event_date: new Date("2026-05-02T09:30:00Z"),
      event_type: ProvenanceEventType.Created_Listed,
      owner_display_label: "私人藏家 Wang (台北大安)",
      note: "經平台二手藏品審核建檔（佚名老畫廊作品）。",
    },
    {
      artwork_id: "ART-2026-00004",
      event_date: new Date("2025-11-15T08:00:00Z"),
      event_type: ProvenanceEventType.Created_Listed,
      owner_display_label: "林澄川工作室",
      note: "原創上架並開放可租可買。",
    },
    {
      artwork_id: "ART-2026-00004",
      event_date: new Date("2026-07-01T06:00:00Z"),
      event_type: ProvenanceEventType.Exhibited_via_Rental,
      owner_display_label: "信義區某科技企業招待大廳 (租賃展出)",
      note: "透過年度換畫訂閱制承租展出。",
    },
    {
      artwork_id: "ART-2026-00007",
      event_date: new Date("2024-09-20T08:00:00Z"),
      event_type: ProvenanceEventType.Created_Listed,
      owner_display_label: "蘇沐晴工作室",
      note: "原創直售上架。",
    },
    {
      artwork_id: "ART-2026-00007",
      event_date: new Date("2024-12-05T14:20:00Z"),
      event_type: ProvenanceEventType.Sold,
      owner_display_label: "私人藏家 L. (信義區)",
      note: "成交並順利度過 14 天鑑賞期，正式寫入永久流轉履歷。",
    },
    {
      artwork_id: "ART-2026-00008",
      event_date: new Date("2024-06-12T08:00:00Z"),
      event_type: ProvenanceEventType.Created_Listed,
      owner_display_label: "林澄川工作室",
      note: "藝術家首度直售上架。",
    },
    {
      artwork_id: "ART-2026-00008",
      event_date: new Date("2024-08-19T12:00:00Z"),
      event_type: ProvenanceEventType.Sold,
      owner_display_label: "私人藏家 Wu",
      note: "初級市場成交轉移所有權。",
    },
    {
      artwork_id: "ART-2026-00008",
      event_date: new Date("2026-10-18T11:00:00Z"),
      event_type: ProvenanceEventType.Relisted,
      owner_display_label: "私人藏家 Wu",
      note: "透過平台一鍵再次展售審核通過，進入二級市場流通。",
    },
    {
      artwork_id: "ART-2026-00010",
      event_date: new Date("2023-11-01T08:00:00Z"),
      event_type: ProvenanceEventType.Created_Listed,
      owner_display_label: "陳柏均工作室",
      note: "原創上架建檔。",
    },
    {
      artwork_id: "ART-2026-00010",
      event_date: new Date("2024-02-14T15:00:00Z"),
      event_type: ProvenanceEventType.Sold,
      owner_display_label: "私人藏家 Chang",
      note: "初級市場成交轉入私人收藏。",
    },
  ];

  await prisma.provenance_History.createMany({ data: provenanceData });
  console.log(`✅ 已建立 ${provenanceData.length} 筆作品流轉與展示履歷`);

  // =====================================================
  // 5. Artwork_Watchlists (買家追蹤與匿名求購意願)
  // =====================================================
  const watchlistsData = [
    {
      user_id: "buyer-alice-01",
      artwork_id: "ART-2026-00001",
      notify_on_relist: true,
      notify_on_price_drop: true,
      notify_on_rent_return: true,
      has_expressed_interest: false,
    },
    {
      user_id: "buyer-bob-02",
      artwork_id: "ART-2026-00004",
      notify_on_relist: true,
      notify_on_price_drop: true,
      notify_on_rent_return: true,
      has_expressed_interest: true,
      interest_message: "已提出購買申請，觸發現任租戶 48 小時優先買斷權通知。",
    },
    {
      user_id: "buyer-carol-03",
      artwork_id: "ART-2026-00005",
      notify_on_relist: true,
      notify_on_price_drop: false,
      notify_on_rent_return: true,
      has_expressed_interest: false,
    },
    {
      user_id: "buyer-alice-01",
      artwork_id: "ART-2026-00007",
      notify_on_relist: true,
      notify_on_price_drop: true,
      notify_on_rent_return: false,
      has_expressed_interest: true,
      interest_message: "非常喜愛此件金箔水墨，若藏家未來有意割愛請通知我。",
    },
    {
      user_id: "buyer-david-04",
      artwork_id: "ART-2026-00007",
      notify_on_relist: true,
      notify_on_price_drop: true,
      notify_on_rent_return: false,
      has_expressed_interest: true,
      interest_message: "願意以高於原購入價 15% 洽談二級收藏。",
    },
    {
      user_id: "buyer-eve-05",
      artwork_id: "ART-2026-00008",
      notify_on_relist: true,
      notify_on_price_drop: true,
      notify_on_rent_return: false,
      has_expressed_interest: false,
    },
  ];

  await prisma.artwork_Watchlists.createMany({ data: watchlistsData });
  console.log(`✅ 已建立 ${watchlistsData.length} 筆畫作追蹤與購買意願紀錄`);

  // =====================================================
  // 6. Rental_Contracts & 7. Rental_Item_Logs (租賃合約與換畫明細)
  // =====================================================
  const annualContract = await prisma.rental_Contracts.create({
    data: {
      contract_id: "RENT-CONT-2026-001",
      renter_user_id: "renter-corp-tech-01",
      plan_type: RentalPlanType.Annual_Swap,
      tier_artwork_value_limit: 350000,
      start_date: new Date("2026-07-01T00:00:00Z"),
      end_date: new Date("2027-06-30T23:59:59Z"),
      swap_quota_remaining: 1, // 本月尚有 1 次免費換畫額度
      deposit_amount: 30000,
      status: RentalContractStatus.Active,
    },
  });

  const monthlyContract = await prisma.rental_Contracts.create({
    data: {
      contract_id: "RENT-CONT-2026-002",
      renter_user_id: "renter-home-grace-02",
      plan_type: RentalPlanType.Monthly_Single,
      tier_artwork_value_limit: 180000,
      start_date: new Date("2026-09-15T00:00:00Z"),
      end_date: new Date("2026-12-15T23:59:59Z"),
      swap_quota_remaining: 0,
      deposit_amount: 15000,
      status: RentalContractStatus.Active,
    },
  });

  const now = new Date();
  const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  await prisma.rental_Item_Logs.createMany({
    data: [
      {
        log_id: "RENT-LOG-2026-001",
        contract_id: annualContract.contract_id,
        artwork_id: "ART-2026-00004",
        rent_start_date: new Date("2026-07-01T00:00:00Z"),
        expected_return_date: new Date("2027-01-01T00:00:00Z"),
        cumulative_rent_paid: 29000, // 已付 5 個月租金，以租代買可依 75% 折抵
        buyout_credit_rate: 0.75,
        rofr_notice_sent_at: now,
        rofr_expires_at: in48Hours,
        swap_status: RentalSwapStatus.ROFR_48H_Active,
        packing_proof_photos: [
          "https://images.unsplash.com/photo-1580136579312-94651dfd596d?w=1000",
        ],
      },
      {
        log_id: "RENT-LOG-2026-002",
        contract_id: annualContract.contract_id,
        artwork_id: "ART-2026-00006",
        rent_start_date: new Date("2026-08-01T00:00:00Z"),
        expected_return_date: new Date("2027-02-01T00:00:00Z"),
        cumulative_rent_paid: 14400,
        buyout_credit_rate: 0.8,
        swap_status: RentalSwapStatus.In_Possession,
        packing_proof_photos: [],
      },
      {
        log_id: "RENT-LOG-2026-003",
        contract_id: monthlyContract.contract_id,
        artwork_id: "ART-2026-00005",
        rent_start_date: new Date("2026-09-15T00:00:00Z"),
        expected_return_date: new Date("2026-12-15T00:00:00Z"),
        cumulative_rent_paid: 14700,
        buyout_credit_rate: 0.5,
        swap_status: RentalSwapStatus.In_Possession,
        packing_proof_photos: [],
      },
    ],
  });

  console.log("✅ 已建立 2 筆租賃合約與 3 筆租賃明細（含 48H 優先買斷觸發狀態）");

  // =====================================================
  // 8. Curated_Exhibitions (2 檔精選策展：虛實整合實體展 + 純線上特展)
  // =====================================================
  await prisma.curated_Exhibitions.create({
    data: {
      exhibition_id: "EXH-2026-0001",
      title: "靜水、山嵐與留白之間 — 2026 亞洲當代光影特展",
      subtitle: "虛實整合特展 · 線上同步典藏與台北實體空間鑑賞",
      curator_name: "策展人 林靜宜 (Ching-Yi Lin)",
      description:
        "本次策展以東方美學中的「間（Ma）」與自然光影為核心，匯集林澄川、蘇沐晴等台灣當代藝術家之油畫與礦物水墨代表作。觀眾除了可於線上透過 2.5× 筆觸放大鏡與等比例虛擬試掛體驗作品，亦可親臨台北松菸實體展館近距離感受原作肌理與空間呼吸。",
      cover_image_url:
        "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600",
      is_published: true,
      has_physical_exhibition: true,
      venue_name: "墨境當代藝廊・松菸一館",
      venue_address: "台北市信義區光復南路 133 號 2 樓",
      start_date: new Date("2026-11-15T00:00:00Z"),
      end_date: new Date("2027-01-31T23:59:59Z"),
      opening_hours: "週二至週日 11:00–19:00（週一休館）",
      admission_info: "免費參觀 · 週末 14:00 提供預約專人導覽",
      exhibition_artworks: {
        create: [
          { artwork_id: "ART-2026-00001", sort_order: 1 },
          { artwork_id: "ART-2026-00002", sort_order: 2 },
          { artwork_id: "ART-2026-00004", sort_order: 3 },
          { artwork_id: "ART-2026-00007", sort_order: 4 },
        ],
      },
    },
  });

  await prisma.curated_Exhibitions.create({
    data: {
      exhibition_id: "EXH-2026-0002",
      title: "日常裡的真跡 — 居家租賃與藏家二級流通精選",
      subtitle: "純線上策展 · 支援單件月租、年度換畫與透明二級收藏",
      curator_name: "墨境畫廊策展團隊",
      description:
        "專為現代居家與設計事務所策劃的線上特展，精選多件可彈性月租、以租代買 100% 折抵的原創與限量作品，並特別納入附有完整流轉履歷的藏家二級釋出與 1980 年代佚名老畫廊油畫，讓收藏從容走入日常空間。",
      cover_image_url:
        "https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=1600",
      is_published: true,
      has_physical_exhibition: false,
      venue_name: null,
      venue_address: null,
      start_date: null,
      end_date: null,
      opening_hours: null,
      admission_info: null,
      exhibition_artworks: {
        create: [
          { artwork_id: "ART-2026-00003", sort_order: 1 },
          { artwork_id: "ART-2026-00006", sort_order: 2 },
          { artwork_id: "ART-2026-00008", sort_order: 3 },
          { artwork_id: "ART-2026-00009", sort_order: 4 },
        ],
      },
    },
  });

  console.log("✅ 已建立 2 檔精選策展（1 檔虛實整合實體展 + 1 檔純線上特展）");
  console.log("🎉 Seed 測試假資料寫入完成！");
}

main()
  .catch((e) => {
    console.error("❌ Seed 執行失敗:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
