import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";

type AssistAction =
  | "generate_description"
  | "suggest_pricing"
  | "detect_detail_crops";

interface AssistRequestBody {
  action?: AssistAction;
  title?: string;
  medium?: string;
  support?: string;
  framing?: string;
  editionType?: string;
  heightCm?: number;
  widthCm?: number;
  imageUrl?: string;
  imageBase64?: string;
  imageMimeType?: string;
  customInstruction?: string;
}

export interface DescriptionStylesResult {
  descriptions: {
    poetic: { label: string; text: string };
    curatorial: { label: string; text: string };
    interior: { label: string; text: string };
  };
  dominant_colors: string[];
  style_tags: string[];
  subject_tags: string[];
  mode: "gemini" | "fallback";
}

export interface PricingSuggestionResult {
  lowPrice: number;
  recommendedPrice: number;
  highPrice: number;
  recommendedMonthlyRent: number;
  areaCm2: number;
  comparableCount: number;
  comparableAvgPrice: number | null;
  pricingRationale: string;
  mode: "gemini" | "fallback";
}

export interface DetailCropBox {
  label: string;
  description: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetailCropsResult {
  crops: DetailCropBox[];
  mode: "gemini" | "fallback";
}

async function resolveInlineImage(params: {
  imageBase64?: string;
  imageMimeType?: string;
  imageUrl?: string;
}): Promise<{ data: string; mimeType: string } | null> {
  if (params.imageBase64?.trim()) {
    const raw = params.imageBase64.trim();
    const match = /^data:([^;]+);base64,(.+)$/.exec(raw);
    if (match) {
      return { mimeType: match[1], data: match[2] };
    }
    return {
      mimeType: params.imageMimeType?.trim() || "image/jpeg",
      data: raw,
    };
  }

  if (params.imageUrl?.trim() && /^https?:\/\//i.test(params.imageUrl.trim())) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(params.imageUrl.trim(), {
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const mimeType =
        res.headers.get("content-type")?.split(";")[0]?.trim() || "image/jpeg";
      const arrBuf = await res.arrayBuffer();
      if (arrBuf.byteLength > 8 * 1024 * 1024) return null;
      return {
        mimeType,
        data: Buffer.from(arrBuf).toString("base64"),
      };
    } catch {
      return null;
    }
  }

  return null;
}

