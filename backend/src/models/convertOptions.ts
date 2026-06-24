export interface ConvertOptions {
  /** Odpočíta výšku sokla od narysnej pozície Y (typicky 0 na podlahe). */
  subtractToeFromPosition: boolean;
  /** Pripočíta výšku sokla k výške skrinky v ORDX (730 + 125). */
  addToeToHeight: boolean;
}

export const DEFAULT_CONVERT_OPTIONS: ConvertOptions = {
  subtractToeFromPosition: true,
  addToeToHeight: false,
};

export function parseConvertOptions(input: Record<string, unknown> | undefined): ConvertOptions {
  return {
    subtractToeFromPosition: parseBoolean(input?.subtractToeFromPosition, true),
    addToeToHeight: parseBoolean(input?.addToeToHeight, false),
  };
}

function parseBoolean(value: unknown, fallback: boolean): boolean {
  if (value === true || value === "true" || value === "1") {
    return true;
  }
  if (value === false || value === "false" || value === "0") {
    return false;
  }
  return fallback;
}
