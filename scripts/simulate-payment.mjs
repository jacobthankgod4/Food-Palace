/**
 * LOCAL VERIFICATION ONLY.
 *
 * Marks an order paid using a synthetic Paystack-shaped transaction so the
 * receipt, WhatsApp notification and idempotency code paths can be exercised
 * without moving real money. It never contacts Paystack.
 *
 *   node --env-file-if-exists=.env.local scripts/simulate-payment.mjs FP-XXXX
 */
import { prisma } from "../server/lib/db.js";
import { markOrderPaid } from "../server/lib/orders.js";
import { notifyRestaurantOfPaidOrder } from "../server/lib/notify.js";

const reference = process.argv[2];
if (!reference) {
  console.error("Usage: node scripts/simulate-payment.mjs <order-reference>");
  process.exit(1);
}

if (process.env.ALLOW_SIMULATED_PAYMENT !== "true") {
  console.error(
    "Refusing to run: set ALLOW_SIMULATED_PAYMENT=true to simulate a payment on this database.",
  );
  process.exit(1);
}

const payment = await prisma.payment.findUnique({ where: { reference } });
if (!payment) {
  console.error("No payment row for that reference.");
  process.exit(1);
}

const transaction = {
  status: "success",
  amount: payment.amount,
  currency: "NGN",
  reference,
  channel: "simulated",
  paid_at: new Date().toISOString(),
};

const first = await markOrderPaid(reference, transaction);
const notification = await notifyRestaurantOfPaidOrder(
  first.order,
  first.paymentReference,
);

const second = await markOrderPaid(reference, transaction);
const duplicateNotification = await notifyRestaurantOfPaidOrder(
  second.order,
  second.paymentReference,
);

console.log(
  JSON.stringify(
    {
      order: first.order.reference,
      status: first.order.status,
      total: first.order.total,
      firstRun: { alreadyPaid: first.alreadyPaid, notification },
      secondRun: { alreadyPaid: second.alreadyPaid, notification: duplicateNotification },
    },
    null,
    2,
  ),
);

await prisma.$disconnect();
