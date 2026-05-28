/**
 * /shops/:shopId/overview — the KPIs that power the dashboard home page.
 *
 * For v1 we compute everything on demand from raw rows. Once shops have
 * thousands of orders/conversations, move these to a materialised view
 * refreshed by a cron job (Phase 4.5 — observability).
 */
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import { OverviewKpis } from "../../schemas/entities.js";

const ShopParam = z.object({ shopId: z.string() });

export const overviewRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/shops/:shopId/overview",
    {
      schema: {
        tags: ["overview"],
        summary: "Aggregated KPIs for the dashboard home page",
        params: ShopParam,
        response: { 200: OverviewKpis },
      },
    },
    async (req) => {
      const { shopId } = req.params;
      const dayStart = startOfDay(new Date());

      // Today's orders + revenue.
      const todayOrders = await prisma.order.findMany({
        where: { shopId, placedAt: { gte: dayStart } },
        select: { amountCents: true, status: true, channel: true },
      });
      const ordersToday = todayOrders.length;
      const revenueTodayCents = todayOrders.reduce(
        (s, o) => s + o.amountCents,
        0,
      );
      const pendingOrders = todayOrders.filter((o) => o.status === "PENDING").length;
      const aiCount = todayOrders.filter((o) => o.channel === "AI").length;
      const aiHandledPct =
        ordersToday === 0
          ? 0
          : Math.min(100, Math.max(0, Math.round((aiCount / ordersToday) * 100)));

      // Revenue grouped by month — straight SQL is cleaner than Prisma here.
      const monthly = await prisma.$queryRaw<
        Array<{ month: string; revenue_cents: bigint; orders: bigint }>
      >`
        SELECT
          to_char(date_trunc('month', placed_at), 'Mon') AS month,
          SUM(amount_cents)::bigint AS revenue_cents,
          COUNT(*)::bigint AS orders
        FROM orders
        WHERE shop_id = ${shopId}
        GROUP BY date_trunc('month', placed_at)
        ORDER BY date_trunc('month', placed_at) ASC
      `;

      // Last 7 days of conversations, grouped by day-of-week and channel.
      const weekStart = new Date(dayStart);
      weekStart.setDate(weekStart.getDate() - 6);
      const weekly = await prisma.$queryRaw<
        Array<{ day: string; channel: string; count: bigint }>
      >`
        SELECT
          to_char(date_trunc('day', last_message_at), 'Dy') AS day,
          channel::text AS channel,
          COUNT(*)::bigint AS count
        FROM conversations
        WHERE shop_id = ${shopId}
          AND last_message_at >= ${weekStart}
        GROUP BY 1, 2
        ORDER BY 1
      `;
      const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const weeklyConversations = weekDays.map((day) => {
        const ai = weekly.find((r) => r.day.trim() === day && r.channel === "AI");
        const human = weekly.find(
          (r) => r.day.trim() === day && r.channel === "STAFF",
        );
        return {
          day,
          ai: Number(ai?.count ?? 0),
          human: Number(human?.count ?? 0),
        };
      });

      // Top products by units sold.
      const top = await prisma.product.findMany({
        where: { shopId },
        orderBy: { soldCount: "desc" },
        take: 5,
        select: { name: true, soldCount: true },
      });
      const totalSold = top.reduce((s, p) => s + p.soldCount, 0) || 1;
      const topProducts = top.map((p) => ({
        name: p.name,
        pct: Math.round((p.soldCount / totalSold) * 100),
      }));

      return {
        ordersToday,
        revenueTodayCents,
        aiHandledPct,
        avgResponseSeconds: 1.4, // TODO(metrics): derive from message timestamps
        pendingOrders,
        revenueByMonth: monthly.map((m) => ({
          month: m.month.trim(),
          revenueCents: Number(m.revenue_cents),
          orders: Number(m.orders),
        })),
        weeklyConversations,
        topProducts,
      };
    },
  );
};

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
