/**
 * LOCAL VERIFICATION ONLY. Signs a webhook body the way Paystack does and posts
 * it to the local API so the signature path can be tested in both directions.
 *
 *   node --env-file-if-exists=.env.local scripts/test-webhook.mjs
 */
import { createHmac } from "node:crypto";

const secret = process.env.PAYSTACK_SECRET_KEY;
if (!secret) {
  console.error("PAYSTACK_SECRET_KEY is not set.");
  process.exit(1);
}

const target = process.env.API_URL || "http://127.0.0.1:8787/api/payments/webhook";
const body = JSON.stringify({
  event: process.env.WEBHOOK_EVENT || "transfer.success",
  data: { reference: "SIGNATURE-TEST" },
});

const signature = createHmac("sha512", secret).update(body).digest("hex");
const response = await fetch(target, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-paystack-signature": signature,
  },
  body,
});

console.log(`status ${response.status}`);
console.log(await response.text());
