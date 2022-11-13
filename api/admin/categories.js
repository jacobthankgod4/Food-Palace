import { prisma } from "../_lib/db.js";
import { requireAdmin } from "../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../_lib/http.js";

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const categories = await prisma.category.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { products: true } } },
      });
      return sendJson(res, 200, categories);
    }

    if (req.method === "POST") {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const slug = String(body.slug || name)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!name || !slug) {
        return sendJson(res, 400, { message: "A category name is required." });
      }

      const category = await prisma.category.create({ data: { slug, name } });
      return sendJson(res, 201, category);
    }

    methodNotAllowed(res, ["GET", "POST"]);
  } catch (error) {
    handleError(res, error);
  }
}
