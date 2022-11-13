import { prisma } from "./db.js";
import { getRestaurantWhatsappNumber } from "./settings.js";
import { deliverOrderNotification } from "./whatsapp.js";

export async function notifyRestaurantOfPaidOrder(order, paymentReference) {
  const existing = await prisma.notification.findFirst({
    where: { orderId: order.id, channel: "whatsapp" },
  });
  if (existing) {
    return { skipped: true, notification: existing };
  }

  const restaurantNumber = await getRestaurantWhatsappNumber();
  const result = await deliverOrderNotification({
    order,
    restaurantNumber,
    paymentReference,
  });

  const notification = await prisma.notification.create({
    data: {
      orderId: order.id,
      channel: "whatsapp",
      mode: result.mode,
      status: result.status,
      providerMessageId: result.providerMessageId ?? null,
      error: result.error ?? null,
    },
  });

  return {
    skipped: false,
    mode: result.mode,
    status: result.status,
    link: result.link ?? null,
    error: result.error ?? null,
    notificationId: notification.id,
  };
}
