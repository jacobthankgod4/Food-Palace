import { prisma } from "../lib/db.js";
import { handleError, methodNotAllowed, sendJson } from "../lib/http.js";
import { getUserSession } from "../lib/session.js";
import { publicUser } from "./auth-register.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const session = getUserSession(req);
    if (!session?.sub) {
      return sendJson(res, 401, { message: "Not signed in." });
    }

    const user = await prisma.user.findUnique({ where: { id: session.sub } });
    if (!user) {
      return sendJson(res, 401, { message: "Not signed in." });
    }

    sendJson(res, 200, { user: publicUser(user) });
  } catch (error) {
    handleError(res, error);
  }
}
