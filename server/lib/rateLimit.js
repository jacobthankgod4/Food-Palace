const buckets = new Map();

/**
 * Simple in-memory limiter. Serverless instances are short lived, so this only
 * blunts bursts against a single instance; it is not a global quota.
 */
export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const record = buckets.get(key);

  if (!record || now > record.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }

  record.count += 1;
  if (record.count > limit) {
    return {
      allowed: false,
      retryAfter: Math.ceil((record.reset - now) / 1000),
    };
  }
  return { allowed: true, retryAfter: 0 };
}

export function clientIp(req) {
  return (
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "unknown"
  );
}