function extractJsonObject<T>(text: string): T | null {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

function clampCropBox(box: Partial<DetailCropBox>, fallback: DetailCropBox): DetailCropBox {
  const width = Math.min(
    0.55,
    Math.max(0.18, Number(box.width) || fallback.width)
  );
  const height = Math.min(
    0.55,
    Math.max(0.18, Number(box.height) || fallback.height)
  );
  const x = Math.min(1 - width, Math.max(0, Number(box.x) ?? fallback.x));
  const y = Math.min(1 - height, Math.max(0, Number(box.y) ?? fallback.y));
  return {
    label: typeof box.label === "string" && box.label.trim() ? box.label.trim() : fallback.label,
    description:
      typeof box.description === "string" && box.description.trim()
        ? box.description.trim()
        : fallback.description,
    x: Number(x.toFixed(3)),
    y: Number(y.toFixed(3)),
    width: Number(width.toFixed(3)),
    height: Number(height.toFixed(3)),
  };
}

function roundToThousand(n: number): number {
  return Math.max(3000, Math.round(n / 1000) * 1000);
}

function roundToHundred(n: number): number {
  return Math.max(500, Math.round(n / 100) * 100);
}

// ======================================================
// Action 1: generate_description
// ======================================================
async function handleGenerateDescription(
  body: AssistRequestBody
): Promise<DescriptionStylesResult> {
  const title = body.title?.trim() || "未命名當代原作";
  const medium = body.medium?.trim() || "油畫 Oil";
  const support = body.support?.trim() || "亞麻畫布";
  const heightCm = Number(body.heightCm) || 90;
  const widthCm = Number(body.widthCm) || 120;

  const fallback: DescriptionStylesResult = {
    descriptions: {
      poetic: {
        label: "溫潤詩意版",
        text: `《${title}》以細膩溫潤的${medium}語彙鋪陳於${support}之上，光影在層疊筆觸間緩緩流動。創作者保留了東方美學獨有的呼吸與留白，使觀者在凝視片刻間感受到時間的沉澱與靜謐。`,
      },
      curatorial: {
        label: "專業策展評論版",
        text: `本作《${title}》（${heightCm} × ${widthCm} cm，${medium}）展現當代東亞繪畫對媒材肌理與空間張力的深度探索。畫面透過克制的色相過渡與明暗對比建立出穩健的構圖秩序，具備高度美術館典藏與二級流通潛力。`,
      },
      interior: {
        label: "居家空間搭配版",
        text: `${heightCm} × ${widthCm} cm 的黃金比例非常適合懸掛於現代客廳沙發主牆、書房或設計事務所接待區。溫潤沉穩的色調能自然融入宣紙白、珪藻土暖灰或原木家具空間，一秒提升整體居家藝文氣息。`,
      },
    },
    dominant_colors: ["#2C4A6E", "#D8CFC4", "#C63D2F", "#1E1E20"],
    style_tags: ["亞洲當代", "東方留白", "抒情抽象"],
    subject_tags: ["自然光影", "空間氛圍"],
    mode: "fallback",
  };

  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey) return fallback;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const inlineImg = await resolveInlineImage({
      imageBase64: body.imageBase64,
      imageMimeType: body.imageMimeType,
      imageUrl: body.imageUrl,
    });

    const prompt = `你是亞洲當代美術館首席策展文字編輯。請根據作品資訊（標題：${title}、媒材：${medium}、基底材：${support}、尺寸：${heightCm}x${widthCm}cm）${
      inlineImg ? "以及附上的畫作影像" : ""
    }，生成 3 種繁體中文作品簡介（每段約 70-110 字），並從畫面萃取 4 個代表 HEX 主色碼、3 個風格標籤 (style_tags) 與 2-3 個題材標籤 (subject_tags)。
請嚴格只回傳以下 JSON 格式（不要加多餘說明文字）：
{
  "poetic": "溫潤詩意版文案",
  "curatorial": "專業策展評論版文案",
  "interior": "居家空間搭配版文案",
  "dominant_colors": ["#HEX1", "#HEX2", "#HEX3", "#HEX4"],
  "style_tags": ["標籤1", "標籤2", "標籤3"],
  "subject_tags": ["題材1", "題材2"]
}`;

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: prompt }];
    if (inlineImg) {
      parts.push({ inlineData: inlineImg });
    }

    const res = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts }],
      config: { temperature: 0.65 },
    });

    const parsed = extractJsonObject<{
      poetic?: string;
      curatorial?: string;
      interior?: string;
      dominant_colors?: string[];
      style_tags?: string[];
      subject_tags?: string[];
    }>(res.text ?? "");

    if (!parsed || (!parsed.poetic && !parsed.curatorial)) {
      return fallback;
    }

    const validColors = Array.isArray(parsed.dominant_colors)
      ? parsed.dominant_colors
          .filter((c): c is string => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c.trim()))
          .slice(0, 5)
      : [];

    return {
      descriptions: {
        poetic: {
          label: "溫潤詩意版",
          text: parsed.poetic?.trim() || fallback.descriptions.poetic.text,
        },
        curatorial: {
          label: "專業策展評論版",
          text:
            parsed.curatorial?.trim() || fallback.descriptions.curatorial.text,
        },
        interior: {
          label: "居家空間搭配版",
          text: parsed.interior?.trim() || fallback.descriptions.interior.text,
        },
      },
      dominant_colors:
        validColors.length >= 3 ? validColors : fallback.dominant_colors,
      style_tags:
        Array.isArray(parsed.style_tags) && parsed.style_tags.length > 0
          ? parsed.style_tags.slice(0, 5)
          : fallback.style_tags,
      subject_tags:
        Array.isArray(parsed.subject_tags) && parsed.subject_tags.length > 0
          ? parsed.subject_tags.slice(0, 4)
          : fallback.subject_tags,
      mode: "gemini",
    };
  } catch (err) {
    console.warn(
      "[ai-assist generate_description] fallback:",
      err instanceof Error ? err.message : err
    );
    return fallback;
  }
}

