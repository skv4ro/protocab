import { useEffect, useState } from "react";
import {
  fetchFinishMap,
  saveFinishMap,
  type FinishMapEntry,
  type FinishMapFile,
} from "./api/finishMap";

type SectionKey = "materials" | "pulls" | "textures";

const sectionLabels: Record<SectionKey, string> = {
  materials: "Materiály",
  pulls: "Madlá",
  textures: "Smer textúry",
};

function emptyEntry(): FinishMapEntry {
  return { prodboard: "", cv: "" };
}

export default function FinishMapEditor() {
  const [map, setMap] = useState<FinishMapFile>({
    materials: [],
    pulls: [],
    textures: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setMap(await fetchFinishMap());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Chyba pri načítaní.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const updateEntry = (
    section: SectionKey,
    index: number,
    field: keyof FinishMapEntry,
    value: string
  ) => {
    setMap((current) => ({
      ...current,
      [section]: current[section].map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry
      ),
    }));
    setSuccess(null);
  };

  const addEntry = (section: SectionKey) => {
    setMap((current) => ({
      ...current,
      [section]: [...current[section], emptyEntry()],
    }));
    setSuccess(null);
  };

  const removeEntry = (section: SectionKey, index: number) => {
    setMap((current) => ({
      ...current,
      [section]: current[section].filter((_, i) => i !== index),
    }));
    setSuccess(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const saved = await saveFinishMap(map);
      setMap(saved);
      setSuccess("Mapa povrchov bola uložená.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Chyba pri ukladaní.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Načítavam mapu povrchov…</p>;
  }

  return (
    <div className="space-y-6">
      {(Object.keys(sectionLabels) as SectionKey[]).map((section) => (
        <div key={section} className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-700">{sectionLabels[section]}</h3>
            <button
              type="button"
              onClick={() => addEntry(section)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              + Pridať
            </button>
          </div>

          {map[section].length === 0 && (
            <p className="text-sm text-slate-500">Žiadne mapovanie.</p>
          )}

          {map[section].map((entry, index) => (
            <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Prodboard"
                value={entry.prodboard}
                onChange={(event) => updateEntry(section, index, "prodboard", event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Cabinet Vision"
                value={entry.cv}
                onChange={(event) => updateEntry(section, index, "cv", event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => removeEntry(section, index)}
                className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                Odstrániť
              </button>
            </div>
          ))}
        </div>
      ))}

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
