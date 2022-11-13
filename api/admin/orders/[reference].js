import { prisma } from "../../_lib/db.js";
import { requireAdmin } from "../../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../../_lib/http.js";

const ALLOWED_STATUSES = [
  "PAID",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "DELIVERED",
  "CANCELLED",
];

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  const reference = String(req.query?.reference || "").trim();
  if (!reference) return sendJson(res, 400, { message: "A reference is required." });

  try {
    if (req.method === "GET") {
      const order = await prisma.order.findUnique({
        where: { reference },
        include: { items: true, payments: true, notifications: true },
      });
      if (!order) return sendJson(res, 404, { message: "Order not found." });
      return sendJson(res, 200, order);
    }

    if (req.method === "PATCH") {
      const body = await readBody(req);
      const status = String(body.status || "").toUpperCase();

      if (!ALLOWED_STATUSES.includes(status)) {
        return sendJson(res, 400, {
          message: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}.`,
        });
      }

      const existing = await prisma.order.findUnique({ where: { reference } });
      if (!existing) return sendJson(res, 404, { message: "Order not found." });

      if (existing.status === "PENDING_PAYMENT" && status !== "CANCELLED") {
        return sendJson(res, 409, {
          message: "Unpaid orders can only be cancelled.",
        });
      }

      const order = await prisma.order.update({
        where: { reference },
        data: { status },
      });
      return sendJson(res, 200, { reference: order.reference, status: order.status });
    }

    methodNotAllowed(res, ["GET", "PATCH"]);
  } catch (error) {
    handleError(res, error);
  }
}
