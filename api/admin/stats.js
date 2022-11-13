import { prisma } from "../_lib/db.js";
import { requireAdmin } from "../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, sendJson } from "../_lib/http.js";

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  if (!requireAdmin(req, res)) return;

  try {
    const now = new Date();
    const today = startOfDay(now);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const paidStatuses = ["PAID", "ACCEPTED", "PREPARING", "READY", "DELIVERED"];

    const [todayAgg, monthAgg, allTimeAgg, orderCounts, pendingCount] =
      await Promise.all([
        prisma.order.aggregate({
          where: { status: { in: paidStatuses }, createdAt: { gte: today } },
          _sum: { total: true },
          _count: true,
        }),
        prisma.order.aggregate({
          where: { status: { in: paidStatuses }, createdAt: { gte: monthStart } },
          _sum: { total: true },
          _count: true,
        }),
        prisma.order.aggregate({
          where: { status: { in: paidStatuses } },
          _sum: { total: true },
          _count: true,
        }),
        prisma.order.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
        prisma.order.count({ where: { status: "PAID" } }),
      ]);

    sendJson(res, 200, {
      today: { revenue: todayAgg._sum.total || 0, orders: todayAgg._count },
      month: { revenue: monthAgg._sum.total || 0, orders: monthAgg._count },
      allTime: { revenue: allTimeAgg._sum.total || 0, orders: allTimeAgg._count },
      byStatus: Object.fromEntries(
        orderCounts.map((row) => [row.status, row._count._all]),
      ),
      newOrders: pendingCount,
    });
  } catch (error) {
    handleError(res, error);
  }
}
