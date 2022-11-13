import { createOrder } from "../_lib/orders.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../_lib/http.js";
import { clientIp, rateLimit } from "../_lib/rateLimit.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const limit = rateLimit(`order:${clientIp(req)}`, {
      limit: 6,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfter));
      return sendJson(res, 429, {
        message: "Too many checkout attempts. Please wait a few minutes.",
      });
    }

    const body = await readBody(req);
    const result = await createOrder({
      customer: body.customer,
      items: body.items,
      req,
    });
    sendJson(res, 201, result);
  } catch (error) {
    handleError(res, error);
  }
}
