import { NextRequest, NextResponse } from "next/server";
import { BANK_REMITTANCE_INFO } from "@/lib/bank-info";
import { getOrderById } from "@/lib/orders";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ order_id: string }> }
) {
  try {
    const { order_id } = await context.params;
    const order = await getOrderById(order_id);
    if (!order) {
      return NextResponse.json(
        { error: `找不到訂單編號 ${order_id}` },
        { status: 404 }
      );
    }
    return NextResponse.json({
      order,
      bankInfo: BANK_REMITTANCE_INFO,
    });
  } catch (error) {
    console.error("[API GET /api/orders/[order_id]] 查詢失敗:", error);
    return NextResponse.json(
      { error: "無法查詢訂單資料，請稍後再試。" },
      { status: 500 }
    );
  }
}
