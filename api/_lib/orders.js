import { randomBytes } from "node:crypto";
import { prisma } from "./db.js";
import { getDeliveryFee } from "./settings.js";
import { initializeTransaction } from "./paystack.js";
import { publicOrigin } from "./http.js";

const MAX_QUANTITY = 20;

function fail(message, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

export function generateReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = randomBytes(3).toString("hex").toUpperCase();
  return `FP-${stamp}-${random}`;
}

export function validateCustomer(customer = {}) {
  const errors = {};
  const fullName = String(customer.fullName || "").trim();
  const phone = String(customer.phone || "").replace(/[\s-]/g, "");
  const email = String(customer.email || "").trim();
  const address = String(customer.address || "").trim();

  if (fullName.length < 3) errors.fullName = "Enter your full name.";
  if (!/^(\+?234|0)[789][01]\d{8}$/.test(phone)) {
    errors.phone = "Enter a valid Nigerian phone number.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (address.length < 10) errors.address = "Enter a complete delivery address.";

  if (Object.keys(errors).length > 0) {
    const error = fail("Please correct the highlighted customer details.");
    error.details = errors;
    throw error;
  }

  return {
    fullName,
    phone,
    email,
    address,
    deliveryInstructions: String(customer.deliveryInstructions || "").trim(),
    preparationNotes: String(customer.preparationNotes || "").trim(),
  };
}

function normalizeItems(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    throw fail("Your cart is empty.");
  }
  const merged = new Map();
  for (const item of items) {
    const slug = String(item?.slug || "");
    const quantity = Number(item?.quantity);
    if (!slug || !Number.isInteger(quantity) || quantity < 1) {
      throw fail("One of the cart items is invalid.");
    }
    merged.set(slug, Math.min((merged.get(slug) || 0) + quantity, MAX_QUANTITY));
  }
  return [...merged.entries()].map(([slug, quantity]) => ({ slug, quantity }));
}

export async function createOrder({ customer, items, req }) {
  const cleanCustomer = validateCustomer(customer);
  const requested = normalizeItems(items);

  const products = await prisma.product.findMany({
    where: { slug: { in: requested.map((item) => item.slug) }, available: true },
  });

  if (products.length !== requested.length) {
    throw fail("One or more items are no longer available. Please refresh your cart.");
  }

  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const lines = requested.map(({ slug, quantity }) => {
    const product = bySlug.get(slug);
    return {
      productSlug: product.slug,
      name: product.name,
      unitAmount: product.amount,
      quantity,
      lineTotal: product.amount * quantity,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const deliveryFee = await getDeliveryFee();
  const total = subtotal + deliveryFee;
  const reference = generateReference();

  const order = await prisma.order.create({
    data: {
      reference,
      customerName: cleanCustomer.fullName,
      customerPhone: cleanCustomer.phone,
      customerEmail: cleanCustomer.email,
      address: cleanCustomer.address,
      deliveryInstructions: cleanCustomer.deliveryInstructions || null,
      preparationNotes: cleanCustomer.preparationNotes || null,
      subtotal,
      deliveryFee,
      total,
      items: { create: lines },
    },
    include: { items: true },
  });

  const origin = publicOrigin(req);
  let transaction;
  try {
    transaction = await initializeTransaction({
      email: cleanCustomer.email,
      amountKobo: total * 100,
      reference,
      callbackUrl: `${origin}/order-confirmation?reference=${reference}`,
      metadata: {
        orderReference: reference,
        customerName: cleanCustomer.fullName,
        customerPhone: cleanCustomer.phone,
      },
    });
  } catch (error) {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: "FAILED" },
    });
    throw error;
  }

  await prisma.payment.create({
    data: {
      orderId: order.id,
      reference,
      status: "initialized",
      amount: total * 100,
      currency: "NGN",
      providerReference: transaction.reference,
    },
  });

  return {
    reference,
    authorizationUrl: transaction.authorization_url,
    accessCode: transaction.access_code,
    total,
    orderId: order.id,
  };
}

export async function markOrderPaid(reference, transaction) {
  const payment = await prisma.payment.findUnique({
    where: { reference },
    include: { order: { include: { items: true } } },
  });

  if (!payment) {
    throw fail("We could not find a payment for this reference.", 404);
  }

  const expectedKobo = payment.order.total * 100;
  if (Number(transaction.amount) !== expectedKobo) {
    throw fail("The paid amount does not match this order.", 400);
  }
  if (String(transaction.currency || "").toUpperCase() !== "NGN") {
    throw fail("Unexpected payment currency.", 400);
  }
  if (String(transaction.status || "").toLowerCase() !== "success") {
    throw fail("This payment was not successful.", 400);
  }

  const alreadyPaid = payment.status === "success";

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "success",
        channel: transaction.channel ?? null,
        providerReference: transaction.reference ?? payment.providerReference,
        paidAt: transaction.paid_at ? new Date(transaction.paid_at) : new Date(),
        raw: transaction,
      },
    }),
    prisma.order.updateMany({
      where: { id: payment.orderId, status: { in: ["PENDING_PAYMENT", "FAILED"] } },
      data: { status: "PAID" },
    }),
  ]);

  const order = await prisma.order.findUnique({
    where: { id: payment.orderId },
    include: { items: true },
  });

  return { order, alreadyPaid, paymentReference: transaction.reference };
}
