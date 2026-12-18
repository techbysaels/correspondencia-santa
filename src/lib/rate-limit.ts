interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __santaRateLimitStore?: Map<string, RateLimitEntry>;
};

function getRateLimitStore(): Map<string, RateLimitEntry> {
  if (!globalForRateLimit.__santaRateLimitStore) {
    globalForRateLimit.__santaRateLimitStore = new Map();
  }
  return globalForRateLimit.__santaRateLimitStore;
}

function obtenerIpCliente(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const primeraIp = forwarded.split(",")[0]?.trim();
    if (primeraIp) return primeraIp;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export function verificarRateLimit(
  request: Request,
  opciones: {
    keyPrefix: string;
    maxRequests: number;
    windowMs: number;
  }
): { allowed: boolean; retryAfterSeconds: number } {
  const store = getRateLimitStore();
  const ahora = Date.now();

  // Limpieza simple si crece demasiado
  if (store.size > 2000) {
    for (const [k, v] of store.entries()) {
      if (v.resetAt <= ahora) {
        store.delete(k);
      }
    }
  }

  const ip = obtenerIpCliente(request);
  const key = `${opciones.keyPrefix}:${ip}`;
  const actual = store.get(key);

  if (!actual || actual.resetAt <= ahora) {
    store.set(key, {
      count: 1,
      resetAt: ahora + opciones.windowMs,
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (actual.count >= opciones.maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((actual.resetAt - ahora) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  actual.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
