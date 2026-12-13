"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { ConvexHttpClient } from "convex/browser";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";
import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { CONVEX_URL, LEARNER_ORIGIN } from "@/lib/convex-url";
import { loadTrialProjects, writeTrialProjects } from "@/lib/trial";
import {
  blankProject,
  canvasOf,
  contentRecord,
  labelOf,
  linesOf,
  parseProject,
  textKeyOf,
  touch,
  type ProjectFile,
  type Slide,
  type SlideElement,
} from "@/lib/model";
import { INSERT_TOOLS, createElement, type ToolId } from "@/lib/tools";

type SaveState = "idle" | "saving" | "saved" | "error";

export function LearnflowApp() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [trial, setTrial] = useState(false);

  if (isLoading) return <div className="loading">Opening LearnFlow…</div>;
  if (isAuthenticated) return <CloudWorkspace />;
  if (trial) return <TrialWorkspace onLeave={() => setTrial(false)} />;
  return <AuthScreen onTrial={() => setTrial(true)} />;
}

function AuthScreen({ onTrial }: { onTrial: () => void }) {
  const { signIn } = useAuthActions();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setPending(true);
    const params = {
      email: email.trim(),
      password,
      ...(mode === "signUp" ? { name, flow: "signUp" } : { flow: "signIn" }),
    };
    try {
      await signIn("password", params);
    } catch (err) {
      if (!connectionLost(err)) {
        setError(authMessage(err));
        setPending(false);
        return;
      }
      try {
        await signInOverHttp(params);
      } catch (httpErr) {
        if (params.flow === "signUp") {
          try {
            await signInOverHttp({ email: params.email, password, flow: "signIn" });
            return;
          } catch {
            // The account request did not finish. Show the first HTTP error below.
          }
        }
        setError(authMessage(httpErr));
        setPending(false);
      }
    }
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="mark">L</div>
        <h1>LearnFlow</h1>
        <p>Open the studio first. An account is only for keeping lessons with your classes.</p>
        <button className="solid" type="button" onClick={onTrial}>Try the studio</button>
        <p className="status">No account. A sample lesson is saved in this browser.</p>
        <div className="or">or use your account</div>
        <form className="auth-form" onSubmit={submit}>
          {mode === "signUp" ? (
            <label className="field">
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
          ) : null}
          <label className="field">
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="field">
            Password
            <input
              type="password"
              value={password}
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error ? <div className="error">{error}</div> : null}
          <button className="ghost" type="submit" disabled={pending}>
            {pending ? "Please wait…" : mode === "signIn" ? "Sign in" : "Create account"}
          </button>
          <button
            className="quiet"
            type="button"
            onClick={() => {
              setError(null);
              setMode(mode === "signIn" ? "signUp" : "signIn");
            }}
          >
            {mode === "signIn" ? "Need an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

function CloudWorkspace() {
  const drafts = useQuery(anyApi.projects.listDrafts, {});
  const upsert = useMutation(anyApi.projects.upsertDraft);
  const remove = useMutation(anyApi.projects.removeByExternalId);
  const publish = useMutation(anyApi.publishing.publishFromAddon);
  const { signOut } = useAuthActions();
  const projects = useMemo(() => {
    const rows = (drafts ?? []) as string[];
    return rows
      .map(parseProject)
      .filter((project): project is ProjectFile => project !== null);
  }, [drafts]);

  return (
    <Workspace
      trial={false}
      projects={projects}
      upsert={async (project) => {
        await upsert({ data: JSON.stringify(project) });
      }}
      removeProject={async (id) => {
        await remove({ externalId: id });
      }}
      publishProject={async (project) => {
        await upsert({ data: JSON.stringify(project) });
        await publish({ externalProjectId: project.id, snapshot: JSON.stringify(project) });
        window.open(`${LEARNER_ORIGIN}/preview/${encodeURIComponent(project.id)}`, "_blank", "noopener");
      }}
      leave={() => void signOut()}
    />
  );
}

function TrialWorkspace({ onLeave }: { onLeave: () => void }) {
  const [projects, setProjects] = useState<ProjectFile[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded = loadTrialProjects();
    setProjects(loaded);
    writeTrialProjects(loaded);
    setReady(true);
  }, []);

  if (!ready) return <div className="loading">Opening LearnFlow…</div>;

  const persist = (update: (current: ProjectFile[]) => ProjectFile[]) => {
    setProjects((current) => {
      const next = update(current);
      writeTrialProjects(next);
      return next;
    });
  };

  return (
    <Workspace
      trial
      projects={projects}
      upsert={async (project) => {
        persist((current) =>
          current.some((item) => item.id === project.id)
            ? current.map((item) => (item.id === project.id ? project : item))
            : [project, ...current],
        );
      }}
      removeProject={async (id) => {
        persist((current) => current.filter((item) => item.id !== id));
      }}
      publishProject={async () => {
        throw new Error("Publishing needs an account. This trial stays in this browser.");
      }}
      leave={onLeave}
    />
  );
}

