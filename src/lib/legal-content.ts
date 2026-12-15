// Versión Markdown de la política de privacidad, para agentes (/politica-privacidad/index.md
// o Accept: text/markdown). El texto es el mismo que src/routes/politica-privacidad.tsx:
// si cambias uno, cambia el otro. tests/legal-content.test.ts comprueba que los
// apartados y los proveedores coinciden.
import { LEGAL } from "@/lib/legal";

const SITE_URL = "https://yamato.digital";

export const PRIVACY_TITLE = "Política de privacidad | YAMATO";
export const PRIVACY_DESCRIPTION =
  "Qué datos personales trata YAMATO cuando usas yamato.digital o reservas una llamada, para qué, cuánto tiempo los guarda y cómo ejercer tus derechos.";

export const PRIVACY_MARKDOWN = `# Política de privacidad

Última actualización: ${LEGAL.actualizado}

Esta política explica cómo trata YAMATO los datos personales de quienes visitan ${LEGAL.web} o contactan con nosotros, conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD).

## 1. Responsable del tratamiento

- **Responsable:** ${LEGAL.razonSocial}
- **NIF:** ${LEGAL.nif}
- **Domicilio:** ${LEGAL.domicilio}
- **Contacto para temas de privacidad:** [${LEGAL.email}](mailto:${LEGAL.email})

## 2. Qué datos tratamos y para qué

Este sitio web no tiene formularios propios ni área de usuario. Solo tratamos los datos que nos facilitas cuando contactas con nosotros por alguno de estos canales, además de los datos de navegación que recogen las cookies que aceptes.

| Canal | Datos | Finalidad | Base legal |
| --- | --- | --- | --- |
| Email y WhatsApp | Nombre, email o teléfono y el contenido de tu mensaje | Responder a tu consulta | Tu consentimiento al escribirnos y la aplicación de medidas precontractuales |
| Reserva de llamada (Google Calendar) | Nombre, email, empresa y la información que añadas al reservar | Gestionar la reunión y preparar la propuesta | Medidas precontractuales a petición tuya (art. 6.1.b RGPD) |
| Formulario de partners (Tally) | Nombre, email, perfil profesional y los datos que indiques | Valorar tu incorporación a la red de colaboradores | Medidas precontractuales a petición tuya (art. 6.1.b RGPD) |
| Clientes y proveedores | Datos de contacto y de facturación | Prestar el servicio, facturar y cumplir obligaciones fiscales y contables | Ejecución del contrato y obligación legal (art. 6.1.b y 6.1.c RGPD) |
| Navegación por el sitio web | Datos de uso y del dispositivo recogidos mediante cookies analíticas | Medir y mejorar el sitio web | Tu consentimiento (art. 6.1.a RGPD), que puedes retirar cuando quieras |

No tomamos decisiones automatizadas ni elaboramos perfiles con efectos jurídicos sobre ti, y no usamos tus datos para fines distintos de los indicados.

## 3. Cuánto tiempo conservamos tus datos

- **Consultas y reservas que no acaban en contratación:** el tiempo necesario para atenderlas y, como máximo, un año desde el último contacto.
- **Clientes y proveedores:** mientras dure la relación y, después, durante los plazos legales (seis años para la documentación mercantil, según el Código de Comercio, y cuatro años a efectos fiscales).
- **Datos de navegación:** según la duración de cada cookie, indicada en la [política de cookies](${SITE_URL}/politica-cookies).

## 4. Con quién compartimos tus datos

No vendemos ni cedemos tus datos a terceros, salvo obligación legal (por ejemplo, a la Agencia Tributaria). Sí trabajamos con proveedores que tratan datos por cuenta nuestra (encargados del tratamiento), con contratos que garantizan su protección:

- **Vercel Inc.**: alojamiento del sitio web y analítica sin cookies (EE. UU.).
- **Google LLC**: Google Tag Manager, analítica web, correo electrónico y reserva de reuniones con Google Calendar (EE. UU.).
- **Tally BV**: formularios (Bélgica, UE).
- **Usercentrics A/S (Cookiebot)**: gestión del consentimiento de cookies (Dinamarca, UE).
- **WhatsApp Ireland Ltd. (Meta)**: mensajería, si eliges este canal.

Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico Europeo. En esos casos, la transferencia se ampara en el Marco de Privacidad de Datos UE-EE. UU. (Data Privacy Framework), en el que están certificados, o en las cláusulas contractuales tipo aprobadas por la Comisión Europea.

## 5. Tus derechos

Puedes ejercer en cualquier momento estos derechos sobre tus datos:

- **Acceso**: saber qué datos tuyos tratamos.
- **Rectificación**: corregir los datos inexactos.
- **Supresión**: pedir que los borremos.
- **Oposición y limitación**: oponerte al tratamiento o pedir que lo restrinjamos.
- **Portabilidad**: recibir tus datos en un formato estructurado.
- **Retirar tu consentimiento**, sin que afecte a los tratamientos anteriores.

Escríbenos a [${LEGAL.email}](mailto:${LEGAL.email}) indicando qué derecho quieres ejercer. Te responderemos en el plazo máximo de un mes. Si no estás conforme con nuestra respuesta, puedes presentar una reclamación ante la Agencia Española de Protección de Datos ([www.aepd.es](https://www.aepd.es)).

## 6. Seguridad

Aplicamos medidas técnicas y organizativas adecuadas para proteger tus datos frente a pérdidas, accesos no autorizados o usos indebidos, de acuerdo con el riesgo del tratamiento.

## 7. Menores de edad

Nuestros servicios se dirigen a empresas y profesionales. No tratamos conscientemente datos de menores de 14 años.

## 8. Cambios en esta política

Podemos actualizar esta política para adaptarla a cambios legales o en nuestros servicios. La versión vigente es la publicada en esta página, con la fecha de su última actualización.
`;
