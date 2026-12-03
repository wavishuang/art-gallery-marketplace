import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { releaseExpiredBankOrders, serializeOrder } from "@/lib/orders";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ order_id: string }> }
) {
  try {
    await releaseExpiredBankOrders();

    const { order_id } = await context.params;
    const body = (await request.json()) as {
      remittanceLastFive?: string;
      remittanceNote?: string;
    };

    const lastFive = (body.remittanceLastFive ?? "").trim();
    const note = body.remittanceNote?.trim() || null;

    if (!/^\d{5}$/.test(lastFive)) {
      return NextResponse.json(
        { error: "匯款帳號後五碼格式錯誤，請輸入 5 碼純數字（例如 12345）。" },
        { status: 400 }
      );
    }

    const existing = await prisma.orders.findUnique({
      where: { order_id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: `找不到訂單編號 ${order_id}` },
        { status: 404 }
      );
    }

    if (existing.status === "cancelled") {
      return NextResponse.json(
        { error: "此訂單已逾時取消或經管理員撤銷，無法再回報匯款資訊。" },
        { status: 409 }
      );
    }

    if (existing.status === "paid") {
      return NextResponse.json(
        { error: "此訂單已完成收款核帳，無需重複回報。" },
        { status: 409 }
      );
    }

    const updated = await prisma.orders.update({
      where: { order_id },
      data: {
        status: "verifying",
        remittance_last_five: lastFive,
        remittance_reported_at: new Date(),
        remittance_note: note,
      },
      include: {
        artwork: {
          include: {
            artist: true,
          },
        },
      },
    });

    return NextResponse.json({
      order: serializeOrder(updated),
      message: `已成功回報匯款帳號後五碼（${lastFive}），訂單已進入「待管理員人工核帳」狀態。`,
    });
  } catch (error) {
    console.error("[API report-remittance] 回報失敗:", error);
    return NextResponse.json(
      { error: "回報匯款資訊失敗，請稍後再試。" },
      { status: 500 }
    );
  }
}
