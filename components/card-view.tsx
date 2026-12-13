import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { contentRecord, type SlideElement } from "@/lib/model";
import { libraryItem } from "@/lib/library";
import { uploadMedia, type UploadKind } from "@/lib/media";

export function CardFace({
  element,
  editing = false,
  onPatch,
}: {
  element: SlideElement;
  editing?: boolean;
  onPatch?: (patch: Record<string, unknown>) => void;
}) {
  const c = contentRecord(element.content) ?? {};
  const edit = editing && onPatch ? onPatch : undefined;
  const title = str(c, ["title", "text", "question", "label", "frontText"]);
  const detail = str(c, ["description", "body", "caption", "hint", "author"]);
  const icon = typeof c.icon === "string" ? c.icon : libraryItem(element.type)?.icon ?? "▢";
  const items = rows(c.items ?? c.entries ?? c.achievements ?? c.steps);
  const options = strings(c.options);
  const type = element.type;

  if (type === "heading") {
    return (
      <div className="face face-heading">
        <Inline as="h2" className="inline-heading" value={title || "Heading"} editing={Boolean(edit)} onChange={(text) => edit?.({ text })} style={{ color: str(c, ["color"]) || undefined, textAlign: (str(c, ["alignment"]) || "left") as "left" }} />
      </div>
    );
  }
  if (type === "text") {
    return (
      <div className="face face-text">
        <Inline as="p" value={title || "Text"} editing={Boolean(edit)} onChange={(text) => edit?.({ text })} style={{ color: str(c, ["color"]) || undefined }} />
      </div>
    );
  }
  if (type === "button") {
    return (
      <div className="face face-button" style={{ background: str(c, ["fill"]) || "#111827" }}>
        <span style={{ color: str(c, ["color"]) || "#fff" }}>{str(c, ["label"]) || "Continue"}</span>
      </div>
    );
  }
  if (type === "divider") {
    return <div className="face face-divider"><span style={{ background: str(c, ["color"]) || "#cbd5e1", height: Number(c.thicknessPx) || 2 }} /></div>;
  }
  if (type === "quote") {
    return (
      <blockquote className="face face-quote">
        <i style={{ background: str(c, ["accentColor"]) || "#6366f1" }} />
        <div>
          <p>{str(c, ["text"]) || "Quote"}</p>
          {str(c, ["author"]) ? <cite>— {str(c, ["author"])}</cite> : null}
        </div>
      </blockquote>
    );
  }
  if (type === "image" || type === "hotspot-image" || type === "guided-screenshot") {
    const url = str(c, ["url", "imageUrl"]);
    return (
      <figure className={`face face-image ${type === "hotspot-image" ? "hotspots" : ""}`}>
        {url ? <img src={url} alt={str(c, ["alt"]) || "Image"} /> : <div className="face-placeholder">{icon}<span>{title || "Drop an image"}</span></div>}
        {type === "hotspot-image" ? (
          <>
            <span className="hot" />
            <span className="hot h2" />
            <span className="hot h3" />
          </>
        ) : null}
        <figcaption>{str(c, ["caption", "title"])}</figcaption>
      </figure>
    );
  }
  if (type === "video") {
    const url = str(c, ["url"]);
    return (
      <div className="face face-video">
        {url ? <video src={url} muted playsInline /> : <span>▶</span>}
        <p>{str(c, ["caption", "title"]) || (url ? "Video" : "Upload a video")}</p>
      </div>
    );
  }
  if (type === "audio") {
    const url = str(c, ["url"]);
    return (
      <div className="face face-audio">
        {url ? <audio src={url} /> : <span>🔊</span>}
        {!url ? <div className="wave" /> : null}
        <p>{str(c, ["caption"]) || (url ? "Audio" : "Upload audio")}</p>
      </div>
    );
  }
  if (type === "multiple-choice" || type === "live-poll" || type === "best-explanation" || type === "shape-guess") {
    const choices = options.length ? options : items.map((item) => item.text);
    const correct = new Set(
      Array.isArray(c.items)
        ? (c.items as Array<Record<string, unknown>>).flatMap((item, index) => item?.isCorrect ? [index] : [])
        : [],
    );
    return (
      <div className={`face face-quiz ${type}`}>
        <Inline as="strong" value={str(c, ["question", "title"]) || "Question"} editing={Boolean(edit)} onChange={(question) => edit?.({ question })} />
        <ol>
          {choices.slice(0, 5).map((choice, index) => (
            <li key={index} className={correct.has(index) ? "correct" : ""}>
              <i>{String.fromCharCode(65 + index)}</i>
              <Inline value={choice} editing={Boolean(edit)} onChange={(text) => edit && patchChoice(c, index, text, edit)} />
              {correct.has(index) ? <em>Correct</em> : null}
            </li>
          ))}
        </ol>
        <div className="meta">
          <span>{correct.size > 1 ? "Multi" : "Single"}</span>
          <span>Fixed order</span>
        </div>
      </div>
    );
  }
  if (type === "true-false") {
    return (
      <div className="face face-tf">
        <Inline as="strong" value={str(c, ["question"]) || "True or false?"} editing={Boolean(edit)} onChange={(question) => edit?.({ question })} />
        <div className="tf-row">
          <span className={c.correctAnswer !== false ? "yes on" : "yes"}>{str(c, ["trueLabel"]) || "True"}</span>
          <span className={c.correctAnswer === false ? "no on" : "no"}>{str(c, ["falseLabel"]) || "False"}</span>
        </div>
        <div className="meta"><span>{c.correctAnswer === false ? "Answer: False" : "Answer: True"}</span></div>
      </div>
    );
  }
  if (type === "list" || type === "accordion" || type === "quest-checklist" || type === "safety-checklist" || type === "drag-reorder" || type === "sorting-challenge" || type === "click-sequence" || type === "hint-ladder" || type === "process-unlock") {
    return (
      <div className={`face face-list ${type}`}>
        <strong>{str(c, ["title"]) || libraryItem(type)?.label}</strong>
        <ul>{(items.length ? items : [{ text: "Item" }]).slice(0, 6).map((item, index) => (
          <li key={index}>
            <em>{type === "accordion" || type === "process-unlock" ? "▸" : type.includes("check") ? "☐" : String(index + 1)}</em>
            <Inline value={item.text} editing={Boolean(edit)} onChange={(text) => edit && patchChoice(c, index, text, edit)} />
          </li>
        ))}</ul>
      </div>
    );
  }
  if (type === "flashcard") {
    return (
      <div className="face face-flash" style={{ background: str(c, ["frontBackground"]) || "#f1f5f9" }}>
        <small>Front</small>
        <strong>{str(c, ["frontText"]) || "Question"}</strong>
        <hr />
        <small>Back</small>
        <p>{str(c, ["backText"]) || "Answer"}</p>
      </div>
    );
  }
  if (type === "fill-blank" || type === "drag-word-fill") {
    const sentence = str(c, ["sentence"]) || "The idea is ___.";
    return (
      <div className="face face-blank">
        <small>{str(c, ["promptLabel", "title"]) || "Fill in the blank"}</small>
        <p>{sentence.replace("___", "  ")}</p>
        <span className="blank-line" />
      </div>
    );
  }
  if (type === "progress" || type === "xp-meter" || type === "evidence-meter" || type === "confidence-check") {
    const value = num(c, ["value", "currentXp"], 40);
    const max = num(c, ["max", "nextLevelXp"], 100);
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    return (
      <div className={`face face-progress ${type}`}>
        <div className="row"><strong>{title || "Progress"}</strong><small>{Math.round(pct)}%</small></div>
        <div className="bar"><span style={{ width: `${pct}%`, background: str(c, ["barColor"]) || (type === "xp-meter" ? "#7c3aed" : "#2563eb") }} /></div>
        {type === "xp-meter" ? <small>Level {String(c.level ?? 1)}</small> : null}
      </div>
    );
  }
  if (type === "badge") {
    return <div className="face face-badge"><span>{icon}</span><strong>{title || "Badge"}</strong></div>;
  }
  if (type === "rating") {
    const max = num(c, ["max"], 5);
    const value = num(c, ["value"], 3);
    return (
      <div className="face face-rating">
        <strong>{str(c, ["question", "title"]) || "Rate this"}</strong>
        <div className="stars">{Array.from({ length: max }, (_, index) => <span key={index}>{index < value ? "★" : "☆"}</span>)}</div>
      </div>
    );
  }
  if (type === "streak-tracker") {
    return <div className="face face-streak"><span>🔥</span><b>{String(c.streakDays ?? 5)}</b><p>{title || "Streak"}</p></div>;
  }
  if (type === "leaderboard") {
    return (
      <div className="face face-board">
        <strong>{title || "Leaderboard"}</strong>
        <ol>{items.slice(0, 5).map((item, index) => <li key={item.text}><i>{index + 1}</i>{item.text}<b>{item.extra}</b></li>)}</ol>
      </div>
    );
  }
  if (type === "achievement-grid") {
    return (
      <div className="face face-grid">
        <strong>{title || "Achievements"}</strong>
        <div className="pips">{items.slice(0, 6).map((item) => <span key={item.text} className={item.extra === "true" ? "on" : ""}>{item.icon || "🎖️"}<small>{item.text}</small></span>)}</div>
      </div>
    );
  }
  if (type === "lucky-spin") {
    const labels = (items.length ? items.map((item) => item.text) : ["+10 XP", "Hint", "Extra retry", "Shout-out"]).slice(0, 8);
    return (
      <div className="face face-spin">
        <SpinWheel labels={labels} />
        <strong>{title || "Bonus wheel"}</strong>
      </div>
    );
  }
  if (type === "triple-slots") {
    return (
      <div className="face face-slots">
        <div className="reels"><span>🍒</span><span>7️⃣</span><span>🍀</span></div>
        <strong>{title || "Slots"}</strong>
      </div>
    );
  }
  if (type === "connect-pairs" || type === "category-drops" || type === "signal-sort") {
    return (
      <div className="face face-pairs">
        <strong>{title || "Match"}</strong>
        <div className="cols">
          <ul>{items.slice(0, 4).map((item) => <li key={`l-${item.text}`}>{item.text}</li>)}</ul>
          <ul>{items.slice(0, 4).map((item) => <li key={`r-${item.extra}`}>{item.extra || str(c, ["optionB"]) || "Pair"}</li>)}</ul>
        </div>
      </div>
    );
  }
  if (type === "scenario-branch" || type === "decision-simulator" || type === "tradeoff-teach" || type === "tone-picker") {
    return (
      <div className="face face-branch">
        <strong>{title}</strong>
        <p>{detail}</p>
        <div className="tf-row">
          <span>{str(c, ["optionA"]) || options[0] || "Option A"}</span>
          <span>{str(c, ["optionB"]) || options[1] || "Option B"}</span>
        </div>
      </div>
    );
  }
  if (type === "memory-match") {
    const tiles = options.length ? options : ["A", "B", "C", "D"];
    return (
      <div className="face face-memory">
        <strong>{title || "Memory"}</strong>
        <div className="tiles">{tiles.slice(0, 8).map((tile) => <span key={tile}>{tile}</span>)}</div>
      </div>
    );
  }
  if (type === "mystery-boxes") {
    return (
      <div className="face face-boxes">
        <strong>{title || "Mystery boxes"}</strong>
        <div className="boxes">{(options.length ? options : ["A", "B", "C"]).slice(0, 3).map((box) => <span key={box}>📦</span>)}</div>
      </div>
    );
  }
  if (type === "reaction-tap" || type === "combo-smash") {
    return <div className="face face-tap"><div className="pad" /><strong>{title}</strong><p>{detail}</p></div>;
  }
  if (type === "fortune-cookie" || type === "emoji-party") {
    return <div className="face face-fun">{type === "emoji-party" ? <p className="burst">{str(c, ["text"]) || "🎉✨🦄"}</p> : <p>🥠 {str(c, ["text"]) || title}</p>}<strong>{title}</strong></div>;
  }
  if (type === "myth-fact-tags") {
    return (
      <div className="face face-tags">
        <strong>{title || "Myth or fact"}</strong>
        {items.slice(0, 3).map((item) => <p key={item.text}><b>{item.extra || "Tag"}</b> {item.text}</p>)}
      </div>
    );
  }
  if (type === "spot-bug") {
    return <div className="face face-bug"><strong>{title || "Spot the bug"}</strong><p>{str(c, ["text"]) || detail}</p></div>;
  }
  if (type === "reflection-journal" || type === "case-study") {
    return (
      <article className="face face-journal">
        <small>{type === "case-study" ? "Case" : "Journal"}</small>
        <strong>{title}</strong>
        <p>{detail}</p>
      </article>
    );
  }
  if (type === "lens-toggle") {
    return (
      <div className="face face-lenses">
        <strong>{title || "Lenses"}</strong>
        <div className="chips">{(options.length ? options : ["User", "Business", "Craft"]).map((lens) => <span key={lens}>{lens}</span>)}</div>
      </div>
    );
  }
  if (type === "design-rough") {
    return <div className="face face-shape" style={{ background: str(c, ["fill"]) || "#94a3b833", borderColor: str(c, ["stroke"]) || "#1e293b" }} />;
  }

  return (
    <article className="face face-card">
      <header><span>{icon}</span><strong>{title || libraryItem(type)?.label || type}</strong></header>
      {detail ? <p>{detail}</p> : null}
    </article>
  );
}

