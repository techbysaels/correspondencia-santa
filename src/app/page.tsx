"use client";

import { FormEvent, useEffect, useState } from "react";
import { Mail, Send, Sparkles, Stamp, Clock, Search } from "lucide-react";

interface CartaItem {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
  carta?: string;
  nivel_espiritu_navideño?: number;
  nivel_detectivesco?: number;
}

const MAX_CARTA_LENGTH = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Quiero un kit de detectives",
    texto:
      "Querido Santa Detective, este año me encantaría recibir un kit de detectives con lupa, libreta de pistas y tinta invisible para resolver misterios navideños en casa.",
  },
  {
    etiqueta: "Quiero viajar a otro país",
    texto:
      "Hola Santa, mi mayor deseo para el próximo año es poder viajar a otro país, conocer nuevas ciudades, probar comida distinta y traer muchas historias de vuelta.",
  },
  {
    etiqueta: "Agradecer por el año",
    texto:
      "Querido Santa, quiero agradecerte por los buenos momentos de este año en familia y desearte un viaje tranquilo en trineo por toda la ciudad.",
  },
  {
    etiqueta: "Saludo a Rodolfo y los elfos",
    texto:
      "Hola Santa, espero que tú, Rodolfo y los elfos investigadores estén listos para la ronda de Nochebuena. Aquí dejamos galletas junto a la ventana.",
  },
];

const COPOS_NIEVE = [
  { left: "4%", size: "6px", duration: "14s", delay: "-2s", mobile: true },
  { left: "11%", size: "4px", duration: "19s", delay: "-9s", mobile: false },
  { left: "18%", size: "7px", duration: "16s", delay: "-5s", mobile: true },
  { left: "26%", size: "5px", duration: "21s", delay: "-13s", mobile: false },
  { left: "34%", size: "6px", duration: "15s", delay: "-7s", mobile: true },
  { left: "43%", size: "4px", duration: "20s", delay: "-3s", mobile: false },
  { left: "51%", size: "7px", duration: "17s", delay: "-11s", mobile: true },
  { left: "60%", size: "5px", duration: "22s", delay: "-6s", mobile: false },
  { left: "69%", size: "6px", duration: "15s", delay: "-14s", mobile: true },
  { left: "78%", size: "4px", duration: "19s", delay: "-4s", mobile: false },
  { left: "86%", size: "7px", duration: "16s", delay: "-8s", mobile: true },
  { left: "94%", size: "5px", duration: "18s", delay: "-10s", mobile: false },
];

