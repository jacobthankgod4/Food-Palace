import { getSession } from "../_lib/session.js";
import { sendJson } from "../_lib/http.js";

export default async function handler(req, res) {
  const session = getSession(req);
  if (!session) {
    return sendJson(res, 401, { message: "Not signed in." });
  }
  sendJson(res, 200, { email: session.email });
}
