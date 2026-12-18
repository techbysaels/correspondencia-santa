import { NextResponse } from "next/server";
import { guardarCartaEnFirestore } from "@/lib/firestore";
import { verificarRateLimit } from "@/lib/rate-limit";
import {
  guardarCarta,
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
  obtenerCartasRecientes,
  sanitizarTexto,
} from "@/lib/santa";

const MAX_BODY_BYTES = 8192;

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: Request) {
  const rateLimit = verificarRateLimit(request, {
    keyPrefix: "post-carta",
    maxRequests: 10,
    windowMs: 10 * 60 * 1000,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Has enviado muchas cartas en poco tiempo. Espera un momento antes de enviar otra.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "La solicitud es demasiado grande." },
      { status: 413 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El formato de la solicitud no es un JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Debes enviar los datos de tu carta." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  const nombreLimpio = typeof nombre === "string" ? sanitizarTexto(nombre) : "";
  const ciudadLimpia = typeof ciudad === "string" ? sanitizarTexto(ciudad) : "";
  const cartaLimpia = typeof carta === "string" ? sanitizarTexto(carta) : "";

  if (nombreLimpio.length === 0) {
    return NextResponse.json(
      { error: "Por favor escribe tu nombre antes de enviar la carta." },
      { status: 400 }
    );
  }

  if (nombreLimpio.length > MAX_NOMBRE_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu nombre no puede superar los ${MAX_NOMBRE_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (ciudadLimpia.length === 0) {
    return NextResponse.json(
      {
        error:
          "Por favor indica tu ciudad para que el trineo sepa dónde encontrarte.",
      },
      { status: 400 }
    );
  }

  if (ciudadLimpia.length > MAX_CIUDAD_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu ciudad no puede superar los ${MAX_CIUDAD_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  if (cartaLimpia.length === 0) {
    return NextResponse.json(
      { error: "Tu carta para Santa no puede estar vacía." },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta supera el límite de ${MAX_CARTA_LENGTH} caracteres. Por favor resúmela un poco.`,
      },
      { status: 400 }
    );
  }

  const registro = await guardarCarta({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
  });

  // Si Firestore falla, guardarCartaEnFirestore registra el error y devuelve null,
  // permitiendo que la respuesta de Santa se muestre igualmente al usuario.
  const firestoreId = await guardarCartaEnFirestore({
    nombre: registro.nombre,
    ciudad: registro.ciudad,
    carta: registro.carta,
    respuesta: registro.respuesta,
    nivel_espiritu_navideño: registro.nivel_espiritu_navideño,
    nivel_detectivesco: registro.nivel_detectivesco,
  });

  const cartaRespuesta = firestoreId
    ? { ...registro, id: firestoreId }
    : registro;

  return NextResponse.json(
    { respuesta: registro.respuesta, carta: cartaRespuesta },
    { status: 201 }
  );
}