type TabActiva = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [postalActual, setPostalActual] = useState<CartaItem | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaItem[]>([]);

  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    async function cargarRecientes() {
      try {
        const res = await fetch("/api/cartas");
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaItem[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso en carga inicial; se reintentará al enviar
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    cargarRecientes();
    return () => {
      activo = false;
    };
  }, []);

  function aplicarSugerencia(texto: string) {
    setCarta(texto.slice(0, MAX_CARTA_LENGTH));
    setError(null);
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!nombre.trim()) {
      setError("Por favor escribe tu nombre antes de enviar la carta.");
      return;
    }
    if (!ciudad.trim()) {
      setError("Por favor indica tu ciudad.");
      return;
    }
    if (!carta.trim()) {
      setError("Escribe tu carta para Santa antes de enviarla.");
      return;
    }
    if (carta.trim().length > MAX_CARTA_LENGTH) {
      setError(`Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, ciudad, carta }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: {
          id?: string;
          nombre?: string;
          ciudad?: string;
          carta?: string;
          respuesta?: string;
          fecha?: string;
          createdAt?: string;
          nivel_espiritu_navideño?: number;
          nivel_detectivesco?: number;
        };
        error?: string;
      };

      const respuestaTexto = data.respuesta ?? data.carta?.respuesta;

      if (!res.ok || !respuestaTexto) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Inténtalo de nuevo."
        );
        return;
      }

      const registro: CartaItem = {
        id: data.carta?.id ?? crypto.randomUUID(),
        nombre: data.carta?.nombre ?? nombre.trim(),
        ciudad: data.carta?.ciudad ?? ciudad.trim(),
        carta: data.carta?.carta ?? carta.trim(),
        respuesta: respuestaTexto,
        createdAt:
          data.carta?.createdAt ??
          data.carta?.fecha ??
          new Date().toISOString(),
        nivel_espiritu_navideño: data.carta?.nivel_espiritu_navideño,
        nivel_detectivesco: data.carta?.nivel_detectivesco,
      };

      setPostalActual(registro);
      setCartasRecientes((prev) => [registro, ...prev].slice(0, 20));
      setCarta("");
    } catch {
      setError(
        "Hubo un problema de conexión con el Polo Norte. Inténtalo nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  function abrirCartaReciente(item: CartaItem) {
    setPostalActual(item);
    setTabActiva("postal");
  }

  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;
  const totalCartas = cartasRecientes.length;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0B0F17] text-[#F8FAFC]">
      {/* Nieve sutil en el fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {COPOS_NIEVE.map((copo, idx) => (
          <span
            key={idx}
            className={`snowflake ${copo.mobile ? "" : "hidden sm:block"}`}
            style={
              {
                left: copo.left,
                width: copo.size,
                height: copo.size,
                "--snow-duration": copo.duration,
                "--snow-delay": copo.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Encabezado postal nocturno con contador e ilustración */}
        <header className="mb-8 rounded-2xl border border-[#2A3447] bg-[#121826]/95 p-5 shadow-lg sm:p-7 lg:mb-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#2A3447] bg-[#1A2233] px-3.5 py-1 text-xs font-semibold tracking-wide text-[#EAB308] uppercase">
                <Search className="h-3.5 w-3.5 text-[#EAB308]" aria-hidden="true" />
                Oficina Confidencial del Polo Norte
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
                  La Correspondencia de Santa
                </h1>
                <span
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#EAB308]/40 bg-[#EAB308]/15 px-3 py-1 text-xs font-semibold text-[#FDE047] sm:text-sm"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {totalCartas}{" "}
                  {totalCartas === 1 ? "carta recibida" : "cartas recibidas"}
                </span>
              </div>

              <p className="mt-2.5 max-w-2xl text-base text-[#CBD5E1]">
                Envía tu caso navideño desde cualquier ciudad. Santa Detective y
                su equipo de elfos revisarán cada pista y te enviarán una postal
                sellada de vuelta.
              </p>
            </div>

            {/* Ilustración integrada sin marco ni subtítulo */}
            <div className="shrink-0 self-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/santa-detective.png"
                alt="Santa Detective examinando el mapa de Nochebuena y pistas bajo la luz de un farol"
                className="h-48 w-48 object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)] sm:h-56 sm:w-56 lg:h-64 lg:w-64"
              />
            </div>
          </div>
        </header>

        {/* Diseño principal en dos paneles */}
        <main className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="rounded-2xl border border-[#2A3447] bg-[#121826] p-5 shadow-lg sm:p-7 lg:col-span-5"
          >
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2A3447] bg-[#1A2233] text-[#EAB308]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-serif text-xl font-semibold text-[#F8FAFC]"
                >
                  Redacta tu carta
                </h2>
                <p className="text-sm text-[#CBD5E1]">
                  Completa los tres datos para abrir tu expediente navideño.
                </p>
              </div>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-[#F8FAFC]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  maxLength={60}
                  required
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Bruce"
                  className="w-full rounded-xl border border-[#2A3447] bg-[#1A2233] px-3.5 py-3 text-base text-[#F8FAFC] placeholder:text-[#CBD5E1]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121826]"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-[#F8FAFC]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  maxLength={60}
                  required
                  value={ciudad}
                  onChange={(e) => {
                    setCiudad(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Gotham"
                  className="w-full rounded-xl border border-[#2A3447] bg-[#1A2233] px-3.5 py-3 text-base text-[#F8FAFC] placeholder:text-[#CBD5E1]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121826]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#F8FAFC]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-medium ${caracteresRestantes < 40
                      ? "text-[#FCA5A5]"
                      : "text-[#CBD5E1]"
                      }`}
                  >
                    {carta.length} / {MAX_CARTA_LENGTH}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  maxLength={MAX_CARTA_LENGTH}
                  required
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Cuéntale a Santa Detective cómo fue tu año y qué pistas o deseos quieres dejar..."
                  className="w-full resize-y rounded-xl border border-[#2A3447] bg-[#1A2233] px-3.5 py-3 text-base leading-relaxed text-[#F8FAFC] placeholder:text-[#CBD5E1]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121826]"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#CBD5E1] uppercase">
                  <Sparkles
                    className="h-3.5 w-3.5 text-[#EAB308]"
                    aria-hidden="true"
                  />
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((item) => (
                    <button
                      key={item.etiqueta}
                      type="button"
                      onClick={() => aplicarSugerencia(item.texto)}
                      className="rounded-full border border-[#2A3447] bg-[#1A2233] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#EAB308]/60 hover:bg-[#232D42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121826]"
                    >
                      {item.etiqueta}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#991B1B] bg-[#3F1518] px-4 py-3 text-sm font-medium text-[#FCA5A5]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-5 py-3 text-base font-semibold text-[#F8FAFC] shadow-sm transition-colors hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121826]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {enviando
                  ? "Enviando al Polo Norte..."
                  : "Enviar carta al Polo Norte"}
              </button>

              <p className="text-xs leading-relaxed text-[#CBD5E1]/85">
                Las respuestas de Santa son generadas con inteligencia
                artificial. Por tu privacidad, evita incluir datos personales
                sensibles (apellidos completos, dirección o teléfono), ya que
                las cartas recientes pueden verse en el buzón.
              </p>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="rounded-2xl border border-[#2A3447] bg-[#121826] p-5 shadow-lg sm:p-7 lg:col-span-7"
          >
            {/* Pestañas */}
            <div
              role="tablist"
              aria-label="Vistas del buzón"
              className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-[#2A3447] bg-[#1A2233] p-1.5"
            >
              <button
                type="button"
                role="tab"
                id="tab-postal"
                aria-selected={tabActiva === "postal"}
                aria-controls="panel-postal"
                onClick={() => setTabActiva("postal")}
                className={`min-h-[42px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] ${tabActiva === "postal"
                  ? "bg-[#B91C1C] text-[#F8FAFC] shadow-xs"
                  : "text-[#CBD5E1] hover:text-[#F8FAFC]"
                  }`}
              >
                Postal de Santa
              </button>
              <button
                type="button"
                role="tab"
                id="tab-recientes"
                aria-selected={tabActiva === "recientes"}
                aria-controls="panel-recientes"
                onClick={() => setTabActiva("recientes")}
                className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] ${tabActiva === "recientes"
                  ? "bg-[#166534] text-[#F8FAFC] shadow-xs"
                  : "text-[#CBD5E1] hover:text-[#F8FAFC]"
                  }`}
              >
                <span>Cartas recientes</span>
                {cartasRecientes.length > 0 && (
                  <span className="rounded-full bg-[#0B0F17]/60 px-2 py-0.5 text-xs font-bold text-[#FDE047]">
                    {cartasRecientes.length}
                  </span>
                )}
              </button>
            </div>

            {/* Contenido de pestaña: Postal de Santa */}
            {tabActiva === "postal" && (
              <div
                role="tabpanel"
                id="panel-postal"
                aria-labelledby="tab-postal"
                aria-live="polite"
              >
                {enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#2A3447] bg-[#0B0F17]/60 px-6 py-12 text-center">
                    <div className="mb-4 flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-[#EAB308]/15 text-[#EAB308]">
                      <Send className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <p className="font-serif text-xl font-semibold text-[#F8FAFC]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#CBD5E1]">
                      Santa Detective está revisando las coordenadas de tu
                      ciudad para sellar la postal.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="stamp-frame rounded-lg shadow-lg">
                    <div className="overflow-hidden rounded-sm border border-[#EAB308]/30 bg-[#161E2E] text-[#F6EFE2]">
                      {/* Borde superior tipo correo aéreo navideño */}
                      <div className="airmail-border h-2 w-full" aria-hidden="true" />

                      <div className="p-5 sm:p-7">
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[#2A3447] pb-4">
                          <div>
                            <p className="text-xs font-bold tracking-wider text-[#86EFAC] uppercase">
                              Para: {postalActual.nombre}
                            </p>
                            <p className="text-sm font-medium text-[#CBD5E1]">
                              Destino: {postalActual.ciudad}
                            </p>
                          </div>

                          {/* Matasellos del Polo Norte */}
                          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#EAB308]/80 bg-[#121826] p-1 text-center text-[#FDE047] rotate-[-6deg]">
                            <span className="text-[9px] font-bold leading-tight tracking-tight uppercase">
                              Polo Norte
                            </span>
                            <span className="my-0.5 h-px w-8 bg-[#B91C1C]" />
                            <span className="text-[8px] font-semibold leading-tight uppercase">
                              Correo Oficial
                            </span>
                          </div>
                        </div>

                        <div className="whitespace-pre-line font-handwriting text-[22px] leading-[1.45] font-medium text-[#F6EFE2] sm:text-2xl">
                          {postalActual.respuesta}
                        </div>

                        {postalActual.carta && (
                          <div className="mt-6 border-t border-[#2A3447] pt-4 text-xs text-[#CBD5E1]">
                            <span className="font-semibold text-[#EAB308]">
                              Tu mensaje enviado:
                            </span>{" "}
                            “{postalActual.carta}”
                          </div>
                        )}
                      </div>

                      <div className="airmail-border h-2 w-full" aria-hidden="true" />
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#2A3447] bg-[#0B0F17]/60 px-6 py-12 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#2A3447] bg-[#1A2233] text-[#EAB308]">
                      <Stamp className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#F8FAFC]">
                      El buzón nocturno espera tu carta
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#CBD5E1]">
                      Completa el formulario de la izquierda y pulsa{" "}
                      <strong className="text-[#F8FAFC]">
                        “Enviar carta al Polo Norte”
                      </strong>{" "}
                      para recibir aquí la postal sellada de Santa Detective.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña: Cartas recientes */}
            {tabActiva === "recientes" && (
              <div
                role="tabpanel"
                id="panel-recientes"
                aria-labelledby="tab-recientes"
              >
                {cargandoRecientes ? (
                  <p className="py-10 text-center text-sm text-[#CBD5E1]">
                    Revisando los archivos del buzón...
                  </p>
                ) : cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#2A3447] bg-[#0B0F17]/60 px-6 py-12 text-center">
                    <Clock
                      className="mb-3 h-8 w-8 text-[#EAB308]"
                      aria-hidden="true"
                    />
                    <p className="font-serif text-lg font-semibold text-[#F8FAFC]">
                      Aún no hay expedientes en el buzón
                    </p>
                    <p className="mt-1 max-w-sm text-sm text-[#CBD5E1]">
                      Cuando envíes la primera carta, quedará archivada aquí
                      para que puedas volver a leer su postal.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {cartasRecientes.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => abrirCartaReciente(item)}
                          className="w-full rounded-xl border border-[#2A3447] bg-[#1A2233] p-4 text-left transition-colors hover:border-[#EAB308]/50 hover:bg-[#232D42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121826]"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-serif text-base font-semibold text-[#F8FAFC]">
                              {item.nombre}{" "}
                              <span className="font-sans text-sm font-normal text-[#CBD5E1]">
                                · {item.ciudad}
                              </span>
                            </p>
                            <span className="text-xs text-[#CBD5E1]">
                              {formatearFecha(item.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-sm text-[#CBD5E1]">
                            {item.carta ?? item.respuesta}
                          </p>
                          {(typeof item.nivel_espiritu_navideño === "number" ||
                            typeof item.nivel_detectivesco === "number") && (
                              <div className="mt-2.5 flex flex-wrap gap-2">
                                {typeof item.nivel_espiritu_navideño ===
                                  "number" && (
                                    <span className="inline-flex items-center rounded-full border border-[#166534] bg-[#166534]/25 px-2.5 py-0.5 text-xs font-medium text-[#86EFAC]">
                                      Espíritu navideño:{" "}
                                      {item.nivel_espiritu_navideño}%
                                    </span>
                                  )}
                                {typeof item.nivel_detectivesco === "number" && (
                                  <span className="inline-flex items-center rounded-full border border-[#EAB308]/40 bg-[#EAB308]/15 px-2.5 py-0.5 text-xs font-medium text-[#FDE047]">
                                    Nivel detectivesco: {item.nivel_detectivesco}%
                                  </span>
                                )}
                              </div>
                            )}
                          <span className="mt-2 inline-block text-xs font-semibold text-[#EAB308]">
                            Abrir postal de Santa →
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
