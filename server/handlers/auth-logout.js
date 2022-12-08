import { methodNotAllowed, sendJson } from "../lib/http.js";
import { clearUserSessionCookie } from "../lib/session.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  res.setHeader("Set-Cookie", clearUserSessionCookie());
  sendJson(res, 200, { signedOut: true });
}
