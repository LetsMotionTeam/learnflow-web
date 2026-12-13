import type { FormEvent } from "react";
import { contentRecord, type SlideElement } from "@/lib/model";
import { libraryItem } from "@/lib/library";

export function CardFace({ element }: { element: SlideElement }) {
  const record = contentRecord(element.content) ?? {};
  const title = textOf(record, ["title", "text", "question", "label", "frontText"]);
  const detail = textOf(record, ["description", "body", "caption", "author", "backText"]);
  const icon = libraryItem(element.type)?.icon ?? "▢";

  if (element.type === "heading") {
    return <div className="face face-heading"><h2>{title || "Heading"}</h2></div>;
  }
  if (element.type === "text") {
    return <div className="face face-text"><p>{title || "Text"}</p></div>;
  }
  if (element.type === "button") {
    return <div className="face face-button"><span>{textOf(record, ["label", "text"]) || "Continue"}</span></div>;
  }
  if (element.type === "divider") {
    return <div className="face face-divider" />;
  }
  if (element.type === "quote") {
    return (
      <blockquote className="face face-quote">
        <p>{textOf(record, ["text"]) || "Quote"}</p>
        <cite>{textOf(record, ["author"])}</cite>
      </blockquote>
    );
  }
  if (element.type === "image" || element.type === "hotspot-image" || element.type === "guided-screenshot") {
    const url = textOf(record, ["url", "imageUrl"]);
    return (
      <figure className="face face-image">
        {url ? <img src={url} alt={textOf(record, ["alt", "imageAlt"]) || "Image"} /> : <div className="face-placeholder">{icon} Image</div>}
        <figcaption>{textOf(record, ["caption", "title"])}</figcaption>
      </figure>
    );
  }
  if (element.type === "multiple-choice" || element.type === "live-poll") {
    const options = stringList(record.options ?? record.items);
    return (
      <div className="face face-quiz">
        <strong>{textOf(record, ["question", "title"]) || "Question"}</strong>
        <ul>{options.map((option) => <li key={option}>{option}</li>)}</ul>
      </div>
    );
  }
  if (element.type === "true-false") {
    return (
      <div className="face face-quiz">
        <strong>{textOf(record, ["question"]) || "True or false"}</strong>
        <div className="face-choices">
          <span>{textOf(record, ["trueLabel"]) || "True"}</span>
          <span>{textOf(record, ["falseLabel"]) || "False"}</span>
        </div>
      </div>
    );
  }
  if (element.type === "list" || element.type === "accordion" || element.type === "quest-checklist" || element.type === "safety-checklist") {
    const items = stringList(record.items);
    return (
      <div className="face face-list">
        <strong>{textOf(record, ["title"]) || libraryItem(element.type)?.label}</strong>
        <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    );
  }
  if (element.type === "flashcard") {
    return (
      <div className="face face-flash">
        <small>Front</small>
        <strong>{textOf(record, ["frontText"]) || "Question"}</strong>
        <small>Back</small>
        <p>{textOf(record, ["backText"]) || "Answer"}</p>
      </div>
    );
  }
  if (element.type === "progress" || element.type === "xp-meter" || element.type === "evidence-meter") {
    const value = typeof record.value === "number" ? record.value : 40;
    return (
      <div className="face face-progress">
        <strong>{title || "Progress"}</strong>
        <div className="bar"><span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
      </div>
    );
  }

  return (
    <article className="face face-card">
      <header>
        <span>{typeof record.icon === "string" ? record.icon : icon}</span>
        <strong>{title || libraryItem(element.type)?.label || element.type}</strong>
      </header>
      {detail ? <p>{detail}</p> : null}
    </article>
  );
}

export function ExpandEditor({
  element,
  onChange,
  onClose,
}: {
  element: SlideElement;
  onChange: (patch: Partial<SlideElement>) => void;
  onClose: () => void;
}) {
  const record = contentRecord(element.content) ?? {};

  const setField = (key: string, value: unknown) => {
    onChange({ content: { ...record, [key]: value } });
  };

  return (
    <div className="expand" role="dialog" aria-label="Expand card">
      <div className="expand-bar">
        <strong>{libraryItem(element.type)?.label ?? element.type}</strong>
        <span>Expanded editor</span>
        <div className="spacer" />
        <button className="solid" type="button" onClick={onClose}>Done</button>
      </div>
      <div className="expand-body">
        <div className="expand-stage">
          <div
            className="expand-card"
            style={{
              width: element.size.width,
              height: element.size.height,
              background: element.style?.backgroundColor || "#ffffff",
              borderRadius: element.style?.borderRadius ?? 16,
            }}
          >
            <CardFace element={element} />
          </div>
        </div>
        <form className="expand-fields" onSubmit={(event: FormEvent) => event.preventDefault()}>
          {Object.entries(record).map(([key, value]) => (
            <Field key={key} name={key} value={value} onChange={(next) => setField(key, next)} />
          ))}
        </form>
      </div>
    </div>
  );
}

function Field({
  name,
  value,
  onChange,
}: {
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const label = name.replace(/([A-Z])/g, " $1");
  if (typeof value === "boolean") {
    return (
      <label className="field check">
        <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
        {label}
      </label>
    );
  }
  if (typeof value === "number") {
    return (
      <label className="field">
        {label}
        <input type="number" value={value} onChange={(event) => onChange(Number(event.target.value))} />
      </label>
    );
  }
  if (typeof value === "string") {
    const long = value.length > 48 || name === "body" || name === "description" || name === "question";
    return (
      <label className="field">
        {label}
        {long ? (
          <textarea value={value} onChange={(event) => onChange(event.target.value)} />
        ) : (
          <input value={value} onChange={(event) => onChange(event.target.value)} />
        )}
      </label>
    );
  }
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return (
      <label className="field">
        {label}
        <textarea
          value={value.join("\n")}
          onChange={(event) => onChange(event.target.value.split("\n").filter((line) => line.trim()))}
        />
      </label>
    );
  }
  if (Array.isArray(value) && value.every((item) => item && typeof item === "object")) {
    return (
      <div className="field">
        <span>{label}</span>
        {value.map((item, index) => {
          const row = item as Record<string, unknown>;
          const textKey = ["text", "title", "label", "content"].find((key) => typeof row[key] === "string") ?? "text";
          return (
            <input
              key={String(row.id ?? index)}
              value={String(row[textKey] ?? "")}
              onChange={(event) => {
                const next = value.map((entry, entryIndex) =>
                  entryIndex === index ? { ...(entry as Record<string, unknown>), [textKey]: event.target.value } : entry,
                );
                onChange(next);
              }}
            />
          );
        })}
      </div>
    );
  }
  return null;
}

function textOf(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    if (typeof record[key] === "string" && record[key]) return String(record[key]);
  }
  return "";
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const row = item as Record<string, unknown>;
        if (typeof row.text === "string") return row.text;
        if (typeof row.title === "string") return row.title;
        if (typeof row.label === "string") return row.label;
      }
      return "";
    })
    .filter(Boolean);
}
