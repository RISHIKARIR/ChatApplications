const buckets = new Map();

const Limit = 5;
const refreshRate = 10;

function tokenBucketAlgorithm(ip) {
  let bucket = buckets.get(ip);
//
  if (!bucket) {
    bucket = {
      tokens: Limit,
      last_time: Date.now(),
    };

    bucket.tokens -= 1;

    buckets.set(ip, bucket);

    return true;
  }

  const elapsedTime = (Date.now() - bucket.last_time) / 1000;

  const new_tokens = elapsedTime / refreshRate;

  bucket.tokens = Math.min(Limit, bucket.tokens + new_tokens);
  bucket.last_time = Date.now();


  if (bucket.tokens < 1) {
    buckets.set(ip, bucket);
    return false;
  }

  bucket.tokens -= 1;
  bucket.last_time = Date.now();

  buckets.set(ip, bucket);

  return true;
}

export function rateLimiter(req, res, next) {
  const ip = req.ip;

  const allowed = tokenBucketAlgorithm(ip);

  if (!allowed) {
    return res.status(429).json({
      message: "Too many requests,Try again later",
      success: false,
    });
  }

  next();
}
