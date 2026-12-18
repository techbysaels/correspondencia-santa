import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const PROJECT_ID = "pruebas-gemini-517818";
const COLLECTION_NAME = "cartas";

export interface CartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  nivel_espiritu_navideño: number;
  nivel_detectivesco: number;
}

export interface CartaResumen {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
  nivel_espiritu_navideño?: number;
  nivel_detectivesco?: number;
}

// Reutiliza la instancia en desarrollo (HMR) y usa ADC automáticamente
const globalForFirestore = globalThis as typeof globalThis & {
  __santaFirestore?: Firestore;
};

function getFirestoreClient(): Firestore {
  if (!globalForFirestore.__santaFirestore) {
    globalForFirestore.__santaFirestore = new Firestore({
      projectId: PROJECT_ID,
    });
  }
  return globalForFirestore.__santaFirestore;
}

function normalizarFecha(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string") {
    return valor;
  }
  return new Date().toISOString();
}

/**
 * Guarda una carta y su respuesta en la colección `cartas` de Firestore.
 * Si falla, registra el error en los logs y devuelve null sin bloquear la respuesta.
 */
export async function guardarCartaEnFirestore(
  datos: CartaFirestoreInput
): Promise<string | null> {
  try {
    const db = getFirestoreClient();
    const docRef = await db.collection(COLLECTION_NAME).add({
      nombre: datos.nombre,
      ciudad: datos.ciudad,
      carta: datos.carta,
      respuesta: datos.respuesta,
      nivel_espiritu_navideño: datos.nivel_espiritu_navideño,
      nivel_detectivesco: datos.nivel_detectivesco,
      createdAt: FieldValue.serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error al guardar la carta en Firestore:", error);
    return null;
  }
}

/**
 * Obtiene las cartas más recientes ordenadas por createdAt descendente,
 * proyectando únicamente id, nombre, ciudad, respuesta y createdAt.
 */
export async function obtenerCartasDeFirestore(
  limite = 20
): Promise<CartaResumen[]> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(COLLECTION_NAME)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "Anónimo",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: normalizarFecha(data.createdAt),
      ...(typeof data.nivel_espiritu_navideño === "number"
        ? { nivel_espiritu_navideño: data.nivel_espiritu_navideño }
        : {}),
      ...(typeof data.nivel_detectivesco === "number"
        ? { nivel_detectivesco: data.nivel_detectivesco }
        : {}),
    };
  });
}
