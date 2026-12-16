import branchesData from "../data/branches.json";

// Los nombres vienen con mayúsculas mezcladas ("ARAUCO", "LOMAS DE SAN ANDRES")
const titleCase = (name: string) =>
  name
    .toLocaleLowerCase("es")
    .replace(/(^|\s)(\p{L})/gu, (_, space, letter) => space + letter.toLocaleUpperCase("es"))
    .replace(/ De /g, " de ");

/** Locales activos, con el nombre normalizado y en orden alfabético */
export const branches = branchesData
  .filter((branch: any) => !branch.disabled)
  .map((branch: any) => ({
    slug: branch.slug as string,
    name: titleCase(branch.name),
    address: (branch.address ?? "") as string,
  }))
  .sort((a, b) => a.name.localeCompare(b.name, "es"));
