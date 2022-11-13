import { prisma } from "../_lib/db.js";
import { verifyTransaction } from "../_lib/paystack.js";
import { markOrderPaid } from "../_lib/orders.js";
import { notifyRestaurantOfPaidOrder } from "../_lib/notify.js";
import { handleError, methodNotAllowed, sendJson } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const reference = String(req.query?.reference || "").trim();
    if (!reference) {
      return sendJson(res, 400, { message: "A payment reference is required." });
    }

    const payment = await prisma.payment.findUnique({ where: { reference } });
    if (!payment) {
      return sendJson(res, 404, { message: "Unknown payment reference." });
    }

    let transaction;
    if (payment.status === "success") {
      transaction = {
        status: "success",
        amount: payment.amount,
        currency: payment.currency,
        reference: payment.providerReference || payment.reference,
        channel: payment.channel,
        paid_at: payment.paidAt,
      };
    } else {
      transaction = await verifyTransaction(reference);
    }

    const { order, paymentReference } = await markOrderPaid(reference, transaction);
    const notification = await notifyRestaurantOfPaidOrder(order, paymentReference);

    sendJson(res, 200, {
      order: {
        reference: order.reference,
        status: order.status,
        customerName: order.customerName,
        total: order.total,
        items: order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
        address: order.address,
        deliveryInstructions: order.deliveryInstructions,
        createdAt: order.createdAt,
      },
      notification,
    });
  } catch (error) {
    handleError(res, error);
  }
}
