const STORAGE_KEY = "learnflow-web-license";
const DEVICE_KEY = "learnflow-web-device";

export type SeatView = {
  id: string;
  label: string;
  activatedAt: number;
  current: boolean;
};

export function readDeviceId(): string {
  const existing = window.localStorage.getItem(DEVICE_KEY) ?? "";
  if (/^[A-Za-z0-9-]{16,80}$/.test(existing)) return existing;
  const id = window.crypto.randomUUID();
  window.localStorage.setItem(DEVICE_KEY, id);
  return id;
}

export function deviceLabel(): string {
  const ua = window.navigator.userAgent;
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "Computer";
  return `${os} · ${browser}`;
}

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
