import { handleError, methodNotAllowed, readBody, sendJson } from "../_lib/http.js";
import {
  adminEmail,
  createSessionCookie,
  verifyPassword,
} from "../_lib/session.js";

const attempts = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function rateLimited(ip) {
  const now = Date.now();
  const record = attempts.get(ip) || { count: 0, reset: now + WINDOW_MS };
  if (now > record.reset) {
    record.count = 0;
    record.reset = now + WINDOW_MS;
  }
  record.count += 1;
  attempts.set(ip, record);
  return record.count > MAX_ATTEMPTS;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const ip =
      (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
      req.socket?.remoteAddress ||
      "unknown";

    if (rateLimited(ip)) {
      return sendJson(res, 429, {
        message: "Too many sign-in attempts. Try again in a few minutes.",
      });
    }

    if (!process.env.ADMIN_PASSWORD_HASH) {
      return sendJson(res, 503, {
        message:
          "Admin login is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH.",
      });
    }

    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (email !== adminEmail() || !verifyPassword(password)) {
      return sendJson(res, 401, { message: "Invalid email or password." });
    }

    res.setHeader("Set-Cookie", createSessionCookie(email));
    sendJson(res, 200, { email });
  } catch (error) {
    handleError(res, error);
  }
}
