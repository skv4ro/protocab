import { useEffect, useState } from "react";
import {
  fetchCatalogMap,
  saveCatalogMap,
  type CatalogMapEntry,
  type CatalogMapFile,
} from "./api/catalogMap";

function emptyEntry(): CatalogMapEntry {
  return { prodboard: "", catalog: "OPC", cvName: "" };
}

export default function CatalogMapEditor() {
  const [map, setMap] = useState<CatalogMapFile>({ defaultCatalog: "OPC", entries: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setMap(await fetchCatalogMap());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Chyba pri načítaní.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const updateEntry = (index: number, field: keyof CatalogMapEntry, value: string) => {
    setMap((current) => ({
      ...current,
      entries: current.entries.map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry
      ),
    }));
    setSuccess(null);
  };

  const addEntry = () => {
    setMap((current) => ({
      ...current,
      entries: [...current.entries, emptyEntry()],
    }));
    setSuccess(null);
  };

  const removeEntry = (index: number) => {
    setMap((current) => ({
      ...current,
      entries: current.entries.filter((_, i) => i !== index),
    }));
    setSuccess(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const saved = await saveCatalogMap(map);
      setMap(saved);
      setSuccess("Mapa katalógu bola uložená.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chyba pri ukladaní.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Načítavam mapu katalógu…</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Predvolený katalóg CV
          <input
            type="text"
            value={map.defaultCatalog}
            onChange={(event) => {
              setMap((current) => ({ ...current, defaultCatalog: event.target.value }));
              setSuccess(null);
            }}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-slate-700">Mapovanie názvov</h3>
          <button
            type="button"
            onClick={addEntry}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            + Pridať riadok
          </button>
        </div>

        {map.entries.length === 0 && (
          <p className="text-sm text-slate-500">Mapa je prázdna — pridaj mapovanie PB → CV.</p>
        )}

        {map.entries.map((entry, index) => (
          <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <input
              type="text"
              placeholder="Prodboard kód"
              value={entry.prodboard}
              onChange={(event) => updateEntry(index, "prodboard", event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="CV katalóg"
              value={entry.catalog}
              onChange={(event) => updateEntry(index, "catalog", event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="CV názov"
              value={entry.cvName}
              onChange={(event) => updateEntry(index, "cvName", event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => removeEntry(index)}
              className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              Odstrániť
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {saving ? "Ukladám…" : "Uložiť mapu"}
      </button>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}
    </div>
  );
}
