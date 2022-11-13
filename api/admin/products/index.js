import { prisma } from "../../_lib/db.js";
import { requireAdmin } from "../../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../../_lib/http.js";

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === "GET") {
      const products = await prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        include: { category: true },
      });
      return sendJson(res, 200, products);
    }

    if (req.method === "POST") {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const description = String(body.description || "").trim();
      const amount = Number(body.amount);
      const image = String(body.image || "").trim();
      const categorySlug = body.categorySlug ? String(body.categorySlug) : null;
      const slug = slugify(body.slug || name);

      if (!name || !slug) {
        return sendJson(res, 400, { message: "A product name is required." });
      }
      if (!Number.isInteger(amount) || amount <= 0) {
        return sendJson(res, 400, {
          message: "Price must be a whole number of naira greater than zero.",
        });
      }

      const product = await prisma.product.create({
        data: {
          slug,
          name,
          description,
          amount,
          image,
          categorySlug,
          available: body.available !== false,
        },
      });
      return sendJson(res, 201, product);
    }

    methodNotAllowed(res, ["GET", "POST"]);
  } catch (error) {
    handleError(res, error);
  }
}
