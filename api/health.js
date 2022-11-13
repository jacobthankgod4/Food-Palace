import { prisma } from "../_lib/db.js";
import { handleError, sendJson } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { message: "Method not allowed." });
  }

  const checks = {
    paystackKey: Boolean(process.env.PAYSTACK_SECRET_KEY),
    sessionSecret: Boolean(process.env.SESSION_SECRET),
    adminHash: Boolean(process.env.ADMIN_PASSWORD_HASH),
    supabaseStorage: Boolean(
      process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
    whatsappCloudApi: Boolean(
      process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN,
    ),
  };

  try {
    const products = await prisma.product.count();
    sendJson(res, 200, { ok: true, database: "connected", products, checks });
  } catch (error) {
    console.error("Health check failed:", error.message);
    sendJson(res, 500, { ok: false, database: "unreachable", checks });
  }
}