export function CardInspector({
  element,
  onChange,
  onDelete,
}: {
  element: SlideElement;
  onChange: (patch: Partial<SlideElement>) => void;
  onDelete: () => void;
}) {
  const c = contentRecord(element.content) ?? {};
  const set = (patch: Record<string, unknown>) => onChange({ content: { ...c, ...patch } });
  const fill = element.style?.backgroundColor || "#ffffff";
  const textColor = element.style?.color || "#111827";

  return (
    <>
      <p className="kind">{libraryItem(element.type)?.label ?? element.type}</p>
      {stringField(c, ["title"], "Title", set)}
      {stringField(c, ["question"], "Question", set)}
      {stringField(c, ["text"], "Text", set)}
      {stringField(c, ["label"], "Label", set)}
      {stringField(c, ["description"], "Description", set)}
      {stringField(c, ["body"], "Body", set)}
      {stringField(c, ["author"], "Author", set)}
      {stringField(c, ["caption"], "Caption", set)}
      {stringField(c, ["frontText"], "Front", set)}
      {stringField(c, ["backText"], "Back", set)}
      {stringField(c, ["sentence"], "Sentence", set)}
      {stringField(c, ["hint"], "Hint", set)}
      {stringField(c, ["icon"], "Icon", set)}
      {stringField(c, ["optionA"], "Option A", set)}
      {stringField(c, ["optionB"], "Option B", set)}
      {stringField(c, ["trueLabel"], "True label", set)}
      {stringField(c, ["falseLabel"], "False label", set)}
      {stringField(c, ["answer"], "Correct answer", set)}
      {stringField(c, ["alt"], "Alt text", set)}
      {MEDIA_TYPES.has(element.type) ? (
        <MediaField
          kind={element.type === "video" ? "videos" : element.type === "audio" ? "audio" : "images"}
          url={str(c, ["url", "imageUrl"])}
          onUrl={(url, fileName) => set({ url, imageUrl: url, fileName: fileName ?? c.fileName })}
        />
      ) : null}
      {typeof c.correctAnswer === "boolean" ? (
        <label className="field">
          Correct answer
          <select value={c.correctAnswer ? "true" : "false"} onChange={(event) => set({ correctAnswer: event.target.value === "true" })}>
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        </label>
      ) : null}
      {Array.isArray(c.items) ? (
        hasCorrectFlag(c.items) ? (
          <div className="field">
            Choices
            {(c.items as Array<Record<string, unknown>>).map((item, index) => (
              <label className="field check" key={String(item.id ?? index)}>
                <input
                  type="checkbox"
                  checked={Boolean(item.isCorrect)}
                  onChange={(event) => {
                    const items = (c.items as Array<Record<string, unknown>>).map((row, rowIndex) =>
                      rowIndex === index ? { ...row, isCorrect: event.target.checked } : row,
                    );
                    set({ items, options: items.map((row) => String(row.text ?? "")), correctIndices: items.flatMap((row, rowIndex) => row.isCorrect ? [rowIndex] : []) });
                  }}
                />
                <input
                  value={String(item.text ?? item.title ?? "")}
                  onChange={(event) => {
                    const items = (c.items as Array<Record<string, unknown>>).map((row, rowIndex) =>
                      rowIndex === index ? { ...row, text: event.target.value } : row,
                    );
                    set({ items, options: items.map((row) => String(row.text ?? "")) });
                  }}
                />
              </label>
            ))}
          </div>
        ) : (
          <label className="field">
            Items
            <textarea
              value={rows(c.items).map((item) => item.text).join("\n")}
              onChange={(event) => set({ items: event.target.value.split("\n").map((text, index) => ({ ...(rows(c.items)[index] ?? {}), text })) })}
            />
          </label>
        )
      ) : null}
      {Array.isArray(c.options) ? (
        <label className="field">
          Options
          <textarea value={(c.options as unknown[]).map(String).join("\n")} onChange={(event) => set({ options: event.target.value.split("\n") })} />
        </label>
      ) : null}
      {typeof c.value === "number" ? (
        <label className="field">
          Value
          <input type="number" value={c.value} onChange={(event) => set({ value: Number(event.target.value) })} />
        </label>
      ) : null}
      {typeof c.streakDays === "number" ? (
        <label className="field">
          Streak days
          <input type="number" value={c.streakDays} onChange={(event) => set({ streakDays: Number(event.target.value) })} />
        </label>
      ) : null}
      <label className="field">
        Fill
        <input type="color" value={toColor(typeof c.fill === "string" ? c.fill : fill)} onChange={(event) => {
          onChange({
            content: { ...c, fill: event.target.value },
            style: { ...element.style, backgroundColor: event.target.value },
          });
        }} />
      </label>
      {typeof c.accentColor === "string" ? (
        <label className="field">
          Accent
          <input type="color" value={toColor(c.accentColor)} onChange={(event) => set({ accentColor: event.target.value })} />
        </label>
      ) : null}
      {typeof c.barColor === "string" ? (
        <label className="field">
          Bar
          <input type="color" value={toColor(c.barColor)} onChange={(event) => set({ barColor: event.target.value })} />
        </label>
      ) : null}
      {typeof c.frontBackground === "string" ? (
        <label className="field">
          Front color
          <input type="color" value={toColor(c.frontBackground)} onChange={(event) => set({ frontBackground: event.target.value })} />
        </label>
      ) : null}
      {typeof c.backBackground === "string" ? (
        <label className="field">
          Back color
          <input type="color" value={toColor(c.backBackground)} onChange={(event) => set({ backBackground: event.target.value })} />
        </label>
      ) : null}
      <label className="field">
        Text color
        <input type="color" value={toColor(typeof c.color === "string" ? c.color : textColor)} onChange={(event) => {
          onChange({
            content: { ...c, color: event.target.value },
            style: { ...element.style, color: event.target.value },
          });
        }} />
      </label>
      <div className="grid-2">
        <label className="field">X<input type="number" value={element.position.x} onChange={(event) => onChange({ position: { ...element.position, x: Number(event.target.value) } })} /></label>
        <label className="field">Y<input type="number" value={element.position.y} onChange={(event) => onChange({ position: { ...element.position, y: Number(event.target.value) } })} /></label>
        <label className="field">W<input type="number" value={element.size.width} onChange={(event) => onChange({ size: { ...element.size, width: Number(event.target.value) } })} /></label>
        <label className="field">H<input type="number" value={element.size.height} onChange={(event) => onChange({ size: { ...element.size, height: Number(event.target.value) } })} /></label>
      </div>
      <button className="ghost" type="button" onClick={onDelete}>Delete layer</button>
    </>
  );
}

