import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      inquiryMode?: "b2b" | "commission";
      contactName?: string;
      firmName?: string;
      clientRole?: string;
      email?: string;
      phone?: string;
      spaceType?: string;
      budgetRange?: string;
      wallDimensions?: string;
      artworkQuantity?: string;
      targetTimeline?: string;
      referenceArtworkId?: string;
      projectBrief?: string;
      spaceImageUrls?: string[];
    };

    const contactName = body.contactName?.trim() ?? "";
    const email = body.email?.trim() ?? "";

    if (!contactName || !email) {
      return NextResponse.json(
        { error: "請填寫聯絡人姓名與電子信箱後再提交。" },
        { status: 400 }
      );
    }

    const inquiryType =
      body.inquiryMode === "commission" ? "ART_COMMISSION" : "B2B_SPATIAL";
    const prefix =
      inquiryType === "ART_COMMISSION" ? "ARTINTO-COM" : "ARTINTO-B2B";
    const inquiryId = `${prefix}-2026-${Math.floor(10000 + Math.random() * 89999)}`;

    // 過濾掉未上傳成功的本機 blob: 預覽 URL，僅儲存有效的 HTTP(S) 圖檔網址
    const validImageUrls = Array.isArray(body.spaceImageUrls)
      ? body.spaceImageUrls
          .filter(
            (u): u is string =>
              typeof u === "string" &&
              (u.startsWith("https://") || u.startsWith("http://"))
          )
          .slice(0, 6)
      : [];

    const created = await prisma.space_Inquiries.create({
      data: {
        inquiry_id: inquiryId,
        inquiry_type: inquiryType,
        status: "PENDING_CONTACT",
        contact_name: contactName,
        firm_name: body.firmName?.trim() || null,
        client_role: body.clientRole?.trim() || null,
        email,
        phone: body.phone?.trim() || null,
        space_type: body.spaceType?.trim() || "私人住宅／客廳主牆",
        budget_range:
          body.budgetRange?.trim() || "NT$ 100,000 – 300,000（住宅或單區軟裝）",
        wall_dimensions: body.wallDimensions?.trim() || null,
        artwork_quantity: body.artworkQuantity?.trim() || null,
        target_timeline: body.targetTimeline?.trim() || null,
        reference_artwork_id: body.referenceArtworkId?.trim() || null,
        project_brief: body.projectBrief?.trim() || null,
        space_image_urls: validImageUrls,
      },
    });

    return NextResponse.json(
      {
        inquiry_id: created.inquiry_id,
        inquiry: {
          inquiry_id: created.inquiry_id,
          inquiry_type: created.inquiry_type,
          status: created.status,
          created_at: created.created_at.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/inquiries] 寫入 Space_Inquiries 失敗:", error);
    return NextResponse.json(
      { error: "提交空間專案詢價時發生系統錯誤，請稍後再試或來信 b2b@artinto.art。" },
      { status: 500 }
    );
  }
}
