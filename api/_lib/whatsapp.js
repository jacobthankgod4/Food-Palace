import { formatNaira } from "../../src/lib/money.js";

export function buildOrderMessage(order) {
  const lines = [
    "*NEW PAID FOOD ORDER*",
    "",
    `Order reference: ${order.reference}`,
    `Customer name: ${order.customerName}`,
    `Customer phone: ${order.customerPhone}`,
    "",
    "*ORDER DETAILS*",
    "",
    ...order.items.map(
      (item) =>
        `${item.name} × ${item.quantity} — ${formatNaira(item.lineTotal)}`,
    ),
    "",
    `Subtotal: ${formatNaira(order.subtotal)}`,
    `Delivery fee: ${formatNaira(order.deliveryFee)}`,
    `TOTAL PAID: ${formatNaira(order.total)}`,
    "",
    "Payment status: SUCCESSFUL",
    `Payment reference: ${order.paymentReference}`,
    "",
    `Delivery address: ${order.address}`,
    `Delivery instructions: ${order.deliveryInstructions || "None"}`,
  ];
  if (order.preparationNotes) {
    lines.push(`Preparation notes: ${order.preparationNotes}`);
  }
  return lines.join("\n");
}

function cloudApiConfigured() {
  return Boolean(
    process.env.WHATSAPP_PHONE_NUMBER_ID &&
      process.env.WHATSAPP_ACCESS_TOKEN &&
      process.env.WHATSAPP_RESTAURANT_NUMBER,
  );
}

async function sendViaCloudApi(to, message) {
  const version = process.env.WHATSAPP_API_VERSION || "v20.0";
  const response = await fetch(
    `https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { preview_url: false, body: message },
      }),
    },
  );
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error?.message || "WhatsApp Cloud API request failed");
  }
  return payload?.messages?.[0]?.id ?? null;
}

export function buildClickToChatLink(number, message) {
  const digits = String(number).replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export async function deliverOrderNotification({
  order,
  restaurantNumber,
  paymentReference,
}) {
  const message = buildOrderMessage({ ...order, paymentReference });
  const to = String(restaurantNumber || "").replace(/\D/g, "");

  if (cloudApiConfigured()) {
    try {
      const messageId = await sendViaCloudApi(to, message);
      return {
        mode: "cloud_api",
        status: "sent",
        providerMessageId: messageId,
        message,
      };
    } catch (error) {
      return {
        mode: "cloud_api",
        status: "failed",
        error: error.message,
        message,
        fallbackLink: buildClickToChatLink(to, message),
      };
    }
  }

  return {
    mode: "click_to_chat",
    status: "pending_manual_send",
    message,
    link: buildClickToChatLink(to, message),
  };
}
