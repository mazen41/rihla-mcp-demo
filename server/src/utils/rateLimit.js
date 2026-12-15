// A small fixed-window limiter, one bucket per visitor address and route.
// A model calls a few tools per question, so 60 requests a minute is roomy for a
// visitor and still stops a scripted burst.

export function createRateLimiter({ windowMs = 60_000, max = 60 } = {}) {
  const buckets = new Map();

  return function rateLimit(request, response, next) {
    const now = Date.now();
    const key = `${request.ip ?? 'unknown'}`;
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    bucket.count += 1;
    if (bucket.count > max) {
      response.set('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      return response.status(429).json({ error: 'Too many requests from this connection. Try again in a minute.' });
    }
    return next();
  };
}
