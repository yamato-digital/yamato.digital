import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import logoBlack from "@/assets/logo-yamato-black.png";
import { CTA_LINKS } from "@/lib/cta";

const menuItems = [
  { label: "Fractional CMO", to: "/fractional-cmo" },
  { label: "Servicios", to: "/servicios" },
  { label: "Quiénes somos", to: "/quienes-somos" },
  { label: "Clientes", to: "/clientes" },
  { label: "Blog", to: "/blog" },
  { label: "Contacto", to: "/contacto" },
] as const;

// Accesos directos visibles en la cabecera de escritorio (lg+): qué hacemos y prueba social.
const headerLinks = [
  { label: "Fractional CMO", to: "/fractional-cmo" },
  { label: "Clientes", to: "/clientes" },
] as const;

const GUTTER = "px-6 sm:px-10 lg:px-16 xl:px-28";
// Fundido del menú, al abrir y al cerrar (ms). Coincide con `duration-[450ms]`.
const FADE_MS = 450;
const FADE = "transition-opacity duration-[450ms] ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none";

// Cada página monta su propio <Nav>, así que al navegar desde el menú el abierto se
// desmonta. Este testigo pide al <Nav> de la página nueva que arranque con el menú
// abierto y lo desvanezca, para que la página anterior no asome entre medias.
let menuHandoff = false;

const HOVER =
  "transition-colors duration-500 ease-[cubic-bezier(0.165,0.84,0.44,1)] hover:text-[#0000FF]";

export function Nav() {
  // "opening" y "closing": el menú está montado y transparente, entrando o saliendo.
  // El testigo se limpia en el efecto, no aquí: StrictMode llama dos veces al
  // inicializador en desarrollo.
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">(() =>
    menuHandoff ? "open" : "closed",
  );
  const isOpen = phase !== "closed";
  const router = useRouter();
  const pathname = useRouterState({
    select: (s) => (s.resolvedLocation ?? s.location).pathname,
  });

  // Llegamos desde el menú de la página anterior: pintamos el menú opaco un frame y
  // luego lo desvanecemos sobre la página nueva, ya renderizada debajo.
  const startedOpen = useRef(phase === "open");
  useEffect(() => {
    menuHandoff = false;
    if (!startedOpen.current) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() =>
        setPhase((current) => (current === "open" ? "closing" : current)),
      );
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // Si la ruta cambia sin desmontar este <Nav>, también cerramos con fundido.
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    menuHandoff = false;
    setPhase((current) => (current === "closed" ? current : "closing"));
  }, [pathname]);

  // Al abrir: se pinta un frame transparente y luego pasa a opaco, para que el fundido
  // de entrada arranque. Mientras, precargamos las secciones del menú: así, al pulsar
  // una, la página nueva está lista al momento y el menú no se queda congelado.
  useEffect(() => {
    if (phase !== "opening") return;
    for (const item of menuItems) router.preloadRoute({ to: item.to }).catch(() => {});
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() =>
        setPhase((current) => (current === "opening" ? "open" : current)),
      );
    });
    return () => cancelAnimationFrame(frame);
  }, [phase, router]);

  useEffect(() => {
    if (phase !== "closing") return;
    const timer = window.setTimeout(() => setPhase("closed"), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPhase("closing");
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  const close = () => setPhase("closing");
  // Enlace a otra página: no cerramos en el clic; el menú tapa la página actual hasta
  // que la nueva está lista y allí se desvanece. Enlace a la página actual: cerramos ya.
  const onNavigate = (to: string) => () => {
    if (to === pathname) close();
    else menuHandoff = true;
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-paper/85 backdrop-blur">
        <div className={`flex items-center gap-3 py-6 min-[30rem]:gap-4 ${GUTTER}`}>
          <Link to="/" className="min-w-0 shrink">
            <img
              src={logoBlack}
              alt="YAMATO"
              width={1907}
              height={296}
              className="h-auto max-h-8 w-auto max-w-full"
            />
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-5 sm:gap-8">
            {headerLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "font-semibold" }}
                className={`hidden lg:inline text-base leading-none text-ink ${HOVER}`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/contacto"
              activeProps={{ className: "font-semibold" }}
              className="hidden min-[30rem]:inline-flex items-center rounded-full border border-ink px-5 py-2 text-sm leading-none text-ink sm:px-6 sm:py-2.5 sm:text-base"
            >
              Contacto
            </Link>
            <button
              type="button"
              aria-label="Abrir menú"
              aria-expanded={isOpen}
              aria-controls="menu-principal"
              onClick={() => setPhase("opening")}
              className="grid h-11 w-[45px] place-items-center text-ink"
            >
              <svg width="45" height="7" viewBox="0 0 45 7" aria-hidden="true">
                <path d="M0 0h45v1H0zM0 6h45v1H0z" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/*
        El menú se renderiza siempre y se oculta con `hidden` mientras está cerrado.
        Así sus enlaces (/blog, /clientes…) están en el HTML para Google, Bing y los
        rastreadores de IA, que no abren la hamburguesa. `hidden` lo saca de la vista,
        del orden de tabulación y del árbol de accesibilidad igual que no renderizarlo.
      */}
      <div
        id="menu-principal"
        hidden={!isOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Menú principal"
        className={`fixed inset-0 z-50 grid ${FADE} ${phase === "open" ? "opacity-100" : "opacity-0"} ${phase === "closing" ? "pointer-events-none" : ""} grid-cols-1 grid-rows-[auto_minmax(0,1fr)] overflow-y-auto bg-paper text-ink md:grid-cols-2 md:grid-rows-1 ${GUTTER}`}
      >
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={close}
          className={`absolute top-6 right-6 grid h-11 w-[45px] place-items-center sm:right-10 lg:right-16 xl:right-28 ${HOVER}`}
        >
          <svg width="26" height="26" viewBox="0 0 32.527 32.527" aria-hidden="true">
            <path d="M0 31.819L31.82-.001l.707.707-31.82 31.82z" fill="currentColor" />
            <path d="M.708 0l31.82 31.82-.707.707L0 .707z" fill="currentColor" />
          </svg>
        </button>

        <div className="py-6 md:border-r md:border-ink md:pr-[34px]">
          <Link
            to="/"
            onClick={onNavigate("/")}
            aria-label="YAMATO, inicio"
            className="flex h-11 w-max max-w-full items-center md:h-auto md:w-2/3 md:items-start md:pt-1.5"
          >
            <img
              src={logoBlack}
              alt="YAMATO"
              width={1907}
              height={296}
              className="block h-auto max-h-8 w-auto max-w-full md:max-h-none md:w-full"
            />
          </Link>
        </div>

        <div className="flex min-h-0 flex-col py-6 md:pl-[34px]">
          <nav
            aria-label="Principal"
            className="flex flex-1 flex-col items-start justify-center text-[44px] font-normal leading-none tracking-[-0.02em] md:py-10 md:text-[clamp(44px,4.17vw,90px)]"
          >
            {menuItems.map((item) => (
              <Link key={item.to} to={item.to} onClick={onNavigate(item.to)} className="link-underline-reveal">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="w-full md:w-2/5 md:min-w-[280px]">
            <p className="mb-[15px] text-xs uppercase tracking-[0.01em]">Llamar es gratis (aún)</p>
            <a
              href={CTA_LINKS.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between gap-4 border-b border-ink pb-2 text-base ${HOVER}`}
            >
              <span>Reservar llamada</span>
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
                <path d="M0 6h16.5M11.5 1l5 5-5 5" stroke="currentColor" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