// ======================================================
// Action 2: suggest_pricing (整合 Prisma 相似作品均價)
// ======================================================
async function handleSuggestPricing(
  body: AssistRequestBody
): Promise<PricingSuggestionResult> {
  const heightCm = Math.max(10, Number(body.heightCm) || 90);
  const widthCm = Math.max(10, Number(body.widthCm) || 120);
  const areaCm2 = heightCm * widthCm;
  const medium = body.medium?.trim() || "油畫 Oil";
  const support = body.support?.trim() || "亞麻畫布";
  const framing = body.framing?.trim() || "原木浮框";
  const editionType = body.editionType?.trim() || "UNIQUE_ORIGINAL";

  // 從 Supabase 查詢相似規格作品均價
  const dbArtworks = await prisma.artworks.findMany({
    include: {
      listings: {
        orderBy: { created_at: "desc" },
        take: 1,
      },
    },
  });

  const mediumLower = medium.toLowerCase();
  const comparablePrices: number[] = [];
  const pricePerCm2List: number[] = [];

  for (const aw of dbArtworks) {
    const p = aw.listings[0]?.price != null ? Number(aw.listings[0].price) : 0;
    if (p <= 0) continue;
    const dims = (aw.dimensions ?? {}) as { height_cm?: number; width_cm?: number };
    const awArea = (Number(dims.height_cm) || 80) * (Number(dims.width_cm) || 100);
    const sameMedium =
      (mediumLower.includes("油") && aw.medium.includes("油")) ||
      (mediumLower.includes("墨") && aw.medium.includes("墨")) ||
      (mediumLower.includes("壓克力") && aw.medium.includes("壓克力")) ||
      (mediumLower.includes("版") && (aw.medium.includes("版") || aw.medium.includes("微噴")));
    const similarArea = awArea >= areaCm2 * 0.45 && awArea <= areaCm2 * 1.8;

    if (sameMedium || similarArea) {
      comparablePrices.push(p);
      pricePerCm2List.push(p / Math.max(400, awArea));
    }
  }

  const comparableAvgPrice =
    comparablePrices.length > 0
      ? Math.round(
          comparablePrices.reduce((s, v) => s + v, 0) / comparablePrices.length
        )
      : null;

  // 基準單價（元 / cm²）依媒材與資料庫均價加權計算
  let baseUnitRate = 10.8; // 油畫基準
  if (/水墨|礦物|金箔|ink/.test(mediumLower)) baseUnitRate = 11.8;
  else if (/壓克力|石膏|金屬|複合|acrylic/.test(mediumLower)) baseUnitRate = 9.8;
  else if (/版畫|微噴|print/.test(mediumLower)) baseUnitRate = 6.2;

  if (pricePerCm2List.length > 0) {
    const dbUnitAvg =
      pricePerCm2List.reduce((s, v) => s + v, 0) / pricePerCm2List.length;
    baseUnitRate = baseUnitRate * 0.45 + dbUnitAvg * 0.55;
  }

  // 版次與裝裱係數
  const editionMultiplier =
    editionType === "LIMITED_EDITION"
      ? 0.52
      : editionType === "OPEN_EDITION"
      ? 0.28
      : 1.0;
  const framingBonus = /未裝裱|無框|unframed/i.test(framing) ? 0 : 6000;

  const rawRecommended = areaCm2 * baseUnitRate * editionMultiplier + framingBonus;
  const recommendedPrice = roundToThousand(rawRecommended);
  const lowPrice = roundToThousand(recommendedPrice * 0.82);
  const highPrice = roundToThousand(recommendedPrice * 1.22);
  const recommendedMonthlyRent = roundToHundred(recommendedPrice * 0.04);

  const defaultRationale = `依據畫面總面積 ${areaCm2.toLocaleString()} cm²（${heightCm} × ${widthCm} cm）、${medium}（${support}）與「${framing}」規格${
    comparablePrices.length > 0
      ? `，並比對本館 ${comparablePrices.length} 件相似作品之實盤均價（約 NT$ ${comparableAvgPrice?.toLocaleString()}）`
      : ""
  }綜合核算。${
    editionType === "UNIQUE_ORIGINAL" ? "原創孤品 (1/1) 具備完整稀缺溢價" : "已納入限量版次市場定價係數"
  }；若同步開放月租，建議月租金定於售價約 4%（NT$ ${recommendedMonthlyRent.toLocaleString()} / 月）最受居家與商辦青睞。`;

  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey) {
    return {
      lowPrice,
      recommendedPrice,
      highPrice,
      recommendedMonthlyRent,
      areaCm2,
      comparableCount: comparablePrices.length,
      comparableAvgPrice,
      pricingRationale: defaultRationale,
      mode: "fallback",
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const prompt = `你是亞洲當代畫廊專業藝術鑑價師。請根據以下量化估算結果，用 2 句專業、具體且具說服力的繁體中文（約 80-110 字）說明為何建議此定價區間與月租策略，直接回傳純文字即可：
- 作品：${body.title || "新上架作品"}（${medium} / ${support} / ${framing}）
- 尺寸與面積：${heightCm} × ${widthCm} cm（${areaCm2} cm²），版次：${editionType}
- 館內相似規格作品數：${comparablePrices.length} 件，均價 NT$ ${comparableAvgPrice ?? "無"}
- 估算區間：低標 NT$ ${lowPrice} / 推薦價 NT$ ${recommendedPrice} / 高標 NT$ ${highPrice} / 建議月租 NT$ ${recommendedMonthlyRent}`;

    const res = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { temperature: 0.45 },
    });

    return {
      lowPrice,
      recommendedPrice,
      highPrice,
      recommendedMonthlyRent,
      areaCm2,
      comparableCount: comparablePrices.length,
      comparableAvgPrice,
      pricingRationale: res.text?.trim() || defaultRationale,
      mode: "gemini",
    };
  } catch (err) {
    console.warn(
      "[ai-assist suggest_pricing] fallback:",
      err instanceof Error ? err.message : err
    );
    return {
      lowPrice,
      recommendedPrice,
      highPrice,
      recommendedMonthlyRent,
      areaCm2,
      comparableCount: comparablePrices.length,
      comparableAvgPrice,
      pricingRationale: defaultRationale,
      mode: "fallback",
    };
  }
}

