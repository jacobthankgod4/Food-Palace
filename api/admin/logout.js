import { clearSessionCookie } from "../_lib/session.js";
import { sendJson } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { message: "Method not allowed." });
  }
  res.setHeader("Set-Cookie", clearSessionCookie());
  sendJson(res, 200, { signedOut: true });
}
