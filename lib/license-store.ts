const STORAGE_KEY = "learnflow-web-license";

type Cache = { key: string; okAt: number };

export function readLicenseCache(): Cache | null {
  if (typeof window === "undefined") return null;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "") as Cache;
    if (!parsed || typeof parsed.key !== "string" || typeof parsed.okAt !== "number") return null;
    return { key: parsed.key.trim(), okAt: parsed.okAt };
  } catch {
    return null;
  }
}

export function writeLicenseCache(key: string) {
  const cache: Cache = { key: key.trim(), okAt: Date.now() };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
}

export function clearLicenseCache() {
  window.localStorage.removeItem(STORAGE_KEY);
}
