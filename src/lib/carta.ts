import menuData from "../data/menu.json";
import liquidosData from "../data/liquidos.json";
import { pesos } from "./precios";

/** Orden de las secciones según el diseño; las que no estén aquí van al final */
const ORDEN = [
  "Sandwichs de la casa",
  "Sandwichs",
  "Completos",
  "Hamburguesas",
  "Para Compartir",
  "Papas Fritas",
  "Pizzas",
  "Saludables",
  "Almuerzo Ejecutivo",
  "Agregados",
  "Líquidos",
];

/** Títulos con tildes y mayúsculas corregidas */
const TITULOS: Record<string, string> = {
  "Sandwichs de la casa": "Sándwiches de la casa",
  Sandwichs: "Sándwiches",
  "Para Compartir": "Para compartir",
  "Papas Fritas": "Papas fritas",
  "Almuerzo Ejecutivo": "Almuerzo ejecutivo",
};

/** Secciones con el precio destacado en un posavasos */
const SELLOS: Record<string, "Todos" | "Con papas"> = {
  "Sandwichs de la casa": "Todos",
  Hamburguesas: "Con papas",
  Saludables: "Todos",
};

const activos = (lista: any[]) =>
  lista.filter((x) => !x.disabled).sort((a, b) => a.order - b.order);

const enLista = (palabras: string[]) =>
  palabras.length > 1 ? `${palabras.slice(0, -1).join(", ")} o ${palabras.at(-1)}` : (palabras[0] ?? "");

const slug = (texto: string) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const prepararItem = (item: any) => {
  const variantes = [...(item.variants ?? [])].sort((a, b) => a.price - b.price);
  const varias = variantes.length > 1;
  const valor: number = variantes[0]?.price ?? item.basePrice;
  const descripcion: string = (item.description ?? "").trim();
  // Descripciones que solo repiten el precio ("Gratis.") o un tamaño ("Chica.")
  const repetida = [...variantes.map((v) => v.name), "Gratis"].some((t) => descripcion === `${t}.`);
  return {
    nombre: item.name as string,
    descripcion: repetida ? "" : descripcion,
    precio: varias ? "" : valor ? pesos(valor) : "Gratis",
    variantes: varias ? variantes.map((v) => ({ nombre: v.name as string, precio: pesos(v.price) })) : [],
  };
};

/** "Mechada - Pollo - Lomo centro" → "Elige tu carne: mechada, pollo o lomo centro." */
const nota = (subtitulo?: string | null) => {
  if (!subtitulo) return "";
  if (!subtitulo.includes(" - ")) return `${subtitulo}.`;
  return `Elige tu carne: ${enLista(subtitulo.split(" - ").map((c) => c.toLowerCase()))}.`;
};

const sello = (titulo: string, items: any[]) => {
  const etiqueta = SELLOS[titulo];
  const precios: number[] = items.map((i) => i.basePrice);
  if (!etiqueta || !precios.length) return null;
  if (etiqueta === "Todos" && new Set(precios).size > 1) return null;
  const veces = (p: number) => precios.filter((x) => x === p).length;
  const comun = [...precios].sort((a, b) => veces(b) - veces(a))[0];
  return { etiqueta, precio: pesos(comun) };
};

/** "Extra: Queso" y similares se resumen en una línea al pie de la sección */
const pieExtras = (extras: any[]) => {
  if (!extras.length) return "";
  const porPrecio = new Map<number, string[]>();
  for (const extra of extras) {
    const nombres = porPrecio.get(extra.basePrice) ?? [];
    porPrecio.set(extra.basePrice, [...nombres, extra.name.replace("Extra: ", "").toLowerCase()]);
  }
  const grupos = [...porPrecio]
    .sort(([a], [b]) => a - b)
    .map(([precio, nombres]) => `${enLista(nombres)} ${pesos(precio)}`);
  return `Extras: ${grupos.join(" · ")}.`;
};

const posicion = (titulo: string) => (ORDEN.indexOf(titulo) + 1 || ORDEN.length + 1);

export const secciones = activos(menuData)
  .sort((a, b) => posicion(a.title) - posicion(b.title))
  .map((seccion) => {
    const todos = activos(seccion.items);
    const platos = todos.filter((i) => !i.name.startsWith("Extra: "));
    const titulo = TITULOS[seccion.title] ?? seccion.title;
    return {
      id: slug(titulo),
      titulo,
      nota: nota(seccion.subtitle),
      sello: sello(seccion.title, platos),
      pie: pieExtras(todos.filter((i) => i.name.startsWith("Extra: "))),
      items: platos.map(prepararItem),
    };
  });

/** Bebidas y tragos que solo se venden en Colón */
export const barColon = activos(liquidosData).map((grupo) => ({
  titulo: grupo.title as string,
  items: activos(grupo.items).map(prepararItem),
}));
