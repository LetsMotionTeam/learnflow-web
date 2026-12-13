import { DEFAULT_LESSON_SETTINGS } from "./lesson-settings";

export type SlideElement = {
  id: string;
  type: string;
  content: unknown;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style?: {
    backgroundColor?: string;
    color?: string;
    borderRadius?: number;
    rotation?: number;
  };
};

export type OfferKind = "lesson" | "exam" | "training";

export type Slide = {
  id: string;
  type: "lesson" | "quiz" | "result" | string;
  title: string;
  elements: SlideElement[];
  settings?: Record<string, unknown>;
  backgroundColor?: string;
  backgroundImage?: string;
};

export type ProjectFile = {
  id: string;
  name: string;
  type?: string;
  offer?: OfferKind;
  publishedOffer?: OfferKind;
  /** True when this link used a free slot. False when it was published with a membership. */
  freeSlot?: boolean;
  slides: Slide[];
  theme?: string;
  settings?: Record<string, unknown>;
  status?: string;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
  publishedUrl?: string;
  [key: string]: unknown;
};

const TEXT_KEYS = ["text", "title", "label", "question", "frontText", "description"] as const;

export function parseProject(raw: string): ProjectFile | null {
  try {
    const parsed = JSON.parse(raw) as ProjectFile;
    if (!parsed?.id) return null;
    return {
      ...parsed,
      name: parsed.name || "Untitled",
      slides: Array.isArray(parsed.slides) ? parsed.slides : [],
    };
  } catch {
    return null;
  }
}

export function canvasOf(slide: Slide | undefined): { width: number; height: number } {
  const settings = slide?.settings ?? {};
  const width = numberSetting(settings, "previewCanvasWidth")
    ?? numberSetting(settings, "expressPageWidth")
    ?? 1280;
  const height = numberSetting(settings, "previewCanvasHeight")
    ?? numberSetting(settings, "expressPageHeight")
    ?? 720;
  return { width, height };
}

function numberSetting(settings: Record<string, unknown>, key: string): number | null {
  const value = settings[key];
  return typeof value === "number" && value > 0 ? value : null;
}

export function contentRecord(content: unknown): Record<string, unknown> | null {
  if (!content || typeof content !== "object" || Array.isArray(content)) return null;
  return content as Record<string, unknown>;
}

export function textKeyOf(content: unknown): (typeof TEXT_KEYS)[number] | null {
  const record = contentRecord(content);
  if (!record) return null;
  return TEXT_KEYS.find((key) => typeof record[key] === "string") ?? null;
}

export function labelOf(element: SlideElement): string {
  if (typeof element.content === "string") return element.content;
  const record = contentRecord(element.content);
  if (!record) return element.type;
  const key = textKeyOf(element.content);
  if (key) return String(record[key]);
  return element.type;
}

export function linesOf(element: SlideElement): string[] {
  const record = contentRecord(element.content);
  if (!record) return [typeof element.content === "string" ? element.content : element.type];
  const lines: string[] = [];
  const key = textKeyOf(element.content);
  if (key) lines.push(String(record[key]));
  if (typeof record.author === "string" && record.author) lines.push(record.author);
  if (Array.isArray(record.items)) {
    for (const item of record.items.slice(0, 4)) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      if (typeof row.text === "string") lines.push(row.text);
      else if (typeof row.title === "string") lines.push(row.title);
    }
  } else if (Array.isArray(record.options)) {
    for (const option of record.options.slice(0, 4)) lines.push(String(option));
  }
  return lines.filter(Boolean);
}

export function blankProject(name: string): ProjectFile {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: name.trim() || "Untitled",
    type: "lesson",
    theme: DEFAULT_LESSON_SETTINGS.theme,
    status: "draft",
    version: 1,
    settings: { ...DEFAULT_LESSON_SETTINGS },
    slides: [
      {
        id: crypto.randomUUID(),
        type: "lesson",
        title: "Slide 1",
        elements: [],
        settings: {
          previewCanvasWidth: 1280,
          previewCanvasHeight: 720,
          previewLayoutSource: "web-canvas",
        },
        backgroundColor: "#ffffff",
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function touch(project: ProjectFile): ProjectFile {
  return { ...project, updatedAt: new Date().toISOString() };
}
