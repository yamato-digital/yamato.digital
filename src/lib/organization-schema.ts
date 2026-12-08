// JSON-LD del sitio (Organization + WebSite). Va en el <head> de todas las páginas
// desde __root.tsx. La dirección sale de LEGAL_ADDRESS, la misma que el aviso legal.
import { CTA_LINKS } from "@/lib/cta";
import { LEGAL, LEGAL_ADDRESS } from "@/lib/legal";

const SITE_URL = "https://yamato.digital";

/**
 * Lo que hace YAMATO, en los términos que aparecen tal cual en la home. Los
 * agentes leen knowsAbout para saber con qué asociar la marca: el primero es el
 * producto principal.
 */
export const ORGANIZATION_KNOWS_ABOUT = [
  "Fractional CMO",
  "Go-to-Market",
  "Growth marketing",
  "IA aplicada",
] as const;

const ALTERNATE_NAMES = ["YAMATO Digital", "Yamato Consultora de Marketing"];

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "YAMATO",
        legalName: LEGAL.razonSocial,
        alternateName: ALTERNATE_NAMES,
        url: SITE_URL,
        logo: `${SITE_URL}/icon-512.png`,
        description:
          "Fractional CMO independiente en Madrid. Dirección de marketing a tiempo parcial para startups y corporaciones.",
        knowsAbout: [...ORGANIZATION_KNOWS_ABOUT],
        email: LEGAL.email,
        taxID: LEGAL.nif,
        address: { "@type": "PostalAddress", ...LEGAL_ADDRESS },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: LEGAL.email,
          url: `${SITE_URL}/contacto`,
          availableLanguage: ["es"],
        },
        sameAs: [CTA_LINKS.linkedinUrl, CTA_LINKS.instagramUrl],
      },
      {
        "@type": "WebSite",
        name: "YAMATO",
        alternateName: ALTERNATE_NAMES,
        url: SITE_URL,
        inLanguage: "es",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };
}
