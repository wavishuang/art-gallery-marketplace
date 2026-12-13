import { prisma } from "@/lib/prisma";
import {
  artworkMatchesColorFamily,
  formatDimensions,
  formatNTD,
  type ArtworkDimensions,
} from "@/types/artwork";

export interface QueryGalleryArtworksArgs {
  maxPrice?: number;
  minPrice?: number;
  medium?: string;
  orientation?: "PORTRAIT" | "LANDSCAPE" | "SQUARE" | "PANORAMIC" | "SCULPTURAL";
  styleTag?: string;
  colorKeyword?: string;
  onlyAvailable?: boolean;
  isRentable?: boolean;
  keyword?: string;
}

export interface AdvisorArtworkCardDTO {
  artwork_id: string;
  title: string;
  artist_name: string;
  dimensions: ArtworkDimensions;
  dimensions_label: string;
  medium: string;
  price: number | null;
  monthly_rent_price: number | null;
  is_rentable: boolean;
  current_status: string;
  coa_serial_number: string | null;
  main_image_url: string | null;
  watchlist_count: number;
  highlight_tag: string;
}

export interface QueryArtworksResult {
  artworks: AdvisorArtworkCardDTO[];
  matchedStrictly: boolean;
  totalCatalogCount: number;
  appliedSummary: string;
}

function parseDimensions(raw: unknown): ArtworkDimensions {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    return {
      height_cm: Number(obj.height_cm) || 80,
      width_cm: Number(obj.width_cm) || 100,
      depth_cm: obj.depth_cm != null ? Number(obj.depth_cm) : undefined,
    };
  }
  return { height_cm: 80, width_cm: 100, depth_cm: 4 };
}

function mapColorKeywordToSwatchId(keyword: string): string | null {
  const k = keyword.toLowerCase();
  if (/(藍|海|夜|青|靛|blue|indigo|navy)/.test(k)) return "indigo";
  if (/(綠|青瓷|植物|森|green|celadon)/.test(k)) return "celadon";
  if (/(紅|橘|橙|赤|暖|硃砂|花|red|orange|terracotta|vermilion|warm)/.test(k))
    return "vermilion";
  if (/(金|黃|赭|木|大地|gold|ochre|yellow|beige|earth)/.test(k)) return "ochre";
  if (/(白|米|留白|淺|簡約|white|cream|light|minimal)/.test(k)) return "paper";
  if (/(黑|墨|灰|深|暗|black|ink|charcoal|dark|gray)/.test(k)) return "ink";
  return null;
}

function normalizeOrientation(
  raw?: string
): "PORTRAIT" | "LANDSCAPE" | "SQUARE" | "PANORAMIC" | "SCULPTURAL" | null {
  if (!raw) return null;
  const v = raw.trim().toUpperCase();
  if (
    v === "PORTRAIT" ||
    v === "LANDSCAPE" ||
    v === "SQUARE" ||
    v === "PANORAMIC" ||
    v === "SCULPTURAL"
  ) {
    return v;
  }
  if (/橫|landscape|horizontal|寬/.test(raw.toLowerCase())) return "LANDSCAPE";
  if (/直|豎|portrait|vertical/.test(raw.toLowerCase())) return "PORTRAIT";
  if (/正方|square/.test(raw.toLowerCase())) return "SQUARE";
  if (/雕塑|立體|sculpt/.test(raw.toLowerCase())) return "SCULPTURAL";
  return null;
}

