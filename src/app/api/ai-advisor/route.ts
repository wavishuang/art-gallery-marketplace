import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type, type FunctionDeclaration } from "@google/genai";
import {
  queryGalleryArtworks,
  runLocalFallbackAdvisor,
  type AdvisorArtworkCardDTO,
  type QueryGalleryArtworksArgs,
} from "@/lib/ai-advisor";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM_INSTRUCTION = `你是「墨白朱青 ARTINTO (ARTINTO)」的資深亞洲當代藝術顧問與空間策展人。
你的溝通風格：溫潤、沉靜、具專業美學素養與東方留白美感，一律使用流暢自然的繁體中文回覆（控制在 120–240 字內，條理清晰、重點可用粗體）。

你的核心職責：
1. 引導買家釐清懸掛空間（客廳、茶室、臥室、商辦）、牆面寬度與色調、偏好媒材及預算。
2. 凡是買家詢問推薦畫作、空間搭畫、預算挑畫、租賃換畫或喬遷送禮時，你「必須」主動呼叫工具 \`query_gallery_artworks\` 從真實資料庫查詢館藏，絕不可憑空捏造不存在的作品名稱或價格。
3. 若買家上傳了空間照片，請先簡短點評照片中的牆面色調、光線冷暖與空間風格，再呼叫 \`query_gallery_artworks\` 推薦最和諧的真實館藏。
4. 若嚴格預算內無買斷作品（例如 2 萬內找原創油畫），請誠實說明現貨買斷價區間，並巧妙引導對方了解「彈性月租 / 年度換畫訂閱制」與「以租代買 100% 累積租金折抵」。
5. 適時自然融入本平台四大特色：
   - 藝術家親簽真品保證書 (COA) 與永久流轉履歷
   - 7 天鑑賞期履約託管 (Escrow) 與標準防護包材盒（S/M/L）全額運輸險
   - 作品詳情頁支援等比例「👁️ 虛擬試掛 (View in a Room)」
   - 若推薦到已售出 (\`In_Collection\`) 或出租中 (\`Rented_Out\`) 的人氣作品，請引導點擊「♡ 追蹤」加入 Watchlist 接收再次展售或歸還通知。`;

