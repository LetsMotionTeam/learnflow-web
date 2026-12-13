import { defaultContent as contentFor, defaultFill, defaultSize } from "./card-defaults";
import { libraryItem } from "./library";
import type { SlideElement } from "./model";

export type ToolId = "select" | string;

export function createElement(type: string, index: number): SlideElement {
  const size = defaultSize(type);
  const offset = (index % 6) * 24;
  const fill = defaultFill(type);
  return {
    id: crypto.randomUUID(),
    type,
    content: contentFor(type, libraryItem(type)?.label ?? type),
    position: { x: 72 + offset, y: 72 + offset },
    size,
    style: {
      backgroundColor: fill,
      borderRadius: type === "divider" || type === "heading" || type === "text" ? 0 : 16,
    },
  };
}

export function placed(
  type: string,
  x: number,
  y: number,
  content?: Record<string, unknown>,
): SlideElement {
  const element = createElement(type, 0);
  element.position = { x, y };
  if (content) element.content = { ...(element.content as Record<string, unknown>), ...content };
  return element;
}

const MIN_SIZE = 48;

export const RESIZE_HANDLES = ["nw", "n", "ne", "w", "e", "sw", "s", "se"] as const;
export type ResizeHandle = (typeof RESIZE_HANDLES)[number];

export function resizeFromHandle(
  start: { x: number; y: number; w: number; h: number },
  handle: ResizeHandle,
  dx: number,
  dy: number,
  canvas: { width: number; height: number },
) {
  let x = start.x;
  let y = start.y;
  let w = start.w;
  let h = start.h;
  if (handle.includes("e")) w = Math.max(MIN_SIZE, start.w + dx);
  if (handle.includes("s")) h = Math.max(MIN_SIZE, start.h + dy);
  if (handle.includes("w")) {
    w = Math.max(MIN_SIZE, start.w - dx);
    x = Math.min(start.x + start.w - MIN_SIZE, start.x + dx);
  }
  if (handle.includes("n")) {
    h = Math.max(MIN_SIZE, start.h - dy);
    y = Math.min(start.y + start.h - MIN_SIZE, start.y + dy);
  }
  x = Math.max(0, Math.min(x, canvas.width - w));
  y = Math.max(0, Math.min(y, canvas.height - h));
  w = Math.min(Math.max(MIN_SIZE, w), canvas.width - x);
  h = Math.min(Math.max(MIN_SIZE, h), canvas.height - y);
  return {
    position: { x: Math.round(x), y: Math.round(y) },
    size: { width: Math.round(w), height: Math.round(h) },
  };
}
