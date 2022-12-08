import { prisma } from "../lib/db.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../lib/http.js";
import { clientIp, rateLimit } from "../lib/rateLimit.js";
import { checkPassword, createUserSessionCookie } from "../lib/session.js";
import { publicUser } from "./auth-register.js";

function phoneVariants(value) {
  const raw = String(value || "").replace(/[\s-]/g, "");
  if (!raw) return [];
  if (raw.startsWith("0")) return [raw, `+234${raw.slice(1)}`];
  if (raw.startsWith("+234")) return [raw, `0${raw.slice(4)}`];
  if (raw.startsWith("234")) return [raw, `+${raw}`, `0${raw.slice(3)}`];
  return [raw];
}

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const limit = rateLimit(`auth-login:${clientIp(req)}`, {
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return sendJson(res, 429, {
        message: "Too many sign-in attempts. Please wait a few minutes.",
      });
    }

    const body = await readBody(req);
    const identifier = String(body.identifier || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return sendJson(res, 400, {
        message: "Enter your email or phone number and your password.",
      });
    }

    const looksLikeEmail = identifier.includes("@");
    const user = looksLikeEmail
      ? await prisma.user.findUnique({
          where: { email: identifier.toLowerCase() },
        })
      : await prisma.user.findFirst({
          where: { phone: { in: phoneVariants(identifier) } },
        });

    if (!user || !checkPassword(password, user.passwordHash)) {
      return sendJson(res, 401, {
        message: "Invalid email/phone or password.",
      });
    }

    res.setHeader("Set-Cookie", createUserSessionCookie(user));
    sendJson(res, 200, { user: publicUser(user) });
  } catch (error) {
    handleError(res, error);
  }
}
