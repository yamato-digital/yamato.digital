import {
  useEffect,
  useRef,
  type CSSProperties,
  type DetailedHTMLProps,
  type HTMLAttributes,
} from "react";
import depthMaps from "@/lib/depth-maps.gen.json";

/*
 * Imagen con parallax de profundidad (img-auto-parallax, MIT): la foto se mueve en capas
 * según el ratón (escritorio) o el scroll (móvil).
 *
 * - Solo se activa si la imagen tiene mapa de profundidad precompilado
 *   (`npm run depth-maps` → src/lib/depth-maps.gen.json). Sin mapa, es un <img> normal:
 *   el visitante nunca descarga el modelo de IA.
 * - En el HTML del servidor va un <img> real dentro de la etiqueta, así que Google y los
 *   rastreadores ven la imagen y se pinta antes de que cargue el JS. Si el navegador no
 *   soporta WebGPU/WebGL o el usuario pide menos movimiento, se queda en ese <img>.
 */

type ImgProps = {
  src: string;
  alt: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  /** Clases del contenedor (tamaño, aspect-ratio, object-fit, transiciones…). */
  className?: string;
  /** Desplazamiento máximo (fracción de la altura, por defecto 0.03). */
  strength?: number;
  /** false → <img> normal aunque haya mapa (p. ej. tarjetas ocultas). */
  parallax?: boolean;
};

type ParallaxElementProps = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  src?: string;
  srcset?: string;
  sizes?: string;
  alt?: string;
  width?: number;
  height?: number;
  loading?: string;
  decoding?: string;
  "src-depth"?: string;
  strength?: number;
};

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "img-auto-parallax": ParallaxElementProps;
    }
  }
}

const MAPS = depthMaps as Record<string, string>;

/** Mapa de la imagen: se busca por `src` y por cada candidata del `srcSet`. */
function findDepthMap(src: string, srcSet?: string) {
  const candidates = [src, ...(srcSet?.split(",").map((c) => c.trim().split(/\s+/)[0]) ?? [])];
  for (const c of candidates) if (MAPS[c]) return MAPS[c];
  return undefined;
}

let defined: Promise<unknown> | undefined;
function defineElement() {
  defined ??= import("img-auto-parallax/define");
  return defined;
}

const fallbackStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "inherit",
  objectPosition: "inherit",
};

export function ParallaxImage({ parallax = true, className, strength, ...img }: ImgProps) {
  const depth = parallax ? findDepthMap(img.src, img.srcSet) : undefined;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Ratón en escritorio; scroll en táctil (sin giroscopio: en iOS pediría permiso al tocar).
    el.setAttribute(
      "trigger",
      window.matchMedia("(hover: hover) and (pointer: fine)").matches ? "hover" : "scroll",
    );
    void defineElement();
  }, [depth]);

  if (!depth) return <img {...img} className={className} />;

  return (
    <img-auto-parallax
      ref={ref}
      src={img.src}
      srcset={img.srcSet}
      sizes={img.sizes}
      alt={img.alt}
      loading={img.loading}
      decoding={img.decoding}
      src-depth={depth}
      // Sin width/height en el contenedor: los convertiría en tamaño fijo y rompería el
      // aspect-ratio de las clases. El <img> interior los conserva (evita saltos de layout).
      strength={strength}
      className={`block ${className ?? ""}`}
    >
      <img {...img} style={fallbackStyle} />
    </img-auto-parallax>
  );
}
