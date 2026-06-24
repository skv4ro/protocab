import { useEffect, useState } from "react";
import { checkApiHealth, convertJsonToOrdx, downloadBlob } from "./api/convert";
import CatalogMapEditor from "./CatalogMapEditor";
import FinishMapEditor from "./FinishMapEditor";
import { loadConvertOptions, saveConvertOptions } from "./convertOptionsStorage";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [toeOptions, setToeOptions] = useState(loadConvertOptions);
  const { subtractToeFromPosition, addToeToHeight } = toeOptions;
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    const verifyApi = async () => {
      setApiOnline(await checkApiHealth());
    };

    verifyApi();
    window.addEventListener("focus", verifyApi);
    return () => window.removeEventListener("focus", verifyApi);
  }, []);

  useEffect(() => {
    saveConvertOptions(toeOptions);
  }, [toeOptions]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setError(null);
    setSuccess(null);
    setWarnings([]);
  };

  const handleConvert = async () => {
    if (!file) {
      setError("Vyber JSON súbor.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    setWarnings([]);

    try {
      const result = await convertJsonToOrdx(file, {
        subtractToeFromPosition,
        addToeToHeight,
      });
      downloadBlob(result.blob, result.fileName);
      setSuccess(`Súbor ${result.fileName} bol stiahnutý.`);
      setWarnings(result.warnings.map((w) => w.message));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Neznáma chyba.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-3xl space-y-6">
        <div className="rounded-2xl bg-white shadow-lg border border-slate-200 p-8">
        <h1 className="text-2xl font-semibold text-slate-900">
          Prodboard → Cabinet Vision
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Nahraj JSON export z Prodboardu a stiahni ORDX súbor pre Cabinet Vision.
        </p>

        {apiOnline === false && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Backend nie je dostupný. Spusti <code className="font-mono">npm run dev --prefix backend</code> a obnov stránku.
          </div>
        )}

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">JSON súbor (max 10 MB)</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="mt-1 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-slate-700"
            />
          </label>

          {file && (
            <p className="text-sm text-slate-500">
              Vybraný súbor: <span className="font-medium text-slate-700">{file.name}</span>
              {" "}({(file.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}

          <fieldset className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 space-y-3">
            <legend className="px-1 text-sm font-medium text-slate-700">Sokel</legend>
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={subtractToeFromPosition}
                onChange={(event) =>
                  setToeOptions((current) => ({
                    ...current,
                    subtractToeFromPosition: event.target.checked,
                  }))
                }
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                Odpočítať výšku sokla od narysnej pozície Y
                <span className="block text-slate-500">Typicky zapnuté — skrinka sedí na podlahe (Y = 0).</span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={addToeToHeight}
                onChange={(event) =>
                  setToeOptions((current) => ({
                    ...current,
                    addToeToHeight: event.target.checked,
                  }))
                }
                className="mt-0.5 rounded border-slate-300"
              />
              <span>
                Pripočítať výšku sokla k výške skrinky
                <span className="block text-slate-500">Napr. 730 + 125 = 855 v &lt;Height&gt;.</span>
              </span>
            </label>
          </fieldset>

          <button
            type="button"
            onClick={handleConvert}
            disabled={!file || loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Konvertujem…" : "Konvertovať a stiahnuť ORDX"}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {warnings.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <p className="font-medium">Upozornenia:</p>
            <ul className="mt-1 list-disc pl-5">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </div>
        )}
        </div>

        <div className="rounded-2xl bg-white shadow-lg border border-slate-200 p-8">
          <h2 className="text-lg font-semibold text-slate-900">Mapa katalógu</h2>
          <p className="mt-1 text-sm text-slate-600">
            Názov z Prodboardu sa mapuje na názov a katalóg v Cabinet Vision.
          </p>
          <div className="mt-4">
            <CatalogMapEditor />
          </div>
        </div>

        <div className="rounded-2xl bg-white shadow-lg border border-slate-200 p-8">
          <h2 className="text-lg font-semibold text-slate-900">Mapa povrchov</h2>
          <p className="mt-1 text-sm text-slate-600">
            Materiály (dvere aj korpus), madlá a smer textúry (PB → CV).
          </p>
          <div className="mt-4">
            <FinishMapEditor />
          </div>
        </div>
      </div>
    </div>
  );
}
