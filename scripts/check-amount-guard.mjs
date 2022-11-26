/** LOCAL VERIFICATION ONLY: proves the amount/currency guards reject bad data. */
import { markOrderPaid } from "../server/lib/orders.js";
import { prisma } from "../server/lib/db.js";

const reference = process.argv[2];
const payment = await prisma.payment.findUnique({ where: { reference } });

const cases = [
  { label: "wrong amount", data: { status: "success", amount: payment.amount - 100, currency: "NGN", reference } },
  { label: "wrong currency", data: { status: "success", amount: payment.amount, currency: "USD", reference } },
  { label: "not successful", data: { status: "abandoned", amount: payment.amount, currency: "NGN", reference } },
];

for (const testCase of cases) {
  try {
    await markOrderPaid(reference, testCase.data);
    console.log(`${testCase.label}: NOT BLOCKED (unexpected)`);
  } catch (error) {
    console.log(`${testCase.label}: blocked -> "${error.message}"`);
  }
}

await prisma.$disconnect();
