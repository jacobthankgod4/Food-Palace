import { prisma } from "../lib/db.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../lib/http.js";
import { clientIp, rateLimit } from "../lib/rateLimit.js";
import { createUserSessionCookie, hashPassword } from "../lib/session.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^(\+?234|0)[789][01]\d{8}$/;

function normalizePhone(value) {
  return String(value || "").replace(/[\s-]/g, "");
}

export function publicUser(user) {
  return { email: user.email, phone: user.phone, createdAt: user.createdAt };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);

  try {
    const limit = rateLimit(`auth-register:${clientIp(req)}`, {
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return sendJson(res, 429, {
        message: "Too many sign-up attempts. Please wait a few minutes.",
      });
    }

    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const phone = normalizePhone(body.phone);
    const password = String(body.password || "");

    const errors = {};
    if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
    if (!PHONE_RE.test(phone)) {
      errors.phone = "Enter a valid Nigerian phone number.";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    if (password.length > 200) {
      errors.password = "Password is too long.";
    }

    if (Object.keys(errors).length > 0) {
      return sendJson(res, 400, {
        message: "Please correct the highlighted details.",
        details: errors,
      });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
      select: { email: true, phone: true },
    });

    if (existing) {
      const field = existing.email === email ? "email" : "phone";
      return sendJson(res, 409, {
        message:
          field === "email"
            ? "An account with this email already exists. Please sign in instead."
            : "An account with this phone number already exists. Please sign in instead.",
        details: {
          [field]:
            field === "email"
              ? "This email is already registered."
              : "This phone number is already registered.",
        },
      });
    }

    const user = await prisma.user.create({
      data: { email, phone, passwordHash: hashPassword(password) },
    });

    res.setHeader("Set-Cookie", createUserSessionCookie(user));
    sendJson(res, 201, { user: publicUser(user) });
  } catch (error) {
    const db = process.env.DATABASE_URL || "MISSING";
    sendJson(res, 500, {
      message: error.message || "Something went wrong.",
      dbHost: db.replace(/:[^@]*@/, ":***@"),
    });
  }
}