// ======================================================
// Action 3: detect_detail_crops（支援自動 4 張特寫＋對話指令自訂特寫）
// ======================================================
function inferCustomCropFallback(instruction: string): DetailCropBox {
  const t = instruction.trim();
  if (/左上/.test(t)) {
    return {
      label: "左上角構圖與留白特寫",
      description: `依您指示「${t}」聚焦畫面左上角區域與邊緣光影層次。`,
      x: 0.06,
      y: 0.06,
      width: 0.36,
      height: 0.36,
    };
  }
  if (/右上/.test(t)) {
    return {
      label: "右上角光影與細節特寫",
      description: `依您指示「${t}」鎖定畫面右上方筆觸與留白過渡。`,
      x: 0.56,
      y: 0.06,
      width: 0.36,
      height: 0.36,
    };
  }
  if (/左下/.test(t)) {
    return {
      label: "左下角邊緣與肌理特寫",
      description: `依您指示「${t}」特寫左下方畫布邊角與顏料層次。`,
      x: 0.06,
      y: 0.56,
      width: 0.36,
      height: 0.36,
    };
  }
  if (/右下|簽名|落款/.test(t)) {
    return {
      label: "右下角簽名落款特寫",
      description: `依您指示「${t}」精準放大右下方藝術家親筆落款與印記細節。`,
      x: 0.62,
      y: 0.64,
      width: 0.32,
      height: 0.3,
    };
  }
  if (/邊框|畫框|裝裱|外框/.test(t)) {
    return {
      label: "畫框邊角與裝裱工藝特寫",
      description: `依您指示「${t}」呈現畫作邊緣與裝裱接合細節。`,
      x: 0.02,
      y: 0.28,
      width: 0.32,
      height: 0.42,
    };
  }
  if (/上方|頂部|天空|山嵐/.test(t)) {
    return {
      label: "畫面上方層次與氛圍特寫",
      description: `依您指示「${t}」聚焦畫面上半部遠景與暈染細節。`,
      x: 0.3,
      y: 0.08,
      width: 0.4,
      height: 0.34,
    };
  }
  if (/下方|底部|前景/.test(t)) {
    return {
      label: "畫面下方前景質感特寫",
      description: `依您指示「${t}」放大下方前景筆觸與色彩沉澱。`,
      x: 0.3,
      y: 0.56,
      width: 0.4,
      height: 0.36,
    };
  }
  return {
    label: "中央核心筆觸厚塗特寫",
    description: `依您指示「${t}」放大畫面正中央主體筆觸與顏料肌理。`,
    x: 0.32,
    y: 0.3,
    width: 0.36,
    height: 0.36,
  };
}

