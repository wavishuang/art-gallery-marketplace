import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/orders";
import { OrderCompleteClient } from "@/components/checkout/OrderCompleteClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "訂單完成與匯款回報 | 墨境畫廊 MOJING GALLERY",
  description: "檢視銀行匯款專戶資訊、匯款截止倒數，並回報匯款帳號後五碼以進入人工核帳託管流程。",
};

interface OrderCompletePageProps {
  params: Promise<{ order_id: string }>;
}

export default async function OrderCompletePage({
  params,
}: OrderCompletePageProps) {
  const { order_id } = await params;
  const order = await getOrderById(order_id);

  if (!order) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <OrderCompleteClient initialOrder={order} />
    </main>
  );
}
