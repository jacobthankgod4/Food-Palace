const PAYSTACK_BASE = "https://api.paystack.co";

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw Object.assign(
      new Error(
        "Paystack is not configured yet. Add PAYSTACK_SECRET_KEY to the environment.",
      ),
      { statusCode: 503 },
    );
  }
  return key;
}

async function paystackRequest(path, options = {}) {
  const response = await fetch(`${PAYSTACK_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.status === false) {
    throw Object.assign(
      new Error(payload.message || "Paystack request failed"),
      { statusCode: 502, paystack: payload },
    );
  }
  return payload.data;
}

export function initializeTransaction({
  email,
  amountKobo,
  reference,
  callbackUrl,
  metadata,
}) {
  return paystackRequest("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email,
      amount: amountKobo,
      reference,
      currency: "NGN",
      callback_url: callbackUrl,
      metadata,
    }),
  });
}

export function verifyTransaction(reference) {
  return paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);
}

export function isValidWebhookSignature(rawBody, signature) {
  if (!signature) return false;
  const crypto = globalThis.crypto;
  if (!crypto?.subtle) return false;
  return crypto.subtle
    .importKey(
      "raw",
      new TextEncoder().encode(secretKey()),
      { name: "HMAC", hash: "SHA-512" },
      false,
      ["sign"],
    )
    .then((key) => crypto.subtle.sign("HMAC", key, rawBody))
    .then((digest) => {
      const expected = Buffer.from(digest).toString("hex");
      const provided = String(signature).toLowerCase();
      if (expected.length !== provided.length) return false;
      let mismatch = 0;
      for (let i = 0; i < expected.length; i += 1) {
        mismatch |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
      }
      return mismatch === 0;
    });
}
