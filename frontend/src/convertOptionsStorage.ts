import type { ConvertOptions } from "./api/convert";

const STORAGE_KEY = "prodboard-cv:convert-options";

const DEFAULTS: ConvertOptions = {
  subtractToeFromPosition: true,
  addToeToHeight: false,
};

export function loadConvertOptions(): ConvertOptions {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULTS };
    }

    const parsed = JSON.parse(raw) as Partial<ConvertOptions>;
    return {
      subtractToeFromPosition:
        typeof parsed.subtractToeFromPosition === "boolean"
          ? parsed.subtractToeFromPosition
          : DEFAULTS.subtractToeFromPosition,
      addToeToHeight:
        typeof parsed.addToeToHeight === "boolean"
          ? parsed.addToeToHeight
          : DEFAULTS.addToeToHeight,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveConvertOptions(options: ConvertOptions): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
}
