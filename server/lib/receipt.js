import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// PDF standard fonts use WinAnsi, which has no naira glyph, so receipts print
// "NGN 11,200" instead of the naira symbol.
const money = (naira) => `NGN ${(Number(naira) || 0).toLocaleString("en-NG")}`;

const ORANGE = rgb(1, 0.478, 0.094);
const DARK = rgb(0.15, 0.15, 0.15);
const MUTED = rgb(0.45, 0.45, 0.45);

export async function buildReceiptPdf(order, paymentReference) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const margin = 50;
  let y = 792;

  const text = (value, { x = margin, size = 11, useBold = false, color = DARK } = {}) => {
    page.drawText(String(value), {
      x,
      y,
      size,
      font: useBold ? bold : font,
      color,
    });
  };

  text("FOOD PALACE", { size: 24, useBold: true, color: ORANGE });
  y -= 20;
  text("Nigerian home cooking", { size: 10, color: MUTED });
  y -= 14;
  text("123 Taste Blvd, Lagos, Nigeria | hello@foodpalace.com", { size: 9, color: MUTED });

  y -= 34;
  page.drawLine({
    start: { x: margin, y },
    end: { x: 545, y },
    thickness: 1,
    color: rgb(0.9, 0.9, 0.9),
  });

  y -= 28;
  text("ORDER RECEIPT", { size: 16, useBold: true });
  y -= 22;
  text(`Order reference: ${order.reference}`, { size: 10 });
  y -= 15;
  text(`Date: ${new Date(order.createdAt).toLocaleString("en-NG")}`, { size: 10 });

  y -= 26;
  text("Customer", { size: 12, useBold: true });
  y -= 17;
  text(order.customerName, { size: 10 });
  y -= 14;
  text(order.customerPhone, { size: 10 });
  y -= 14;
  text(order.customerEmail, { size: 10 });
  y -= 14;
  text(`Delivery address: ${order.address}`, { size: 10 });
  if (order.deliveryInstructions) {
    y -= 14;
    text(`Delivery instructions: ${order.deliveryInstructions}`, { size: 10 });
  }
  if (order.preparationNotes) {
    y -= 14;
    text(`Preparation notes: ${order.preparationNotes}`, { size: 10 });
  }

  y -= 30;
  text("Items", { size: 12, useBold: true });
  y -= 6;
  page.drawLine({
    start: { x: margin, y },
    end: { x: 545, y },
    thickness: 0.5,
    color: rgb(0.85, 0.85, 0.85),
  });

  for (const item of order.items) {
    y -= 18;
    text(`${item.name} x ${item.quantity}`, { size: 10 });
    const amount = money(item.lineTotal);
    page.drawText(amount, {
      x: 545 - bold.widthOfTextAtSize(amount, 10),
      y,
      size: 10,
      font: bold,
      color: DARK,
    });
  }

  y -= 12;
  page.drawLine({
    start: { x: margin, y },
    end: { x: 545, y },
    thickness: 0.5,
    color: rgb(0.85, 0.85, 0.85),
  });

  const row = (label, value, useBold = false, color = DARK) => {
    y -= 18;
    text(label, { size: useBold ? 12 : 10, useBold });
    page.drawText(value, {
      x: 545 - (useBold ? bold : font).widthOfTextAtSize(value, useBold ? 12 : 10),
      y,
      size: useBold ? 12 : 10,
      font: useBold ? bold : font,
      color,
    });
  };

  row("Subtotal", money(order.subtotal));
  row("Delivery fee", money(order.deliveryFee));
  row("TOTAL PAID", money(order.total), true, ORANGE);

  y -= 30;
  text("Payment", { size: 12, useBold: true });
  y -= 17;
  text("Status: SUCCESSFUL", { size: 10, useBold: true, color: rgb(0.1, 0.5, 0.2) });
  y -= 14;
  text(`Paystack reference: ${paymentReference || order.reference}`, { size: 10 });

  y -= 40;
  text("Thank you for ordering from Food Palace.", { size: 10, color: MUTED });
  y -= 14;
  text("This receipt was generated automatically after payment verification.", {
    size: 9,
    color: MUTED,
  });

  return pdf.save();
}
