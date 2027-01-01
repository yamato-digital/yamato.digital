export interface DirectionCase {
  name: string;
  context: string;
  challenge: string;
  decision: string;
  /** Solo resultados publicados. Si no hay, se deja vacío y no se pinta. */
  result?: string;
}

export interface OtherProject {
  name: string;
  line: string;
}

export const DIRECTION_CASES: DirectionCase[] = [
  {
    name: "APODEMIA",
    context: "Marca española de joyería y lifestyle.",
    challenge: "Dirigir su marketing mientras se expande a nuevos mercados.",
    decision:
      "Entramos a dirigir su marketing de punta a punta: estrategia, Paid Media, SEO, CRM y desarrollo web.",
    result: "+34% de GMV en 2025, con el objetivo puesto en duplicarlo en 2026.",
  },
  {
    name: "Contasimple by Shine",
    context: "Grupo europeo de software de gestión en la nube.",
    challenge: "Abrir nuevos canales para Contasimple y posicionarlo como SaaS de referencia en Verifactu.",
    decision: "Diagnóstico a fondo, detección de oportunidades de crecimiento y estrategia de nuevos canales.",
    result: "Del top 10 al top 3 en clientes entre los SaaS de Verifactu, facturación y finanzas.",
  },
  {
    name: "1forAll",
    context: "Plataforma de IA todo-en-uno para generar voz, imagen y vídeo (antes Voice-Gen.ai).",
    challenge: "Hacer crecer el ARR y pasar de Voicegen a 1forAll.",
    decision:
      "Dirigimos su estrategia de marketing y comunicación, cambiamos el naming y las funcionalidades de la app, pilotamos la transición de marca y montamos su CRM.",
    result: "De unos pocos euros de MRR a más de 20.000 € al mes.",
  },
  {
    name: "InfiniteWatch",
    context: "Agentes de IA para empresas, con memoria y aprendizaje de cada conversación.",
    challenge: "Que los clientes les encuentren a ellos, y no al revés.",
    decision: "Entramos como su Fractional CMO a mejorar su inbound marketing.",
  },
  {
    name: "Kincode",
    context: "Plataforma SaaS que mide y optimiza la cultura organizacional con IA.",
    challenge: "Vender mejor en B2B.",
    decision:
      "Hicimos de equipo de marketing estratégico: cambiamos su comunicación y su wording, reestructuramos su web bilingüe, definimos propuesta de valor e ICP, construimos su thought leadership y ordenamos la operación con RACI y project tracking.",
  },
  {
    name: "Beedigital",
    context: "Marketing digital para pymes y autónomos (la antigua Páginas Amarillas).",
    challenge: "Lanzar un nuevo programa.",
    decision:
      "Diseñamos y validamos el lanzamiento: propuesta de valor, segmentos early adopter, funnel de validación, KPIs y quick wins, con una campaña piloto para medir CPL.",
    result: "Primera versión de la web de Beesible.",
  },
];

export const OTHER_PROJECTS: OtherProject[] = [
  { name: "IEB", line: "Auditoría completa de su marketing y su comunicación global." },
  { name: "Cedrion", line: "Web corporativa bilingüe y narrativa para su levantamiento de capital: investor deck, one-pager y pitch." },
  { name: "Kirion", line: "Web nueva y bilingüe para su bioseguridad del aire, con simulaciones 3D de su tecnología." },
  { name: "Rem83", line: "Consultoría estratégica y de marca para un producto de hardware técnico." },
  { name: "Bindu Events", line: "Auditoría y rediseño integral de su web: diseño, contenidos, UX e implementación." },
  { name: "Fundación Airamana", line: "Web corporativa y comunicación de Airamana ESCUCHA, su proyecto de salud mental joven." },
  { name: "Clicollege", line: "Campañas digitales en sus dos picos: captación de verano y arranque de curso." },
  { name: "Grupo Alquila", line: "Paid Media, SEO, landings y un dashboard en vivo para dirección." },
  { name: "SomosNLP", line: "Logo corporativo y comunicación de su evento, de principio a fin." },
  { name: "Vivas Psicología", line: "Logo e identidad corporativa desde cero." },
];
