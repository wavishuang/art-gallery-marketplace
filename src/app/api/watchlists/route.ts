import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const DEMO_USER_ID = "buyer-alice-01";

export async function GET(request: NextRequest) {
  try {
    const userId =
      request.nextUrl.searchParams.get("userId")?.trim() || DEMO_USER_ID;

    const [userWatches, allCounts] = await Promise.all([
      prisma.artwork_Watchlists.findMany({
        where: { user_id: userId },
        select: {
          watch_id: true,
          artwork_id: true,
          notify_on_relist: true,
          notify_on_price_drop: true,
          notify_on_rent_return: true,
          has_expressed_interest: true,
          interest_message: true,
        },
      }),
      prisma.artwork_Watchlists.groupBy({
        by: ["artwork_id"],
        _count: { watch_id: true },
      }),
    ]);

    const countsByArtwork: Record<string, number> = {};
    for (const row of allCounts) {
      countsByArtwork[row.artwork_id] = row._count.watch_id;
    }

    return NextResponse.json({
      userId,
      watches: userWatches,
      artworkIds: userWatches.map((w) => w.artwork_id),
      interestArtworkIds: userWatches
        .filter((w) => w.has_expressed_interest)
        .map((w) => w.artwork_id),
      countsByArtwork,
    });
  } catch (error) {
    console.error("[GET /api/watchlists] 查詢失敗:", error);
    return NextResponse.json(
      { error: "無法載入追蹤清單資料" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      artworkId?: string;
      userId?: string;
      action?: "toggle" | "express_interest" | "rofr_request";
      interestMessage?: string;
    };

    const artworkId = body.artworkId?.trim();
    const userId = body.userId?.trim() || DEMO_USER_ID;
    const action = body.action ?? "toggle";

    if (!artworkId) {
      return NextResponse.json(
        { error: "缺少必要參數 artworkId" },
        { status: 400 }
      );
    }

    const artwork = await prisma.artworks.findUnique({
      where: { artwork_id: artworkId },
      select: { artwork_id: true, title: true },
    });

    if (!artwork) {
      return NextResponse.json({ error: "找不到指定作品" }, { status: 404 });
    }

    const existing = await prisma.artwork_Watchlists.findUnique({
      where: {
        user_id_artwork_id: {
          user_id: userId,
          artwork_id: artworkId,
        },
      },
    });

    let watching = false;
    let expressedInterest = false;

    if (action === "express_interest" || action === "rofr_request") {
      const defaultMsg =
        action === "rofr_request"
          ? "申請優先買斷：請求觸發現任租戶 48 小時優先買斷通知。"
          : "對私人收藏作品表達匿名購買意願。";
      const message = body.interestMessage?.trim() || defaultMsg;

      await prisma.artwork_Watchlists.upsert({
        where: {
          user_id_artwork_id: {
            user_id: userId,
            artwork_id: artworkId,
          },
        },
        update: {
          has_expressed_interest: true,
          interest_message: message,
          notify_on_relist: true,
          notify_on_rent_return: true,
        },
        create: {
          user_id: userId,
          artwork_id: artworkId,
          notify_on_relist: true,
          notify_on_price_drop: true,
          notify_on_rent_return: true,
          has_expressed_interest: true,
          interest_message: message,
        },
      });
      watching = true;
      expressedInterest = true;
    } else if (existing) {
      await prisma.artwork_Watchlists.delete({
        where: { watch_id: existing.watch_id },
      });
      watching = false;
      expressedInterest = false;
    } else {
      await prisma.artwork_Watchlists.create({
        data: {
          user_id: userId,
          artwork_id: artworkId,
          notify_on_relist: true,
          notify_on_price_drop: true,
          notify_on_rent_return: true,
          has_expressed_interest: false,
        },
      });
      watching = true;
      expressedInterest = false;
    }

    const totalWatchCount = await prisma.artwork_Watchlists.count({
      where: { artwork_id: artworkId },
    });

    return NextResponse.json({
      artworkId,
      watching,
      expressedInterest,
      totalWatchCount,
    });
  } catch (error) {
    console.error("[POST /api/watchlists] 更新失敗:", error);
    return NextResponse.json(
      { error: "無法更新作品追蹤狀態" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      watchId?: string;
      userId?: string;
      artworkId?: string;
      notify_on_relist?: boolean;
      notify_on_price_drop?: boolean;
      notify_on_rent_return?: boolean;
    };

    const data: Record<string, boolean> = {};
    if (typeof body.notify_on_relist === "boolean") {
      data.notify_on_relist = body.notify_on_relist;
    }
    if (typeof body.notify_on_price_drop === "boolean") {
      data.notify_on_price_drop = body.notify_on_price_drop;
    }
    if (typeof body.notify_on_rent_return === "boolean") {
      data.notify_on_rent_return = body.notify_on_rent_return;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "未提供欲更新的通知開關欄位" },
        { status: 400 }
      );
    }

    let updated;
    if (body.watchId) {
      updated = await prisma.artwork_Watchlists.update({
        where: { watch_id: body.watchId },
        data,
      });
    } else if (body.artworkId) {
      const userId = body.userId?.trim() || DEMO_USER_ID;
      updated = await prisma.artwork_Watchlists.update({
        where: {
          user_id_artwork_id: {
            user_id: userId,
            artwork_id: body.artworkId.trim(),
          },
        },
        data,
      });
    } else {
      return NextResponse.json(
        { error: "缺少 watchId 或 artworkId" },
        { status: 400 }
      );
    }

    return NextResponse.json({ watch: updated });
  } catch (error) {
    console.error("[PATCH /api/watchlists] 更新通知偏好失敗:", error);
    return NextResponse.json(
      { error: "無法更新通知開關設定" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const watchId = request.nextUrl.searchParams.get("watchId")?.trim();
    const artworkId = request.nextUrl.searchParams.get("artworkId")?.trim();
    const userId =
      request.nextUrl.searchParams.get("userId")?.trim() || DEMO_USER_ID;

    if (watchId) {
      await prisma.artwork_Watchlists.delete({
        where: { watch_id: watchId },
      });
      return NextResponse.json({ deleted: true, watchId });
    }

    if (artworkId) {
      await prisma.artwork_Watchlists.delete({
        where: {
          user_id_artwork_id: {
            user_id: userId,
            artwork_id: artworkId,
          },
        },
      });
      return NextResponse.json({ deleted: true, artworkId });
    }

    return NextResponse.json(
      { error: "缺少 watchId 或 artworkId" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[DELETE /api/watchlists] 取消追蹤失敗:", error);
    return NextResponse.json({ error: "無法取消追蹤" }, { status: 500 });
  }
}
