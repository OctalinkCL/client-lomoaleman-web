import branchesData from "../data/branches.json";

// Los nombres vienen con mayúsculas mezcladas ("ARAUCO", "LOMAS DE SAN ANDRES")
const titleCase = (name: string) =>
  name
    .toLocaleLowerCase("es")
    .replace(/(^|\s)(\p{L})/gu, (_, space, letter) => space + letter.toLocaleUpperCase("es"))
    .replace(/ De /g, " de ");

/** "56934909318" → "+56 9 3490 9318"; también fijos y números sin código de país */
const telefono = (numero?: string) => {
  if (!numero) return null;
  const completo = numero.startsWith("56") ? numero : `56${numero}`;
  const partes = completo.startsWith("569")
    ? completo.match(/^(56)(9)(\d{4})(\d{4})$/)
    : completo.match(/^(56)(\d{2})(\d{3})(\d{4})$/);
  return { href: `tel:+${completo}`, texto: partes ? `+${partes.slice(1).join(" ")}` : `+${completo}` };
};

/** Locales por sector, para sugerir los cercanos (no hay coordenadas en los datos) */
const SECTORES: Record<string, string[]> = {
  concepcion: ["concepcion", "baquedano", "valle-noble", "lomas-san-andres"],
  talcahuano: ["colon", "talcahuano"],
  sanPedro: ["san-pedro", "lomas-coloradas"],
  chiguayante: ["chiguayante", "villuco", "hualqui"],
  penco: ["penco", "penco-km-5"],
  lota: ["lota", "arauco"],
  quillon: ["quillon"],
};

export const SECTOR_NOMBRES: Record<string, string> = {
  concepcion: "Concepción",
  talcahuano: "Talcahuano y Hualpén",
  sanPedro: "San Pedro",
  chiguayante: "Chiguayante y Hualqui",
  penco: "Penco",
  lota: "Lota y Arauco",
  quillon: "Quillón",
};

const sectorDe = (slug: string) => Object.keys(SECTORES).find((s) => SECTORES[s].includes(slug)) ?? "";

/** De cada sector, hacia dónde seguir buscando si faltan sugerencias */
const VECINOS: Record<string, string[]> = {
  concepcion: ["talcahuano", "chiguayante", "sanPedro", "penco"],
  talcahuano: ["concepcion", "penco", "sanPedro"],
  sanPedro: ["concepcion", "lota", "chiguayante"],
  chiguayante: ["concepcion", "sanPedro"],
  penco: ["concepcion", "talcahuano"],
  lota: ["sanPedro", "concepcion"],
  quillon: [],
};

/** Locales activos, con el nombre normalizado y en orden alfabético */
export const branches = branchesData
  .filter((branch: any) => !branch.disabled)
  .map((branch: any) => ({
    slug: branch.slug as string,
    name: titleCase(branch.name),
    address: (branch.address ?? "") as string,
    phone: telefono(branch.phone),
    whatsapp: branch.wsp
      ? `https://wa.me/${branch.wsp}?text=Hola,%20quiero%20hacer%20un%20pedido`
      : null,
    map: (branch.map ?? "") as string,
    coords: (branch.coords ?? null) as [number, number] | null,
    sector: sectorDe(branch.slug),
    sectorNombre: SECTOR_NOMBRES[sectorDe(branch.slug)] ?? "Sector por confirmar",
    instagram: (branch.instagram ?? "") as string,
    // Colón tiene bebidas propias que la carta muestra con este parámetro
    carta: branch.slug === "colon" ? "/carta?sucursal=colon" : "/carta",
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "es"));

export type Local = (typeof branches)[number];

/**
 * Locales del mismo sector y, si faltan, de los vecinos.
 * `cerca` es false cuando no sabemos el sector (o no tiene vecinos) y la lista son otros locales cualquiera.
 */
export const sugeridos = (slug: string, cantidad = 4) => {
  const sector = sectorDe(slug);
  const cerca = !!VECINOS[sector]?.length;
  const slugs = cerca ? [sector, ...VECINOS[sector]].flatMap((s) => SECTORES[s]) : branches.map((b) => b.slug);
  const locales = slugs
    .filter((s) => s !== slug)
    .map((s) => branches.find((b) => b.slug === s))
    .filter((b): b is Local => !!b)
    .slice(0, cantidad);
  return { cerca, locales };
};
