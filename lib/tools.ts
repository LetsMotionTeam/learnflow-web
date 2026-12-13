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
