// A basic per-visitor limit. It lives in memory, so it resets on restart and each server
// instance counts separately. A quota on the API key is the real protection.
export function limiter(max: number, windowMs: number) {
  const recent = new Map<string, number[]>();
  return (request: Request) => {
    const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const now = Date.now();
    const times = (recent.get(visitor) ?? []).filter((t) => now - t < windowMs);
    times.push(now);
    recent.set(visitor, times);
    return times.length > max;
  };
}
