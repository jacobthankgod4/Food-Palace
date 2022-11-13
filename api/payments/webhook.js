import { markOrderPaid } from "../_lib/orders.js";
import { notifyRestaurantOfPaidOrder } from "../_lib/notify.js";
import { isValidWebhookSignature } from "../_lib/paystack.js";
import { handleError, readRawBody, sendJson } from "../_lib/http.js";

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { message: "Method not allowed." });
  }

  try {
    const raw = await readRawBody(req);
    const signature = req.headers["x-paystack-signature"];

    const valid = await isValidWebhookSignature(raw, signature);
    if (!valid) {
      return sendJson(res, 401, { message: "Invalid webhook signature." });
    }

    const event = JSON.parse(raw.toString("utf8"));
    if (event.event !== "charge.success") {
      return sendJson(res, 200, { received: true, ignored: true });
    }

    const transaction = event.data;
    const { order, paymentReference } = await markOrderPaid(
      transaction.reference,
      transaction,
    );
    const notification = await notifyRestaurantOfPaidOrder(order, paymentReference);

    sendJson(res, 200, {
      received: true,
      orderReference: order.reference,
      notificationStatus: notification.status ?? notification.notification?.status,
    });
  } catch (error) {
    // Paystack retries on non-2xx, so report the failure and let it retry.
    handleError(res, error);
  }
}
