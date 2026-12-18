import { NextResponse } from "next/server";
import { obtenerCartasDeFirestore } from "@/lib/firestore";
import { verificarRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rateLimit = verificarRateLimit(request, {
    keyPrefix: "get-cartas",
    maxRequests: 60,
    windowMs: 60 * 1000,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Demasiadas consultas seguidas. Inténtalo en unos segundos." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }
  try {
    const cartas = await obtenerCartasDeFirestore(20);
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al consultar cartas recientes en Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron obtener las cartas recientes." },
      { status: 500 }
    );
  }
}
