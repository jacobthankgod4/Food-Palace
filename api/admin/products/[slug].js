import { prisma } from "../../_lib/db.js";
import { requireAdmin } from "../../_lib/requireAdmin.js";
import { handleError, methodNotAllowed, readBody, sendJson } from "../../_lib/http.js";

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;

  const slug = String(req.query?.slug || "").trim();
  if (!slug) return sendJson(res, 400, { message: "A product slug is required." });

  try {
    if (req.method === "PATCH") {
      const body = await readBody(req);
      const data = {};

      if (body.name !== undefined) data.name = String(body.name).trim();
      if (body.description !== undefined) {
        data.description = String(body.description).trim();
      }
      if (body.amount !== undefined) {
        const amount = Number(body.amount);
        if (!Number.isInteger(amount) || amount <= 0) {
          return sendJson(res, 400, {
            message: "Price must be a whole number of naira greater than zero.",
          });
        }
        data.amount = amount;
      }
      if (body.image !== undefined) data.image = String(body.image).trim();
      if (body.available !== undefined) data.available = Boolean(body.available);
      if (body.categorySlug !== undefined) {
        data.categorySlug = body.categorySlug ? String(body.categorySlug) : null;
      }

      const product = await prisma.product.update({ where: { slug }, data });
      return sendJson(res, 200, product);
    }

    if (req.method === "DELETE") {
      const orderItems = await prisma.orderItem.count({ where: { productSlug: slug } });
      if (orderItems > 0) {
        const product = await prisma.product.update({
          where: { slug },
          data: { available: false },
        });
        return sendJson(res, 200, {
          product,
          message:
            "This meal appears in past orders, so it was marked unavailable instead of deleted.",
        });
      }
      await prisma.product.delete({ where: { slug } });
      return sendJson(res, 200, { deleted: true });
    }

    methodNotAllowed(res, ["PATCH", "DELETE"]);
  } catch (error) {
    handleError(res, error);
  }
}