function stringField(c: Record<string, unknown>, keys: string[], label: string, set: (patch: Record<string, unknown>) => void) {
  const key = keys.find((item) => typeof c[item] === "string");
  if (!key) return null;
  const value = String(c[key]);
  const long = value.length > 42 || key === "body" || key === "description" || key === "question" || key === "text" || key === "sentence";
  return (
    <label className="field">
      {label}
      {long ? <textarea value={value} onChange={(event) => set({ [key]: event.target.value })} /> : <input value={value} onChange={(event) => set({ [key]: event.target.value })} />}
    </label>
  );
}

function str(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    if (typeof record[key] === "string" && record[key]) return String(record[key]);
  }
  return "";
}

function num(record: Record<string, unknown>, keys: string[], fallback: number) {
  for (const key of keys) {
    if (typeof record[key] === "number") return record[key];
  }
  return fallback;
}

function strings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (typeof item === "string") return [item];
    if (item && typeof item === "object" && "text" in item) return [String((item as { text?: unknown }).text ?? "")];
    return [];
  });
}

function rows(value: unknown): Array<{ text: string; extra?: string; icon?: string }> {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    if (typeof item === "string") return { text: item };
    if (!item || typeof item !== "object") return { text: "" };
    const row = item as Record<string, unknown>;
    return {
      text: String(row.text ?? row.title ?? row.label ?? row.name ?? ""),
      extra: row.score != null ? String(row.score) : row.content != null ? String(row.content) : row.earned != null ? String(row.earned) : row.isCorrect != null ? String(row.isCorrect) : undefined,
      icon: typeof row.icon === "string" ? row.icon : undefined,
    };
  });
}

