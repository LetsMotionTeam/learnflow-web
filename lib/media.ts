import { LEARNER_ORIGIN } from "./convex-url";

export type UploadKind = "images" | "videos" | "audio" | "backgrounds";

const LIMITS: Record<UploadKind, { bytes: number; label: string }> = {
  images: { bytes: 10 * 1024 * 1024, label: "10 MB" },
  videos: { bytes: 50 * 1024 * 1024, label: "50 MB" },
  audio: { bytes: 20 * 1024 * 1024, label: "20 MB" },
  backgrounds: { bytes: 10 * 1024 * 1024, label: "10 MB" },
};

export function kindForFile(file: File, prefer?: UploadKind): UploadKind {
  if (prefer) return prefer;
  if (file.type.startsWith("video/")) return "videos";
  if (file.type.startsWith("audio/")) return "audio";
  return "images";
}

export async function uploadMedia(file: File, prefer?: UploadKind): Promise<string> {
  const kind = kindForFile(file, prefer);
  const limit = LIMITS[kind];
  if (file.size <= 0) throw new Error("That file is empty.");
  if (file.size > limit.bytes) throw new Error(`Keep this file under ${limit.label}.`);

  const body = new FormData();
  body.append("file", file);
  body.append("prefix", kind === "backgrounds" ? "images" : kind);
  try {
    const res = await fetch("/api/upload", { method: "POST", body });
    const data = (await res.json()) as { url?: string; key?: string; error?: string };
    if (res.ok && data.url) return data.url;
    if (res.ok && data.key) {
      return `${LEARNER_ORIGIN}/api/file/${data.key.split("/").map(encodeURIComponent).join("/")}`;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      throw new Error(data.error || "Could not upload that file.");
    }
  } catch (err) {
    if (file.size > 2.5 * 1024 * 1024) throw err instanceof Error ? err : new Error("Could not upload that file.");
  }
  return readDataUrl(file);
}

function readDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}
