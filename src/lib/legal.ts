/** Datos del titular. Fuente: Notion › ¿Qué es Yamato? › Sociedad. */
export const LEGAL_ADDRESS = {
  streetAddress: "Calle Galileo, 7, planta 1, puerta 14",
  postalCode: "28015",
  addressLocality: "Madrid",
  addressCountry: "ES",
} as const;

export const LEGAL = {
  razonSocial: "YAMATO DIGITAL, S.L. (Sociedad Unipersonal)",
  nif: "B70790803",
  domicilio: `${LEGAL_ADDRESS.streetAddress}, ${LEGAL_ADDRESS.postalCode} ${LEGAL_ADDRESS.addressLocality} (España)`,
  registro: "Registro Mercantil de Madrid, tomo 46.363, folio 70, hoja M-814331, inscripción 1.ª",
  email: "hola@yamato.digital",
  web: "yamato.digital",
  actualizado: "17 de noviembre de 2026",
} as const;