const SPIN_COLORS = ["#7c3aed", "#16a34a", "#d97706", "#dc2626", "#2563eb", "#db2777", "#0891b2", "#65a30d"];

function SpinWheel({ labels }: { labels: string[] }) {
  const slices = labels.length >= 2 ? labels : ["+10 XP", "Hint", "Extra retry", "Shout-out"];
  const slice = 360 / slices.length;
  const gradient = slices
    .map((label, index) => `${SPIN_COLORS[index % SPIN_COLORS.length]} ${index * slice}deg ${(index + 1) * slice}deg`)
    .join(", ");
  return (
    <div className="spin-wheel" style={{ background: `conic-gradient(${gradient})` }}>
      <span className="spin-pointer" />
      {slices.map((_, index) => (
        <span key={`spoke-${index}`} className="spin-spoke" style={{ transform: `rotate(${index * slice}deg)` }} />
      ))}
      {slices.map((label, index) => {
        const mid = index * slice + slice / 2;
        return (
          <span
            key={`label-${index}`}
            className="spin-label"
            style={{ transform: `rotate(${mid}deg) translateY(-46px) rotate(${-mid}deg)` }}
          >
            {label}
          </span>
        );
      })}
      <span className="spin-hub" />
    </div>
  );
}

function patchChoice(c: Record<string, unknown>, index: number, text: string, set: (patch: Record<string, unknown>) => void) {
  if (Array.isArray(c.items)) {
    const items = (c.items as Array<Record<string, unknown>>).map((row, rowIndex) =>
      rowIndex === index ? { ...row, text } : row,
    );
    set({ items, options: items.map((row) => String(row.text ?? "")) });
    return;
  }
  if (Array.isArray(c.options)) {
    set({ options: (c.options as unknown[]).map((option, rowIndex) => rowIndex === index ? text : String(option)) });
  }
}