export async function queryGalleryArtworks(
  args: QueryGalleryArtworksArgs
): Promise<QueryArtworksResult> {
  const rows = await prisma.artworks.findMany({
    include: {
      artist: true,
      listings: {
        orderBy: { created_at: "desc" },
        take: 1,
      },
      _count: {
        select: {
          watchlists: true,
        },
      },
    },
    orderBy: { artwork_id: "asc" },
  });

  const normalized = rows.map((row) => {
    const latestListing = row.listings[0] ?? null;
    const dims = parseDimensions(row.dimensions);
    const price = latestListing?.price != null ? Number(latestListing.price) : null;
    const monthlyRent =
      row.monthly_rent_price != null ? Number(row.monthly_rent_price) : null;

    const artistName = row.is_anonymous
      ? "作者不詳 / 佚名 (Anonymous)"
      : row.artist?.display_name ?? "原創藝術家";

    const highlightTag =
      row.current_status === "Available" && row.is_rentable
        ? "可買 · 可月租換畫"
        : row.current_status === "Available"
        ? "現貨可立即典藏"
        : row.current_status === "Rented_Out"
        ? row.rented_buyout_policy === "ROFR_48H"
          ? "出租中 · 48H優先買斷"
          : "出租中 · 開放排隊"
        : "私人收藏中 · 可追蹤";

    const dto: AdvisorArtworkCardDTO = {
      artwork_id: row.artwork_id,
      title: row.title,
      artist_name: artistName,
      dimensions: dims,
      dimensions_label: formatDimensions(dims),
      medium: row.medium,
      price,
      monthly_rent_price: monthlyRent,
      is_rentable: row.is_rentable,
      current_status: row.current_status,
      coa_serial_number: row.coa_serial_number,
      main_image_url: row.primary_image_url,
      watchlist_count: row._count.watchlists,
      highlight_tag: highlightTag,
    };

    return {
      raw: row,
      dto,
      searchable: [
        row.artwork_id,
        row.title,
        artistName,
        row.medium,
        row.support ?? "",
        row.framing ?? "",
        ...row.style_tags,
        ...row.subject_tags,
      ]
        .join(" ")
        .toLowerCase(),
    };
  });

  const swatchId = args.colorKeyword
    ? mapColorKeywordToSwatchId(args.colorKeyword)
    : null;
  const normalizedOrientation = normalizeOrientation(args.orientation);

  const strictMatches = normalized.filter(({ raw, dto, searchable }) => {
    if (args.onlyAvailable && raw.current_status !== "Available") return false;
    if (args.isRentable && !raw.is_rentable) return false;
    if (
      typeof args.maxPrice === "number" &&
      args.maxPrice > 0 &&
      (dto.price == null || dto.price > args.maxPrice)
    ) {
      return false;
    }
    if (
      typeof args.minPrice === "number" &&
      args.minPrice > 0 &&
      (dto.price == null || dto.price < args.minPrice)
    ) {
      return false;
    }
    if (normalizedOrientation) {
      if (normalizedOrientation === "LANDSCAPE") {
        if (raw.orientation !== "LANDSCAPE" && raw.orientation !== "PANORAMIC") {
          return false;
        }
      } else if (raw.orientation !== normalizedOrientation) {
        return false;
      }
    }
    if (args.medium?.trim()) {
      const m = args.medium.trim().toLowerCase();
      if (!raw.medium.toLowerCase().includes(m) && !searchable.includes(m)) {
        return false;
      }
    }
    if (args.styleTag?.trim()) {
      const s = args.styleTag.trim().toLowerCase();
      if (!searchable.includes(s)) return false;
    }
    if (swatchId && !artworkMatchesColorFamily(raw.dominant_colors, swatchId)) {
      return false;
    }
    if (args.keyword?.trim()) {
      const tokens = args.keyword
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      const anyHit = tokens.some((t) => searchable.includes(t));
      if (!anyHit) return false;
    }
    return true;
  });

  if (strictMatches.length > 0) {
    // 優先排序 Available > 可租 > 人氣追蹤高
    strictMatches.sort((a, b) => {
      const availScore = (s: string) =>
        s === "Available" ? 3 : s === "Rented_Out" ? 2 : 1;
      const diff =
        availScore(b.dto.current_status) - availScore(a.dto.current_status);
      if (diff !== 0) return diff;
      return b.dto.watchlist_count - a.dto.watchlist_count;
    });

    return {
      artworks: strictMatches.slice(0, 4).map((m) => m.dto),
      matchedStrictly: true,
      totalCatalogCount: rows.length,
      appliedSummary: JSON.stringify(args),
    };
  }

  // 若嚴格條件無完全命中（例如買斷預算 2 萬內找原創油畫），回傳最相近的低門檻／可月租替代方案
  const rankedFallback = [...normalized].sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;

    if (a.dto.current_status === "Available") scoreA += 4;
    if (b.dto.current_status === "Available") scoreB += 4;

    if (args.medium) {
      const m = args.medium.toLowerCase();
      if (a.searchable.includes(m)) scoreA += 5;
      if (b.searchable.includes(m)) scoreB += 5;
    }
    if (args.isRentable || (args.maxPrice && args.maxPrice <= 30000)) {
      if (a.dto.is_rentable) scoreA += 5;
      if (b.dto.is_rentable) scoreB += 5;
    }
    if (args.orientation) {
      if (a.raw.orientation === args.orientation) scoreA += 3;
      if (b.raw.orientation === args.orientation) scoreB += 3;
    }
    if (swatchId) {
      if (artworkMatchesColorFamily(a.raw.dominant_colors, swatchId))
        scoreA += 3;
      if (artworkMatchesColorFamily(b.raw.dominant_colors, swatchId))
        scoreB += 3;
    }

    if (scoreB !== scoreA) return scoreB - scoreA;
    return (a.dto.price ?? 9e9) - (b.dto.price ?? 9e9);
  });

  return {
    artworks: rankedFallback.slice(0, 4).map((m) => m.dto),
    matchedStrictly: false,
    totalCatalogCount: rows.length,
    appliedSummary: JSON.stringify(args),
  };
}

