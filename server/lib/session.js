import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "fp_admin";
const USER_COOKIE_NAME = "fp_user";
const SESSION_TTL_SECONDS = 60 * 60 * 8;
const USER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 16) {
    throw Object.assign(new Error("SESSION_SECRET is not configured."), {
      statusCode: 500,
    });
  }
  return value;
}

function sign(payload) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function buildCookie(name, data, ttlSeconds) {
  const payload = Buffer.from(
    JSON.stringify({
      ...data,
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    }),
  ).toString("base64url");
  const token = `${payload}.${sign(payload)}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${name}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${ttlSeconds}${secure}`;
}

function clearCookie(name) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${name}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`;
}

export function parseCookies(req) {
  const header = req.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}

function readSession(req, cookieName) {
  const token = parseCookies(req)[cookieName];
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  if (expected.length !== signature.length) return null;
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export function createSessionCookie(email) {
  return buildCookie(COOKIE_NAME, { email }, SESSION_TTL_SECONDS);
}

export function clearSessionCookie() {
  return clearCookie(COOKIE_NAME);
}

export function getSession(req) {
  return readSession(req, COOKIE_NAME);
}

export function createUserSessionCookie(user) {
  return buildCookie(
    USER_COOKIE_NAME,
    { sub: user.id, email: user.email },
    USER_SESSION_TTL_SECONDS,
  );
}

export function clearUserSessionCookie() {
  return clearCookie(USER_COOKIE_NAME);
}

export function getUserSession(req) {
  return readSession(req, USER_COOKIE_NAME);
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(String(password), salt, 64);
  return `scrypt:${salt}:${derived.toString("hex")}`;
}

export function checkPassword(password, stored) {
  const [scheme, salt, hash] = String(stored || "").split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const derived = scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (expected.length !== derived.length) return false;
  return timingSafeEqual(derived, expected);
}

export function verifyPassword(password) {
  const stored = process.env.ADMIN_PASSWORD_HASH || "";
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const derived = scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (expected.length !== derived.length) return false;
  return timingSafeEqual(derived, expected);
}

export function adminEmail() {
  return (process.env.ADMIN_EMAIL || "").toLowerCase();
}
