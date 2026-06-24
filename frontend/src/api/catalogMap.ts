export interface CatalogMapEntry {
  prodboard: string;
  catalog: string;
  cvName: string;
}

export interface CatalogMapFile {
  defaultCatalog: string;
  entries: CatalogMapEntry[];
}

export async function fetchCatalogMap(): Promise<CatalogMapFile> {
  const response = await fetch("/api/catalog-map", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Nepodarilo sa načítať mapu katalógu.");
  }
  return response.json() as Promise<CatalogMapFile>;
}

export async function saveCatalogMap(map: CatalogMapFile): Promise<CatalogMapFile> {
  const response = await fetch("/api/catalog-map", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(map),
  });

  if (!response.ok) {
    throw new Error("Nepodarilo sa uložiť mapu katalógu.");
  }

  const data = (await response.json()) as { map: CatalogMapFile };
  return data.map;
}