function Inline({
  value,
  editing,
  onChange,
  className,
  as: Tag = "span",
  style,
}: {
  value: string;
  editing: boolean;
  onChange?: (value: string) => void;
  className?: string;
  as?: "span" | "p" | "h2" | "strong" | "small";
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const focused = useRef(false);
  useEffect(() => {
    const node = ref.current;
    if (!editing || !node) return;
    if (focused.current && document.activeElement === node) return;
    if (node.textContent !== value) node.textContent = value;
  }, [editing, value]);
  if (!editing || !onChange) return <Tag className={className} style={style}>{value}</Tag>;
  return (
    <Tag
      ref={ref as never}
      className={`inline ${className ?? ""}`}
      style={style}
      contentEditable
      suppressContentEditableWarning
      onPointerDown={(event: ReactPointerEvent) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter") event.preventDefault();
      }}
      onFocus={() => { focused.current = true; }}
      onBlur={() => { focused.current = false; }}
      onInput={(event) => onChange((event.currentTarget.textContent ?? "").replace(/\n/g, ""))}
    />
  );
}

function toColor(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#ffffff";
}

const MEDIA_TYPES = new Set(["image", "video", "audio", "hotspot-image", "guided-screenshot"]);

function hasCorrectFlag(items: unknown) {
  return Array.isArray(items) && items.some((item) => item && typeof item === "object" && "isCorrect" in item);
}

function MediaField({
  kind,
  url,
  onUrl,
}: {
  kind: UploadKind;
  url: string;
  onUrl: (url: string, fileName?: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const accept = kind === "videos" ? "video/*" : kind === "audio" ? "audio/*" : "image/*";
  return (
    <div className="field">
      {kind === "videos" ? "Video" : kind === "audio" ? "Audio" : "Image"}
      {url && kind !== "audio" && kind !== "videos" ? <img className="media-preview" src={url} alt="" /> : null}
      {url && kind === "videos" ? <video className="media-preview" src={url} muted /> : null}
      <input value={url} placeholder="https://… or upload below" onChange={(event) => onUrl(event.target.value)} />
      <input
        type="file"
        accept={accept}
        disabled={busy}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setBusy(true);
          setError(null);
          try {
            onUrl(await uploadMedia(file, kind), file.name);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Could not upload that file.");
          } finally {
            setBusy(false);
          }
        }}
      />
      <small>{busy ? "Uploading…" : "Upload from this computer, or paste a URL."}</small>
      {error ? <span className="error">{error}</span> : null}
    </div>
  );
}
