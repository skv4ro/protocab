export interface FinishMapEntry {
  prodboard: string;
  cv: string;
}

export interface FinishMapFile {
  materials: FinishMapEntry[];
  pulls: FinishMapEntry[];
  textures: FinishMapEntry[];
}

export async function fetchFinishMap(): Promise<FinishMapFile> {
  const response = await fetch("/api/finish-map", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Nepodarilo sa načítať mapu povrchov.");
  }
  return response.json() as Promise<FinishMapFile>;
}

export async function saveFinishMap(map: FinishMapFile): Promise<FinishMapFile> {
  const response = await fetch("/api/finish-map", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(map),
  });

  if (!response.ok) {
    throw new Error("Nepodarilo sa uložiť mapu povrchov.");
  }

  const data = (await response.json()) as { map: FinishMapFile };
  return data.map;
}
