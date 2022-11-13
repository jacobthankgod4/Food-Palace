import { prisma } from "../_lib/db.js";
import { handleError, methodNotAllowed, sendJson } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);

  try {
    const products = await prisma.product.findMany({
      where: { available: true },
      orderBy: { name: "asc" },
      include: { category: true },
    });

    sendJson(
      res,
      200,
      products.map((product) => ({
        slug: product.slug,
        name: product.name,
        description: product.description,
        amount: product.amount,
        image: product.image,
        category: product.category?.slug ?? null,
        available: product.available,
      })),
    );
  } catch (error) {
    handleError(res, error);
  }
}
