export interface ConvertOptions {
  subtractToeFromPosition: boolean;
  addToeToHeight: boolean;
}

export interface ValidationIssue {
  code: string;
  message: string;
}

export interface ConvertErrorResponse {
  success: false;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

const NETWORK_ERROR =
  "Backend nie je dostupný. Skontroluj, či beží server (npm run dev --prefix backend) a skús znova, prípadne obnov stránku (F5).";

function isNetworkError(error: unknown): boolean {
  return error instanceof TypeError;
}

async function wait(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, options: RequestInit, retries = 2): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(url, options);
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await wait(400 * (attempt + 1));
      }
    }
  }

  throw lastError;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

export async function convertJsonToOrdx(
  file: File,
  options: ConvertOptions
): Promise<{
  blob: Blob;
  fileName: string;
  warnings: ValidationIssue[];
}> {
  const healthy = await checkApiHealth();
  if (!healthy) {
    throw new Error(NETWORK_ERROR);
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("subtractToeFromPosition", String(options.subtractToeFromPosition));
  formData.append("addToeToHeight", String(options.addToeToHeight));

  let response: Response;

  try {
    response = await fetchWithRetry("/api/convert", {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    if (isNetworkError(error)) {
      throw new Error(NETWORK_ERROR);
    }
    throw error;
  }

  if (!response.ok) {
    const data = (await response.json()) as ConvertErrorResponse;
    const message = data.errors?.map((e) => e.message).join(" ") || "Konverzia zlyhala.";
    throw new Error(message);
  }

  const warningsHeader = response.headers.get("X-Conversion-Warnings");
  const warnings = warningsHeader ? (JSON.parse(warningsHeader) as ValidationIssue[]) : [];

  const disposition = response.headers.get("Content-Disposition") ?? "";
  const match = disposition.match(/filename="(.+?)"/);
  const fileName = match?.[1] ?? "projekt.ordx";

  const blob = await response.blob();
  return { blob, fileName, warnings };
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
