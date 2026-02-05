import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Buat koneksi ke Redis
const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Aturan: 5 Request per 1 Menit (Sliding Window)
// Ini cukup ketat buat fitur AI yang berat
export const ratelimit = new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(5, "1 m"),
    analytics: true,
    prefix: "@upstash/ratelimit",
});