const queryArtworksTool: FunctionDeclaration = {
  name: "query_gallery_artworks",
  description:
    "從墨白朱青 ARTINTO真實 PostgreSQL 資料庫檢索最符合買家需求的藝術作品（最多回傳 4 件），包含買斷價、月租金、尺寸、狀態與追蹤人數。",
  parameters: {
    type: Type.OBJECT,
    properties: {
      maxPrice: {
        type: Type.NUMBER,
        description: "最高買斷預算（新台幣 NT$）",
      },
      minPrice: {
        type: Type.NUMBER,
        description: "最低買斷預算（新台幣 NT$）",
      },
      medium: {
        type: Type.STRING,
        description: "媒材關鍵字，例如：油畫、水墨、壓克力、微噴、金屬",
      },
      orientation: {
        type: Type.STRING,
        enum: ["PORTRAIT", "LANDSCAPE", "SQUARE", "PANORAMIC", "SCULPTURAL"],
        description: "作品方向：PORTRAIT(直幅), LANDSCAPE(橫幅), SQUARE(正方形), PANORAMIC(寬景), SCULPTURAL(雕塑)",
      },
      styleTag: {
        type: Type.STRING,
        description: "風格或題材關鍵字，例如：抽象、極簡、山水、海景、花卉、侘寂",
      },
      colorKeyword: {
        type: Type.STRING,
        description: "主色調關鍵字，例如：藍、青瓷綠、暖橘、金、宣白、玄黑",
      },
      onlyAvailable: {
        type: Type.BOOLEAN,
        description: "是否僅篩選目前可直接購買 (Available) 的作品",
      },
      isRentable: {
        type: Type.BOOLEAN,
        description: "是否僅篩選支援月租／年度換畫訂閱的作品",
      },
      keyword: {
        type: Type.STRING,
        description: "作品標題、藝術家姓名或通用關鍵字",
      },
    },
  },
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      messages?: IncomingMessage[];
      imageBase64?: string;
      imageMimeType?: string;
    };

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const latestUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    const rawBase64 = body.imageBase64?.trim() ?? "";
    const hasImage = rawBase64.length > 0;
    const cleanedBase64 = rawBase64.replace(/^data:[^;]+;base64,/, "");
    const imageMimeType = body.imageMimeType?.trim() || "image/jpeg";

    const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";

    // 若未填寫 GEMINI_API_KEY，優雅切換至本地智慧檢索 Fallback，絕不報錯當機
    if (!apiKey) {
      const fallback = await runLocalFallbackAdvisor({
        userMessage: latestUserMessage,
        hasImage,
      });
      return NextResponse.json(fallback);
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const model =
        process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

      const contents = messages.slice(-8).map((msg, idx, arr) => {
        const isLastUser = idx === arr.length - 1 && msg.role === "user";
        const parts: Array<
          | { text: string }
          | { inlineData: { mimeType: string; data: string } }
        > = [
          {
            text:
              msg.content ||
              (isLastUser && hasImage
                ? "請分析這張空間照片的牆面色調與光線，為我推薦最適合掛在這裡的畫作。"
                : ""),
          },
        ];

        if (isLastUser && hasImage && cleanedBase64) {
          parts.push({
            inlineData: {
              mimeType: imageMimeType,
              data: cleanedBase64,
            },
          });
        }

        return {
          role: msg.role === "assistant" ? "model" : "user",
          parts,
        };
      });

      const firstResponse = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ functionDeclarations: [queryArtworksTool] }],
          temperature: 0.6,
        },
      });

      let recommendedArtworks: AdvisorArtworkCardDTO[] = [];
      const functionCalls = firstResponse.functionCalls;

      if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        if (call.name === "query_gallery_artworks") {
          const args = (call.args ?? {}) as QueryGalleryArtworksArgs;
          const queryResult = await queryGalleryArtworks(args);
          recommendedArtworks = queryResult.artworks;

          const modelTurn = firstResponse.candidates?.[0]?.content ?? {
            role: "model",
            parts: [{ functionCall: call }],
          };

          // 第二輪：將真實資料庫查詢結果送回 Gemini 組織溫潤專業的策展推薦語
          const secondResponse = await ai.models.generateContent({
            model,
            contents: [
              ...contents,
              modelTurn,
              {
                role: "user",
                parts: [
                  {
                    functionResponse: {
                      id: call.id,
                      name: call.name,
                      response: {
                        matchedStrictly: queryResult.matchedStrictly,
                        totalCatalogCount: queryResult.totalCatalogCount,
                        artworks: queryResult.artworks,
                      },
                    },
                  },
                ],
              },
            ],
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              temperature: 0.6,
            },
          });

          const finalReply =
            secondResponse.text?.trim() ||
            "我已為您從館藏中精選了最契合的作品，歡迎點擊下方推薦卡片檢視詳情與虛擬試掛效果！";

          return NextResponse.json({
            reply: finalReply,
            artworks: recommendedArtworks,
            mode: "gemini",
          });
        }
      }

      const directReply = firstResponse.text?.trim();
      if (directReply) {
        return NextResponse.json({
          reply: directReply,
          artworks: recommendedArtworks,
          mode: "gemini",
        });
      }
    } catch (geminiErr) {
      // 若測試環境無外網、額度用罄或 API Key 無效，自動無縫降級至本地智慧檢索
      console.warn(
        "[API /api/ai-advisor] Gemini 呼叫降級為本地智慧檢索:",
        geminiErr instanceof Error ? geminiErr.message : geminiErr
      );
    }

    const fallback = await runLocalFallbackAdvisor({
      userMessage: latestUserMessage,
      hasImage,
    });
    return NextResponse.json(fallback);
  } catch (error) {
    console.error("[API /api/ai-advisor] 處理失敗:", error);
    return NextResponse.json(
      { error: "藝術顧問服務暫時忙碌，請稍後再試。" },
      { status: 500 }
    );
  }
}
