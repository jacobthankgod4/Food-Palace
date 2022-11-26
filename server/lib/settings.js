import { prisma } from "./db.js";

export async function getSettings() {
  const rows = await prisma.setting.findMany();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function getDeliveryFee() {
  const settings = await getSettings();
  const fee = Number(settings.deliveryFee);
  return Number.isFinite(fee) && fee >= 0 ? fee : 1500;
}

export async function getRestaurantWhatsappNumber() {
  const settings = await getSettings();
  return (
    settings.restaurantWhatsappNumber ||
    process.env.WHATSAPP_RESTAURANT_NUMBER ||
    ""
  );
}