async function handleDetectDetailCrops(
  body: AssistRequestBody
): Promise<DetailCropsResult> {
  const customInstruction = body.customInstruction?.trim() ?? "";

  const defaultCrops: DetailCropBox[] = [
    {
      label: "局部筆觸厚塗肌理",
      description: "中央偏上主體區域，展現厚塗顏料堆疊與筆觸方向。",
      x: 0.22,
      y: 0.16,
      width: 0.36,
      height: 0.36,
    },
    {
      label: "視覺核心色彩焦點",
      description: "中段主體光影交會處，呈現色彩層次過渡與空間張力。",
      x: 0.4,
      y: 0.34,
      width: 0.36,
      height: 0.36,
    },
    {
      label: "留白光影與暈染層次",
      description: "左上至中左區域，捕捉宣紙或畫布紋理與細膩光影。",
      x: 0.08,
      y: 0.42,
      width: 0.34,
      height: 0.34,
    },
    {
      label: "落款簽名與邊角細節",
      description: "右下角常見藝術家親筆落款、年代標記與邊角裝裱細節。",
      x: 0.62,
      y: 0.64,
      width: 0.32,
      height: 0.3,
    },
  ];

  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  const inlineImg = await resolveInlineImage({
    imageBase64: body.imageBase64,
    imageMimeType: body.imageMimeType,
    imageUrl: body.imageUrl,
  });

  if (customInstruction) {
    const customFallback = inferCustomCropFallback(customInstruction);
    if (!apiKey || !inlineImg) {
      return { crops: [customFallback], mode: "fallback" };
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
      const prompt = `你是專業藝術品細節攝影策展人。創作者希望新增一張特定部位的細節特寫，指令為：「${customInstruction}」。
請觀察這張畫作主圖，回傳 1 個最精準對應創作者需求的標準化裁切座標框（x, y 為 0~1 左上角比例，width, height 為 0.22~0.48，確保 x+width<=1 且 y+height<=1）。
請嚴格只回傳以下 JSON：
{
  "crops": [
    { "label": "4-10字繁體中文特寫標題", "description": "15-30字繁體中文說明為何裁切此區", "x": 0.3, "y": 0.3, "width": 0.35, "height": 0.35 }
  ]
}`;
      const res = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }, { inlineData: inlineImg }],
          },
        ],
        config: { temperature: 0.3 },
      });
      const parsed = extractJsonObject<{ crops?: Partial<DetailCropBox>[] }>(
        res.text ?? ""
      );
      if (parsed?.crops && parsed.crops.length > 0) {
        return {
          crops: [clampCropBox(parsed.crops[0], customFallback)],
          mode: "gemini",
        };
      }
    } catch (err) {
      console.warn(
        "[ai-assist custom detail crop] fallback:",
        err instanceof Error ? err.message : err
      );
    }
    return { crops: [customFallback], mode: "fallback" };
  }

  if (!apiKey || !inlineImg) {
    return { crops: defaultCrops, mode: "fallback" };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const prompt = `你是專業藝術品攝影與細節策展專家。請分析這張畫作主圖，找出 4 個最適合放大特寫展示給藏家的裁切區域：
1. 局部筆觸厚塗肌理（顏料厚度或水墨暈染最具質感處）
2. 視覺核心色彩焦點（構圖主體或光影張力核心）
3. 留白光影與暈染層次（畫面細膩過渡與媒材紋理處）
4. 落款簽名與邊角細節（若看得到簽名請精準框出，否則框出最具代表性的邊角裝裱／細節處）

座標規範：x, y 為左上角相對比例（0 到 1），width, height 為裁切框相對寬高（建議 0.25 到 0.42 之間），確保 x + width <= 1 且 y + height <= 1。
請嚴格只回傳以下 JSON：
{
  "crops": [
    { "label": "局部筆觸厚塗肌理", "description": "簡短繁體中文說明", "x": 0.2, "y": 0.18, "width": 0.35, "height": 0.35 },
    { "label": "視覺核心色彩焦點", "description": "簡短繁體中文說明", "x": 0.42, "y": 0.34, "width": 0.35, "height": 0.35 },
    { "label": "留白光影與暈染層次", "description": "簡短繁體中文說明", "x": 0.08, "y": 0.42, "width": 0.34, "height": 0.34 },
    { "label": "落款簽名與邊角細節", "description": "簡短繁體中文說明", "x": 0.62, "y": 0.64, "width": 0.32, "height": 0.3 }
  ]
}`;

    const res = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }, { inlineData: inlineImg }],
        },
      ],
      config: { temperature: 0.3 },
    });

    const parsed = extractJsonObject<{ crops?: Partial<DetailCropBox>[] }>(
      res.text ?? ""
    );

    if (!parsed?.crops || parsed.crops.length < 3) {
      return { crops: defaultCrops, mode: "fallback" };
    }

    const count = Math.min(5, Math.max(3, parsed.crops.length));
    return {
      crops: Array.from({ length: count }, (_, idx) =>
        clampCropBox(
          parsed.crops![idx],
          defaultCrops[idx] ?? defaultCrops[defaultCrops.length - 1]
        )
      ),
      mode: "gemini",
    };
  } catch (err) {
    console.warn(
      "[ai-assist detect_detail_crops] fallback:",
      err instanceof Error ? err.message : err
    );
    return { crops: defaultCrops, mode: "fallback" };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AssistRequestBody;
    const action = body.action;

    if (action === "generate_description") {
      const result = await handleGenerateDescription(body);
      return NextResponse.json(result);
    }

    if (action === "suggest_pricing") {
      const result = await handleSuggestPricing(body);
      return NextResponse.json(result);
    }

    if (action === "detect_detail_crops") {
      const result = await handleDetectDetailCrops(body);
      return NextResponse.json(result);
    }

    return NextResponse.json(
      {
        error:
          "無效的 action，僅支援 generate_description、suggest_pricing、detect_detail_crops",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("[POST /api/seller/ai-assist] 失敗:", error);
    return NextResponse.json(
      { error: "AI 上架助手暫時忙碌，請稍後再試" },
      { status: 500 }
    );
  }
}
