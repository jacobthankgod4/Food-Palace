import { getSession } from "./session.js";
import { sendJson } from "./http.js";

export function requireAdmin(req, res) {
  const session = getSession(req);
  if (!session) {
    sendJson(res, 401, { message: "Sign in to the admin dashboard first." });
    return null;
  }
  return session;
}
