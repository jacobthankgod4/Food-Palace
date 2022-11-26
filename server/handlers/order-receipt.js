import { prisma } from "../lib/db.js";
import { buildReceiptPdf } from "../lib/receipt.js";
import { handleError, sendJson } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return sendJson(res, 405, { message: "Method not allowed." });

  try {
    const reference = String(req.query?.reference || "").trim();
    if (!reference) {
      return sendJson(res, 400, { message: "A reference is required." });
    }

    const order = await prisma.order.findUnique({
      where: { reference },
      include: { items: true, payments: true },
    });

    if (!order) {
      return sendJson(res, 404, { message: "Receipt not available for this order." });
    }

    const payment = order.payments.find((row) => row.status === "success");
    if (!payment) {
      return sendJson(res, 404, {
        message: "This order has no verified payment, so there is no receipt yet.",
      });
    }
    const pdf = await buildReceiptPdf(
      order,
      payment?.providerReference || payment?.reference,
    );

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="Food-Palace-${order.reference}.pdf"`,
    );
    res.setHeader("Cache-Control", "no-store");
    res.end(Buffer.from(pdf));
  } catch (error) {
    handleError(res, error);
  }
}