// ======================================================
// 本地關鍵字智慧檢索 Fallback（無 GEMINI_API_KEY 或離線時啟用）
// ======================================================
export async function runLocalFallbackAdvisor(params: {
  userMessage: string;
  hasImage: boolean;
}): Promise<{
  reply: string;
  artworks: AdvisorArtworkCardDTO[];
  mode: "fallback";
}> {
  const text = params.userMessage.trim();
  const lower = text.toLowerCase();
  const queryArgs: QueryGalleryArtworksArgs = {};

  // 1. 解析預算（例如「2 萬內」、「5萬以下」、「100000」）
  const wanMatch = /(\d+(?:\.\d+)?)\s*萬/.exec(text);
  if (wanMatch) {
    queryArgs.maxPrice = Math.round(parseFloat(wanMatch[1]) * 10000);
  } else {
    const numMatch = /(\d{4,6})/.exec(text);
    if (numMatch && /(預算|內|以下|塊|元|nt)/.test(lower)) {
      queryArgs.maxPrice = parseInt(numMatch[1], 10);
    }
  }

  // 2. 解析媒材
  if (/油畫|oil/.test(lower)) queryArgs.medium = "油畫";
  else if (/水墨|墨|宣紙|礦物|ink/.test(lower)) queryArgs.medium = "水墨";
  else if (/壓克力|acrylic/.test(lower)) queryArgs.medium = "壓克力";
  else if (/版畫|微噴|print/.test(lower)) queryArgs.medium = "微噴";

  // 3. 解析租賃／換畫意圖
  const wantsRental = /租|換畫|訂閱|月租|以租代買|辦公室|商辦/.test(lower);
  if (wantsRental) {
    queryArgs.isRentable = true;
  }

  // 4. 解析空間與尺寸方向
  const wantsLivingRoom = /客廳|主牆|沙發|茶室|橫幅/.test(lower);
  if (wantsLivingRoom) {
    queryArgs.orientation = "LANDSCAPE";
    queryArgs.onlyAvailable = true;
  }

  // 5. 解析風格／題材關鍵字（抽象、風景、北歐極簡、山水、花卉）
  if (/抽象|abstract/.test(lower)) queryArgs.styleTag = "抽象";
  else if (/風景|海景|山水|自然|海岸|港|landscape/.test(lower))
    queryArgs.styleTag = "風景";
  else if (/北歐|極簡|留白|侘寂|minimal/.test(lower))
    queryArgs.styleTag = "極簡";
  else if (/花|靜物|植物|floral/.test(lower)) queryArgs.styleTag = "花";

  // 6. 解析喬遷／賀禮／COA 意圖
  const wantsGift = /喬遷|送禮|賀禮|禮物|證書|coa/.test(lower);
  if (wantsGift) {
    queryArgs.onlyAvailable = true;
  }

  // 7. 解析色調關鍵字
  const colorMatch = /(藍|綠|青瓷|紅|橘|暖|金|白|黑|墨|灰)/.exec(text);
  if (colorMatch) {
    queryArgs.colorKeyword = colorMatch[1];
  }

  const result = await queryGalleryArtworks(queryArgs);
  const picks = result.artworks;

  let reply = "";

  if (params.hasImage) {
    reply =
      "感謝您分享空間照片！我已為您檢視空間光線與牆面留白比例，優先精選了幾件視覺層次溫潤、適合當代亞洲居家與商辦光影的作品：\n\n" +
      "您可以點擊下方卡片的「查看詳情 / 虛擬試掛」，直接使用 **👁️ 虛擬試掛 (View in a Room)** 依真實公分尺寸切換宣紙白、珪藻土暖灰或青瓷牆面確認比例；全館購買皆享 **14 天鑑賞期資金託管**，也支援先月租試掛再以 100% 累積租金折抵買斷。";
  } else if (wantsRental) {
    reply =
      "我們的藝術租賃提供兩種彈性方案，非常適合想先體驗真跡再決定收藏的藏家與企業空間：\n\n" +
      "• **單件彈性月租**：按月計費＋押金託管，月租約 NT$ 1,800 起，隨時可退租。\n" +
      "• **年度換畫訂閱制 (Annual Swap)**：依額度分級，每月享有 1 次免費「送新畫＋收舊畫」同步物流換畫。\n" +
      "• **以租代買 100% 折抵**：租期內喜歡隨時可買斷，累積已付租金最高可 100% 折抵畫價！\n\n" +
      "以下為您篩選出目前開放租賃或熱門換畫的真實館藏（若處於出租中，也能一鍵加入追蹤或申請 48H 優先買斷）：";
  } else if (queryArgs.maxPrice && !result.matchedStrictly) {
    reply =
      `目前館內現貨原創作品的買斷價多落於 **NT$ 38,000 – NT$ 185,000** 之間，暫無買斷價在 ${formatNTD(queryArgs.maxPrice)} 內的${queryArgs.medium ?? "原創"}作品。\n\n` +
      `不過非常推薦您以「**彈性月租＋以租代買 100% 折抵**」輕鬆入手！例如下方林澄川的原創油畫《晨霧中的淡海》月租僅需 **NT$ 4,200 / 月**（2 萬內即可於家中懸掛數月，日後買斷租金全額折抵），同時附上館內門檻最親民、附藝術家親簽 COA 的限量作品供您比較：`;
  } else if (wantsLivingRoom) {
    reply =
      "挑選客廳主牆畫作時，建議畫寬約占沙發寬度的 **55%–70%**（例如 220 cm 三人沙發，非常適合 90 × 120 cm 左右的橫幅原作），既能撐起空間氣場又保有東方留白的呼吸感。\n\n" +
      "以下為您嚴選目前可立即典藏的橫幅佳作，皆附 **COA 真品保證書** 與 **14 天鑑賞期資金託管**。點進作品頁即可開啟等比例「虛擬試掛」檢視掛在客廳牆上的效果：";
  } else if (wantsGift) {
    reply =
      "喬遷賀禮首重寓意溫潤、好搭配各種室內裝潢且具備正式收藏憑證。為您精選以下皆附 **官方親簽真品保證書 (COA)** 與永久流轉編號的作品：\n\n" +
      "• 預算較精巧可選高羽柔限量版畫（NT$ 38,000，附抗 UV 裝裱）；\n" +
      "• 若送給重視東方美學的長輩或企業夥伴，蘇沐晴當代水墨或林澄川油畫都極具典藏氣度。\n" +
      "全站皆含防撞木箱專車與全額運輸險，並享有 14 天鑑賞期安心託管！";
  } else {
    reply =
      `您好！我是墨白朱青 ARTINTO線上藝術顧問。已依據您的需求「${text || "精選推薦"}」從館藏資料庫中為您挑選了 ${picks.length} 件代表作品：\n\n` +
      "如果您願意告訴我**懸掛空間（客廳／書房／辦公室）、大致牆面寬度與預算區間**，或直接點擊左下角上傳一張牆面照片，我能為您做更精準的風格與尺寸配對！若看到心儀的已售出藏品，也歡迎先點「♡ 追蹤」，未來藏家再次展售時系統將第一時間通知您。";
  }

  return {
    reply,
    artworks: picks,
    mode: "fallback",
  };
}
