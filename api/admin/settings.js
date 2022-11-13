import { prisma } from "../_lib/db.js";
import { requireAdmin } from "../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../_lib/http.js";

const EDITABLE_KEYS = ["deliveryFee", "restaurantWhatsappNumber"];

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const rows = await prisma.setting.findMany();
      return sendJson(res, 200, Object.fromEntries(rows.map((row) => [row.key, row.value])));
    }

    if (req.method === "PUT") {
      const body = await readBody(req);
      const updates = [];

      for (const key of EDITABLE_KEYS) {
        if (body[key] === undefined) continue;
        const value = String(body[key]).trim();

        if (key === "deliveryFee") {
          const fee = Number(value);
          if (!Number.isInteger(fee) || fee < 0) {
            return sendJson(res, 400, {
              message: "Delivery fee must be a whole number of naira.",
            });
          }
        }

        if (key === "restaurantWhatsappNumber" && !/^\d{10,15}$/.test(value)) {
          return sendJson(res, 400, {
            message:
              "WhatsApp number must be 10-15 digits in international format, e.g. 2349011838106.",
          });
        }

        updates.push(
          prisma.setting.upsert({
            where: { key },
            update: { value },
            create: { key, value },
          }),
        );
      }

      await prisma.$transaction(updates);
      const rows = await prisma.setting.findMany();
      return sendJson(res, 200, Object.fromEntries(rows.map((row) => [row.key, row.value])));
    }

    methodNotAllowed(res, ["GET", "PUT"]);
  } catch (error) {
    handleError(res, error);
  }
}
