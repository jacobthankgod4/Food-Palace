import { prisma } from "../../_lib/db.js";
import { requireAdmin } from "../../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, sendJson } from "../../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  if (!requireAdmin(req, res)) return;

  try {
    const status = String(req.query?.status || "").trim();
    const search = String(req.query?.q || "").trim();
    const take = Math.min(Number(req.query?.limit) || 50, 100);

    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { reference: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerPhone: { contains: search } },
        { customerEmail: { contains: search, mode: "insensitive" } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      include: { items: true, payments: true, notifications: true },
    });

    sendJson(
      res,
      200,
      orders.map((order) => ({
        reference: order.reference,
        status: order.status,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerEmail: order.customerEmail,
        address: order.address,
        deliveryInstructions: order.deliveryInstructions,
        preparationNotes: order.preparationNotes,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
        payment: order.payments.find((payment) => payment.status === "success")
          ? {
              status: "success",
              reference:
                order.payments.find((payment) => payment.status === "success")
                  .providerReference || order.reference,
              paidAt: order.payments.find((payment) => payment.status === "success")
                .paidAt,
            }
          : { status: order.payments[0]?.status || "none" },
        whatsapp: order.notifications[0]
          ? {
              mode: order.notifications[0].mode,
              status: order.notifications[0].status,
            }
          : null,
      })),
    );
  } catch (error) {
    handleError(res, error);
  }
}