function Workspace({
  trial,
  projects,
  upsert,
  removeProject,
  publishProject,
  leave,
}: {
  trial: boolean;
  projects: ProjectFile[];
  upsert: (project: ProjectFile) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  publishProject: (project: ProjectFile) => Promise<void>;
  leave: () => void;
}) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [local, setLocal] = useState<ProjectFile | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);

  const visible = projects.filter((project) =>
    project.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const openProject = (project: ProjectFile) => {
    setLocal(structuredClone(project));
    setOpenId(project.id);
    setSaveState("idle");
    setError(null);
  };

  const createProject = async () => {
    const name = window.prompt("Project name", "Untitled lesson");
    if (!name) return;
    const project = blankProject(name);
    setError(null);
    try {
      await upsert(project);
      openProject(project);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the project.");
    }
  };

  const save = async (project: ProjectFile) => {
    const next = touch(project);
    setLocal(next);
    setSaveState("saving");
    setError(null);
    try {
      await upsert(next);
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      setError(err instanceof Error ? err.message : "Could not save.");
    }
  };

  const publishCurrent = async () => {
    if (!local) return;
    const next = { ...touch(local), status: "published", publishedAt: new Date().toISOString() };
    setSaveState("saving");
    setError(null);
    try {
      await publishProject(next);
      setLocal(next);
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      setError(err instanceof Error ? err.message : "Could not publish.");
    }
  };

  if (!openId || !local) {
    return (
      <div className="home">
        <header className="topbar home-bar">
          <div className="mark">L</div>
          <div className="word">LearnFlow</div>
          <div className="spacer" />
          <button className="quiet" type="button" onClick={leave}>{trial ? "Leave trial" : "Sign out"}</button>
        </header>
        {trial ? <div className="trial-banner">Trial on this browser. Sign in when you want these lessons on your account.</div> : null}
        <main className="home-body">
          <input
            className="search"
            placeholder="Search projects"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {error ? <div className="error">{error}</div> : null}
          <div className="cards">
            <button className="new-card" type="button" onClick={() => void createProject()}>
              <strong>New lesson</strong>
              <span>{trial ? "Starts on a wide canvas and stays in this browser." : "Start on a wide canvas. Your account and classes stay on the same LearnFlow data."}</span>
            </button>
            {visible.map((project) => (
              <article className="project-card" key={project.id}>
                <strong>{project.name}</strong>
                <small>{project.slides?.length ?? 0} slides · {project.status ?? "draft"}</small>
                <div className="card-actions">
                  <button className="solid" type="button" onClick={() => openProject(project)}>Open</button>
                  <button
                    className="ghost"
                    type="button"
                    onClick={() => {
                      if (project.name && window.confirm(`Delete “${project.name}”?`)) {
                        void removeProject(project.id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <Studio
      project={local}
      trial={trial}
      saveState={saveState}
      error={error}
      onChange={setLocal}
      onSave={() => void save(local)}
      onPublish={() => void publishCurrent()}
      onBack={() => {
        setOpenId(null);
        setLocal(null);
      }}
    />
  );
}

function Studio({
  project,
  trial,
  saveState,
  error,
  onChange,
  onSave,
  onPublish,
  onBack,
}: {
  project: ProjectFile;
  trial: boolean;
  saveState: SaveState;
  error: string | null;
  onChange: (project: ProjectFile) => void;
  onSave: () => void;
  onPublish: () => void;
  onBack: () => void;
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [tool, setTool] = useState<ToolId>("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.6);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const slide = project.slides[slideIndex] ?? project.slides[0];
  const canvas = canvasOf(slide);
  const selected = slide?.elements.find((element) => element.id === selectedId) ?? null;

  useEffect(() => {
    setSlideIndex(0);
    setSelectedId(null);
  }, [project.id]);

  const updateSlides = (slides: Slide[]) => onChange({ ...project, slides });

  const updateSlide = (patch: Partial<Slide>) => {
    if (!slide) return;
    const slides = project.slides.map((item, index) =>
      index === slideIndex ? { ...item, ...patch } : item,
    );
    updateSlides(slides);
  };

  const addSlide = () => {
    const next: Slide = {
      id: crypto.randomUUID(),
      type: "lesson",
      title: `Slide ${project.slides.length + 1}`,
      elements: [],
      settings: { ...slide?.settings },
      backgroundColor: "#ffffff",
    };
    updateSlides([...project.slides, next]);
    setSlideIndex(project.slides.length);
    setSelectedId(null);
  };

  const placeTool = (type: Exclude<ToolId, "select">) => {
    if (!slide) return;
    const element = createElement(type, slide.elements.length);
    updateSlide({ elements: [...slide.elements, element] });
    setSelectedId(element.id);
    setTool("select");
  };

  const updateElement = (elementId: string, patch: Partial<SlideElement>) => {
    if (!slide) return;
    updateSlide({
      elements: slide.elements.map((element) =>
        element.id === elementId ? { ...element, ...patch } : element,
      ),
    });
  };

  const onArtboardPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (tool !== "select" && event.target === event.currentTarget) {
      placeTool(tool);
    }
  };

  return (
    <div className="shell">
      <header className="topbar">
        <button className="quiet" type="button" onClick={onBack}>Projects</button>
        <input
          className="name-input"
          value={project.name}
          onChange={(event) => onChange({ ...project, name: event.target.value })}
        />
        <span className="status">
          {trial ? "Trial · " : ""}
          {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Not saved" : "Draft"}
        </span>
        <div className="spacer" />
        <button className="ghost" type="button" onClick={() => setZoom((value) => Math.max(0.25, value - 0.1))}>−</button>
        <span className="status">{Math.round(zoom * 100)}%</span>
        <button className="ghost" type="button" onClick={() => setZoom((value) => Math.min(1.6, value + 0.1))}>+</button>
        <button className="ghost" type="button" onClick={onSave}>Save</button>
        <button className="solid" type="button" onClick={onPublish}>Publish</button>
      </header>
      {error ? <div className="error" style={{ padding: "6px 12px" }}>{error}</div> : null}
      <div className="workspace">
        <aside className="rail" aria-label="Tools">
          <button className={tool === "select" ? "active" : ""} type="button" title="Select" onClick={() => setTool("select")}>↖</button>
          {INSERT_TOOLS.map((item) => (
            <button
              key={item.id}
              className={tool === item.id ? "active" : ""}
              type="button"
              title={item.label}
              onClick={() => {
                setTool(item.id);
                placeTool(item.id);
              }}
            >
              {item.label.slice(0, 1)}
            </button>
          ))}
        </aside>
        <aside className="side">
          <div className="side-head">Slides</div>
          <div className="slides">
            {project.slides.map((item, index) => (
              <button
                key={item.id}
                className={index === slideIndex ? "slide-row active" : "slide-row"}
                type="button"
                onClick={() => {
                  setSlideIndex(index);
                  setSelectedId(null);
                }}
              >
                <strong>{item.title || `Slide ${index + 1}`}</strong>
                <small>{item.elements.length} layers</small>
              </button>
            ))}
          </div>
          <div className="row-actions">
            <button className="ghost" type="button" onClick={addSlide}>Add slide</button>
          </div>
          <div className="side-head">Layers</div>
          <div className="layers">
            {(slide?.elements ?? []).map((element) => (
              <button
                key={element.id}
                className={element.id === selectedId ? "layer-row active" : "layer-row"}
                type="button"
                onClick={() => setSelectedId(element.id)}
              >
                <strong>{labelOf(element) || element.type}</strong>
                <small>{element.type}</small>
              </button>
            ))}
          </div>
        </aside>
        <div className="canvas-wrap">
          {slide ? (
            <div
              className="artboard"
              style={{
                width: canvas.width * zoom,
                height: canvas.height * zoom,
                background: slide.backgroundColor || "#ffffff",
                backgroundImage: slide.backgroundImage ? `url(${slide.backgroundImage})` : undefined,
                backgroundSize: "cover",
              }}
              onPointerDown={onArtboardPointerDown}
            >
              {slide.elements.map((element) => (
                <button
                  key={element.id}
                  className={element.id === selectedId ? "element selected" : "element"}
                  type="button"
                  style={{
                    left: element.position.x * zoom,
                    top: element.position.y * zoom,
                    width: element.size.width * zoom,
                    height: element.size.height * zoom,
                    background: element.style?.backgroundColor || "#ffffff",
                    color: element.style?.color || "#111827",
                    borderRadius: (element.style?.borderRadius ?? 12) * zoom,
                  }}
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    setSelectedId(element.id);
                    setTool("select");
                    const bounds = event.currentTarget.parentElement?.getBoundingClientRect();
                    drag.current = {
                      id: element.id,
                      dx: event.clientX - (bounds?.left ?? 0) - element.position.x * zoom,
                      dy: event.clientY - (bounds?.top ?? 0) - element.position.y * zoom,
                    };
                    event.currentTarget.setPointerCapture(event.pointerId);
                  }}
                  onPointerMove={(event) => {
                    if (!drag.current || drag.current.id !== element.id) return;
                    const bounds = event.currentTarget.parentElement?.getBoundingClientRect();
                    const x = (event.clientX - (bounds?.left ?? 0) - drag.current.dx) / zoom;
                    const y = (event.clientY - (bounds?.top ?? 0) - drag.current.dy) / zoom;
                    updateElement(element.id, {
                      position: {
                        x: Math.round(Math.max(0, x)),
                        y: Math.round(Math.max(0, y)),
                      },
                    });
                  }}
                  onPointerUp={() => {
                    drag.current = null;
                  }}
                >
                  <em>{element.type}</em>
                  {linesOf(element).slice(0, 5).map((line, index) => (
                    <span key={`${element.id}-${index}`}>{line}</span>
                  ))}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <aside className="inspector">
          <div className="inspector-head">{selected ? selected.type : "Canvas"}</div>
          <div className="inspector-body">
            {slide ? (
              <label className="field">
                Slide title
                <input
                  value={slide.title}
                  onChange={(event) => updateSlide({ title: event.target.value })}
                />
              </label>
            ) : null}
            {selected ? (
              <Inspector
                element={selected}
                onChange={(patch) => updateElement(selected.id, patch)}
                onDelete={() => {
                  if (!slide) return;
                  updateSlide({ elements: slide.elements.filter((element) => element.id !== selected.id) });
                  setSelectedId(null);
                }}
              />
            ) : (
              <p className="status">Select a layer, or pick a tool to drop it on the canvas.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Inspector({
  element,
  onChange,
  onDelete,
}: {
  element: SlideElement;
  onChange: (patch: Partial<SlideElement>) => void;
  onDelete: () => void;
}) {
  const record = contentRecord(element.content);
  const key = textKeyOf(element.content);
  const text = key && record ? String(record[key]) : typeof element.content === "string" ? element.content : "";

  return (
    <>
      {key || typeof element.content === "string" ? (
        <label className="field">
          Content
          <textarea
            value={text}
            onChange={(event) => {
              if (typeof element.content === "string") {
                onChange({ content: event.target.value });
                return;
              }
              if (!record || !key) return;
              onChange({ content: { ...record, [key]: event.target.value } });
            }}
          />
        </label>
      ) : null}
      <div className="grid-2">
        <label className="field">
          X
          <input
            type="number"
            value={element.position.x}
            onChange={(event) => onChange({ position: { ...element.position, x: Number(event.target.value) } })}
          />
        </label>
        <label className="field">
          Y
          <input
            type="number"
            value={element.position.y}
            onChange={(event) => onChange({ position: { ...element.position, y: Number(event.target.value) } })}
          />
        </label>
        <label className="field">
          W
          <input
            type="number"
            value={element.size.width}
            onChange={(event) => onChange({ size: { ...element.size, width: Number(event.target.value) } })}
          />
        </label>
        <label className="field">
          H
          <input
            type="number"
            value={element.size.height}
            onChange={(event) => onChange({ size: { ...element.size, height: Number(event.target.value) } })}
          />
        </label>
      </div>
      <button className="ghost" type="button" onClick={onDelete}>Delete layer</button>
    </>
  );
}

function connectionLost(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  return message.includes("Connection lost") || message.includes("in flight");
}

function authMessage(err: unknown) {
  const message = err instanceof Error ? err.message : "Could not sign in.";
  if (message.includes("Invalid password")) return "Use at least 8 characters.";
  if (message.includes("Invalid credentials")) return "That email or password does not match.";
  if (connectionLost(err)) return "The account server dropped the request. Try again, or open the studio without an account.";
  return message;
}

async function signInOverHttp(params: Record<string, string>) {
  const client = new ConvexHttpClient(CONVEX_URL);
  const result = (await client.action(anyApi.auth.signIn, {
    provider: "password",
    params,
  })) as { tokens?: { token: string; refreshToken: string } | null };
  const tokens = result?.tokens;
  if (!tokens?.token || !tokens.refreshToken) {
    throw new Error("Could not sign in.");
  }
  const namespace = CONVEX_URL.replace(/[^a-zA-Z0-9]/g, "");
  window.localStorage.setItem(`__convexAuthJWT_${namespace}`, tokens.token);
  window.localStorage.setItem(`__convexAuthRefreshToken_${namespace}`, tokens.refreshToken);
  window.location.reload();
}
