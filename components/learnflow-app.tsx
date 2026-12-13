"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";
import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { licenseMessage, MEMBERSHIP_URL } from "@/lib/gumroad";
import { clearLicenseCache, deviceLabel, readDeviceId, readLicenseCache, writeLicenseCache, type SeatView } from "@/lib/license-store";
import { freeLine, isOffer, learnerUrl, needsLicense, OFFER_LABEL, selectedOffer, slotKind } from "@/lib/offers";
import { loadTrialProjects, writeTrialProjects } from "@/lib/trial";
import {
  blankProject,
  canvasOf,
  contentRecord,
  labelOf,
  parseProject,
  touch,
  type OfferKind,
  type ProjectFile,
  type Slide,
  type SlideElement,
} from "@/lib/model";
import { LIBRARY_SECTIONS } from "@/lib/library";
import { STARTER_TEMPLATES, TEMPLATE_CATEGORIES } from "@/lib/templates";
import { createElement, RESIZE_HANDLES, resizeFromHandle, type ResizeHandle, type ToolId } from "@/lib/tools";
import { CardFace, CardInspector } from "@/components/card-view";
import { CloudResults, TrialResults } from "@/components/results-view";
import { ProjectSettingsView } from "@/components/project-settings";
import { uploadMedia } from "@/lib/media";

type SaveState = "idle" | "saving" | "saved" | "error";

export function LearnflowApp() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [trial, setTrial] = useState(false);

  if (isLoading) return <div className="loading">Opening LearnFlow…</div>;
  if (isAuthenticated) return <CloudWorkspace />;
  if (trial) return <TrialWorkspace onLeave={() => setTrial(false)} />;
  return <AuthScreen onTrial={() => setTrial(true)} />;
}

type AuthMode = "signIn" | "signUp" | "reset" | "resetCode";

function AuthScreen({ onTrial }: { onTrial: () => void }) {
  const { signIn } = useAuthActions();
  const [mode, setMode] = useState<AuthMode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setPending(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if ((mode === "signUp" || mode === "resetCode") && password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (mode === "resetCode" && password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setPending(true);
    try {
      const result = await signIn("password", authParams(mode, { email, password, name, code }));
      if (mode === "reset") {
        setNotice(`We sent an 8-digit code to ${email.trim()}. It expires in 15 minutes.`);
        setMode("resetCode");
        setPending(false);
        return;
      }
      if (result?.signingIn === false) {
        setError(mode === "resetCode" ? "That code did not reset the password. Request a new one." : "Could not sign in with that email and password.");
        setPending(false);
      }
    } catch (err) {
      setError(authMessage(err, mode));
      setPending(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="mark">L</div>
        <h1>LearnFlow</h1>
        <p>A free account publishes 2 lessons, 2 exams, and 2 trainings as links a class can open. A membership license removes that limit.</p>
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
          {mode !== "resetCode" ? (
            <label className="field">
              Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
          ) : (
            <p className="notice">{notice ?? `Enter the code sent to ${email.trim()}.`}</p>
          )}
          {mode === "resetCode" ? (
            <label className="field">
              Code
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 8))}
                required
              />
            </label>
          ) : null}
          {mode !== "reset" ? (
            <label className="field">
              {mode === "resetCode" ? "New password" : "Password"}
              <input
                type="password"
                value={password}
                minLength={mode === "signIn" ? undefined : 8}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
          ) : null}
          {mode === "resetCode" ? (
            <label className="field">
              Confirm password
              <input
                type="password"
                value={confirm}
                minLength={8}
                onChange={(event) => setConfirm(event.target.value)}
                required
              />
            </label>
          ) : null}
          {notice && mode !== "resetCode" ? <p className="notice">{notice}</p> : null}
          {error ? <div className="error">{error}</div> : null}
          <button className="ghost" type="submit" disabled={pending}>
            {pending ? "Please wait…" : mode === "signIn" ? "Sign in" : mode === "signUp" ? "Create account" : mode === "reset" ? "Send reset code" : "Update password"}
          </button>
          {mode === "signIn" ? (
            <button className="quiet" type="button" onClick={() => switchMode("reset")}>
              Forgot password?
            </button>
          ) : null}
          {mode === "signIn" || mode === "signUp" ? (
            <button
              className="quiet"
              type="button"
              onClick={() => switchMode(mode === "signIn" ? "signUp" : "signIn")}
            >
              {mode === "signIn" ? "Need an account? Sign up" : "Already have an account? Sign in"}
            </button>
          ) : (
            <button className="quiet" type="button" onClick={() => switchMode("signIn")}>
              Back to sign in
            </button>
          )}
          {mode === "resetCode" ? (
            <button className="quiet" type="button" onClick={() => switchMode("reset")}>
              Send a new code
            </button>
          ) : null}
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
        window.open(learnerUrl(project.id), "_blank", "noopener");
      }}
      leave={() => void signOut()}
      ResultsView={CloudResults}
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
        throw new Error("A learner link needs a free account. That account can publish 2 lessons, 2 exams, and 2 trainings. Sign in, then publish.");
      }}
      leave={onLeave}
      ResultsView={TrialResults}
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
  ResultsView,
}: {
  trial: boolean;
  projects: ProjectFile[];
  upsert: (project: ProjectFile) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  publishProject: (project: ProjectFile) => Promise<void>;
  leave: () => void;
  ResultsView: typeof CloudResults;
}) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [statsId, setStatsId] = useState<string | null>(null);
  const [templateCategory, setTemplateCategory] = useState("All");
  const [local, setLocal] = useState<ProjectFile | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [licenseStatus, setLicenseStatus] = useState<"unknown" | "checking" | "free" | "active">("unknown");
  const [licenseOpen, setLicenseOpen] = useState(false);

  useEffect(() => {
    const cache = readLicenseCache();
    if (!cache?.key) {
      setLicenseStatus("free");
      return;
    }
    if (Date.now() - cache.okAt < 12 * 60 * 60 * 1000) {
      setLicenseStatus("active");
      return;
    }
    let cancelled = false;
    setLicenseStatus("checking");
    void confirmLicense(cache.key).then((result) => {
      if (!cancelled) setLicenseStatus(result.activated ? "active" : "free");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = projects.filter((project) =>
    project.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const openProject = (project: ProjectFile) => {
    setLocal(structuredClone(project));
    setOpenId(project.id);
    setSaveState("idle");
    setError(null);
  };

  const createProject = async (seed?: ProjectFile) => {
    let project = seed;
    if (!project) {
      const name = window.prompt("Project name", "Untitled lesson");
      if (!name) return;
      project = blankProject(name);
    }
    setError(null);
    try {
      await upsert(project);
      openProject(project);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the project.");
    }
  };

  const statsProject = statsId ? projects.find((item) => item.id === statsId) ?? (local?.id === statsId ? local : null) : null;
  if (statsProject) {
    return <ResultsView project={statsProject} onBack={() => setStatsId(null)} />;
  }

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
    setSaveState("saving");
    setError(null);
    const block = needsLicense(projects, local);
    let freeSlot = local.freeSlot;
    if (block) {
      const result = await confirmLicense(readLicenseCache()?.key ?? "");
      setLicenseStatus(result.activated ? "active" : "free");
      if (!result.activated) {
        setSaveState("idle");
        setError(result.reason === "seats" ? licenseMessage("seats") : block);
        setLicenseOpen(true);
        return;
      }
      if (freeSlot !== true) freeSlot = false;
    } else if (freeSlot !== false) {
      freeSlot = true;
    }
    const kind = selectedOffer(local);
    const next = {
      ...touch(local),
      offer: kind,
      freeSlot,
      publishedOffer: isOffer(local.publishedOffer) ? local.publishedOffer : kind,
      status: "published",
      publishedAt: new Date().toISOString(),
      publishedUrl: learnerUrl(local.id),
    };
    try {
      await publishProject(next);
      setLocal(next);
      setSaveState("saved");
    } catch (err) {
      setSaveState("error");
      setError(err instanceof Error ? err.message : "Could not publish.");
    }
  };

  const accessLine = licenseStatus === "active"
    ? "Membership active on this system."
    : licenseStatus === "checking"
      ? "Checking the membership…"
      : freeLine(projects);

  const licenseDialog = licenseOpen ? (
    <LicenseDialog
      onClose={() => setLicenseOpen(false)}
      onActive={() => setLicenseStatus("active")}
      onClear={() => setLicenseStatus("free")}
    />
  ) : null;

  if (!openId || !local) {
    return (
      <div className="home">
        <header className="topbar home-bar">
          <div className="mark">L</div>
          <div className="word">LearnFlow</div>
          <div className="spacer" />
          <button className="quiet" type="button" onClick={() => setLicenseOpen(true)}>
            {licenseStatus === "active" ? "License" : "Enter license"}
          </button>
          <button className="quiet" type="button" onClick={leave}>{trial ? "Leave trial" : "Sign out"}</button>
        </header>
        <div className="trial-banner">{trial
          ? "Saved in this browser. Sign in to publish 2 lessons, 2 exams, and 2 trainings as learner links."
          : accessLine}</div>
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
              <span>{trial ? "Starts on a wide canvas and stays in this browser." : "Starts as a lesson. Mark it as an exam or a training before you publish."}</span>
            </button>
            {visible.map((project) => (
              <article className="project-card" key={project.id}>
                <strong>{project.name}</strong>
                <small>{OFFER_LABEL[slotKind(project)]} · {project.slides?.length ?? 0} slides · {project.status ?? "draft"}</small>
                <div className="card-actions">
                  <button className="solid" type="button" onClick={() => openProject(project)}>Open</button>
                  <button className="ghost" type="button" onClick={() => setStatsId(project.id)}>Results</button>
                  {project.status === "published" ? (
                    <button className="ghost" type="button" onClick={() => void navigator.clipboard.writeText(learnerUrl(project.id))}>
                      Copy link
                    </button>
                  ) : null}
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
          <h2 className="section-title">Ready-made templates</h2>
          <div className="chips">
            {TEMPLATE_CATEGORIES.map((category) => (
              <button
                key={category}
                className={templateCategory === category ? "chip on" : "chip"}
                type="button"
                onClick={() => setTemplateCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="cards">
            {STARTER_TEMPLATES.filter((item) => templateCategory === "All" || item.category === templateCategory).map((item) => (
              <button
                key={item.id}
                className="template-card"
                type="button"
                onClick={() => void createProject(item.build())}
              >
                <span className="template-emoji">{item.emoji}</span>
                <strong>{item.name}</strong>
                <small>{item.slides} slides · {item.category}</small>
                <span>{item.description}</span>
              </button>
            ))}
          </div>
        </main>
        {licenseDialog}
      </div>
    );
  }

  return (
    <>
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
      onResults={() => setStatsId(local.id)}
      accessLine={accessLine}
      licensed={licenseStatus === "active"}
      onOpenLicense={() => setLicenseOpen(true)}
    />
    {licenseDialog}
    </>
  );
}

function LicenseDialog({
  onClose,
  onActive,
  onClear,
}: {
  onClose: () => void;
  onActive: () => void;
  onClear: () => void;
}) {
  const cached = readLicenseCache();
  const [key, setKey] = useState(cached?.key ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [calm, setCalm] = useState(false);
  const [pending, setPending] = useState(false);
  const [seats, setSeats] = useState<SeatView[]>([]);
  const [activeHere, setActiveHere] = useState(false);
  const onActiveRef = useRef(onActive);
  onActiveRef.current = onActive;

  useEffect(() => {
    const stored = readLicenseCache();
    if (!stored?.key) return;
    let cancelled = false;
    setPending(true);
    void confirmLicense(stored.key).then((result) => {
      if (cancelled) return;
      setPending(false);
      setSeats(result.seats);
      setActiveHere(result.activated);
      if (result.activated) onActiveRef.current();
      else if (result.reason) {
        setCalm(false);
        setMessage(licenseMessage(result.reason));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const result = await confirmLicense(key);
    setPending(false);
    setSeats(result.seats);
    setActiveHere(result.activated);
    if (result.activated) {
      onActive();
      onClose();
      return;
    }
    setCalm(false);
    setMessage(licenseMessage(result.reason));
  };

  const deactivate = async () => {
    setPending(true);
    setMessage(null);
    const result = await confirmLicense(key, "deactivate");
    setPending(false);
    if (result.deactivated) {
      setActiveHere(false);
      setSeats([]);
      onClear();
      setCalm(true);
      setMessage("This system is deactivated. Activate the membership on the other system.");
      return;
    }
    setCalm(false);
    setMessage(licenseMessage(result.reason));
  };

  const releaseOther = async (seatId: string) => {
    setPending(true);
    setMessage(null);
    const released = await confirmLicense(key, "release", seatId);
    if (!released.released) {
      setPending(false);
      setSeats(released.seats);
      setCalm(false);
      setMessage(licenseMessage(released.reason || "invalid"));
      return;
    }
    const result = await confirmLicense(key);
    setPending(false);
    setSeats(result.seats);
    setActiveHere(result.activated);
    if (result.activated) {
      onActive();
      setCalm(true);
      setMessage("That system is deactivated, and this one is active.");
      return;
    }
    setCalm(false);
    setMessage(licenseMessage(result.reason));
  };

  return (
    <div className="license-root">
      <form className="license-card" onSubmit={(event) => void submit(event)}>
        <h2>Membership license</h2>
        <p>Paste the license key from the LearnFlow membership on Gumroad. One membership stays active on 2 systems. Deactivate this one when you want to use another. A free account can already publish 2 lessons, 2 exams, and 2 trainings.</p>
        <label className="field">
          License key
          <input
            value={key}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setKey(event.target.value)}
            required
          />
        </label>
        {activeHere ? <p>This system is activated.</p> : null}
        {seats.length ? (
          <ul className="seat-list">
            {seats.map((seat) => (
              <li className="seat-row" key={seat.id}>
                <div>
                  <strong>{seat.label}</strong>
                  <span>{seat.current ? "This system" : "Another system"} · {seatWhen(seat.activatedAt)}</span>
                </div>
                {seat.current ? null : (
                  <button className="quiet" type="button" disabled={pending} onClick={() => void releaseOther(seat.id)}>Deactivate</button>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        {message ? <div className={calm ? "status" : "error"}>{message}</div> : null}
        <div className="card-actions">
          <button className="solid" type="submit" disabled={pending}>{pending ? "Checking…" : "Check license"}</button>
          {activeHere ? <button className="ghost" type="button" disabled={pending} onClick={() => void deactivate()}>Deactivate this system</button> : null}
          <a className="ghost license-buy" href={MEMBERSHIP_URL} target="_blank" rel="noopener noreferrer">Get the membership</a>
          <button className="quiet" type="button" onClick={onClose}>Close</button>
        </div>
      </form>
    </div>
  );
}

function seatWhen(ms: number) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(ms);
}

type LicenseResult = {
  ok: boolean;
  reason: string;
  seats: SeatView[];
  activated: boolean;
  deactivated: boolean;
  released: boolean;
};

async function confirmLicense(key: string, action: "activate" | "deactivate" | "release" = "activate", seatId?: string): Promise<LicenseResult> {
  const empty = (reason: string): LicenseResult => ({ ok: false, reason, seats: [], activated: false, deactivated: false, released: false });
  const trimmed = key.trim();
  if (trimmed.length < 8) return empty("invalid");
  try {
    const response = await fetch("/api/license", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ licenseKey: trimmed, deviceId: readDeviceId(), label: deviceLabel(), action, seatId }),
    });
    const body = (await response.json()) as {
      ok?: boolean;
      reason?: string;
      seats?: SeatView[];
      activated?: boolean;
      deactivated?: boolean;
      released?: boolean;
    };
    const seats = Array.isArray(body.seats) ? body.seats : [];
    if (body.deactivated) {
      clearLicenseCache();
      return { ok: true, reason: "", seats, activated: false, deactivated: true, released: false };
    }
    if (body.released) {
      return { ok: true, reason: "", seats, activated: false, deactivated: false, released: true };
    }
    if (body.activated) {
      writeLicenseCache(trimmed);
      return { ok: true, reason: "", seats, activated: true, deactivated: false, released: false };
    }
    const reason = body.reason || "invalid";
    if (reason === "unavailable" || response.status === 503 || response.status === 429) {
      const cache = readLicenseCache();
      if (action === "activate" && cache && cache.key === trimmed && Date.now() - cache.okAt < 24 * 60 * 60 * 1000) {
        return { ok: true, reason: "", seats, activated: true, deactivated: false, released: false };
      }
      return { ...empty("unavailable"), seats };
    }
    if (reason !== "seats" && action === "activate") clearLicenseCache();
    return { ok: false, reason, seats, activated: false, deactivated: false, released: false };
  } catch {
    const cache = readLicenseCache();
    if (action === "activate" && cache && cache.key === trimmed && Date.now() - cache.okAt < 24 * 60 * 60 * 1000) {
      return { ok: true, reason: "", seats: [], activated: true, deactivated: false, released: false };
    }
    return empty("unavailable");
  }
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
  onResults,
  accessLine,
  licensed,
  onOpenLicense,
}: {
  project: ProjectFile;
  trial: boolean;
  saveState: SaveState;
  error: string | null;
  onChange: (project: ProjectFile) => void;
  onSave: () => void;
  onPublish: () => void;
  onBack: () => void;
  onResults: () => void;
  accessLine: string;
  licensed: boolean;
  onOpenLicense: () => void;
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [tool, setTool] = useState<ToolId>("select");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.6);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cardMenu, setCardMenu] = useState<string | null>(null);
  const gearRef = useRef<HTMLButtonElement | null>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const resize = useRef<{
    id: string;
    handle: ResizeHandle;
    startX: number;
    startY: number;
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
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

  const duplicateSlide = () => {
    if (!slide) return;
    const copy = structuredClone(slide);
    copy.id = crypto.randomUUID();
    copy.title = `${slide.title || "Slide"} copy`;
    copy.elements = copy.elements.map((element) => ({ ...element, id: crypto.randomUUID() }));
    const slides = [...project.slides];
    slides.splice(slideIndex + 1, 0, copy);
    updateSlides(slides);
    setSlideIndex(slideIndex + 1);
    setSelectedId(null);
  };

  const removeSlide = () => {
    if (project.slides.length < 2) return;
    const slides = project.slides.filter((_, index) => index !== slideIndex);
    updateSlides(slides);
    setSlideIndex(Math.max(0, slideIndex - 1));
    setSelectedId(null);
  };

  const placeTool = (type: string) => {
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
          {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Not saved" : project.status === "published" ? "Published" : "Draft"}
        </span>
        <select
          className="offer-select"
          aria-label="What this link is"
          value={slotKind(project)}
          disabled={project.status === "published"}
          onChange={(event) => onChange({ ...project, offer: event.target.value as OfferKind })}
        >
          <option value="lesson">Lesson</option>
          <option value="exam">Exam</option>
          <option value="training">Training</option>
        </select>
        <div className="spacer" />
        <button className="quiet" type="button" onClick={onOpenLicense}>{licensed ? "License" : "Enter license"}</button>
        <button className="ghost" type="button" onClick={() => setZoom((value) => Math.max(0.25, value - 0.1))}>−</button>
        <span className="status">{Math.round(zoom * 100)}%</span>
        <button className="ghost" type="button" onClick={() => setZoom((value) => Math.min(1.6, value + 0.1))}>+</button>
        <button className="ghost" type="button" onClick={onSave}>Save</button>
        <button className="ghost" type="button" onClick={() => setSettingsOpen((open) => !open)}>Settings</button>
        <button className="ghost" type="button" onClick={onResults}>Results</button>
        <button className="solid" type="button" onClick={onPublish}>Publish</button>
      </header>
      <div className="trial-banner">{accessLine}</div>
      {project.status === "published" ? (
        <div className="link-bar">
          <span>Learner link</span>
          <input readOnly value={learnerUrl(project.id)} />
          <button className="ghost" type="button" onClick={() => void navigator.clipboard.writeText(learnerUrl(project.id))}>Copy</button>
          <a className="ghost" href={learnerUrl(project.id)} target="_blank" rel="noreferrer">Open</a>
        </div>
      ) : null}
      {error ? <div className="error" style={{ padding: "6px 12px" }}>{error}</div> : null}
      <div className="workspace">
        <aside className="library" aria-label="Components">
          <div className="side-head">Components</div>
          <div className="library-scroll">
            {LIBRARY_SECTIONS.map((section) => (
              <section key={section.id}>
                <h3>{section.title}</h3>
                <p>{section.subtitle}</p>
                {section.components.map((item) => (
                  <button
                    key={item.id}
                    className="library-item"
                    type="button"
                    onClick={() => {
                      setTool(item.id as ToolId);
                      placeTool(item.id);
                    }}
                  >
                    <span>{item.icon}</span>
                    <strong>{item.label}</strong>
                  </button>
                ))}
              </section>
            ))}
          </div>
          <div className="library-foot">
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
          </div>
        </aside>
        <div className="stage">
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
                <div
                  key={element.id}
                  className={element.id === selectedId ? "element selected" : "element"}
                  style={{
                    left: element.position.x * zoom,
                    top: element.position.y * zoom,
                    width: element.size.width * zoom,
                    height: element.size.height * zoom,
                  }}
                  onPointerDown={(event) => {
                    const target = event.target as HTMLElement;
                    if (target.closest(".handle, .inline, .card-gear, .card-pop")) return;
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
                    if (resize.current) return;
                    if (!drag.current || drag.current.id !== element.id) return;
                    const bounds = event.currentTarget.parentElement?.getBoundingClientRect();
                    const x = (event.clientX - (bounds?.left ?? 0) - drag.current.dx) / zoom;
                    const y = (event.clientY - (bounds?.top ?? 0) - drag.current.dy) / zoom;
                    updateElement(element.id, {
                      position: {
                        x: Math.round(Math.max(0, Math.min(x, canvas.width - element.size.width))),
                        y: Math.round(Math.max(0, Math.min(y, canvas.height - element.size.height))),
                      },
                    });
                  }}
                  onPointerUp={() => {
                    drag.current = null;
                  }}
                >
                  <div
                    className="face-scale"
                    style={{
                      width: element.size.width,
                      height: element.size.height,
                      transform: `scale(${zoom})`,
                      background: element.style?.backgroundColor || "#ffffff",
                      borderRadius: element.style?.borderRadius ?? 16,
                      color: element.style?.color || "#111827",
                    }}
                  >
                    <CardFace
                      element={element}
                      editing={element.id === selectedId}
                      onPatch={(patch) => updateElement(element.id, { content: { ...(contentRecord(element.content) ?? {}), ...patch } })}
                    />
                  </div>
                  {element.id === selectedId ? (
                    <button
                      ref={gearRef}
                      className="card-gear"
                      type="button"
                      title="Card settings"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.stopPropagation();
                        setCardMenu((current) => current === element.id ? null : element.id);
                      }}
                    >
                      ···
                    </button>
                  ) : null}
                  {element.id === selectedId && cardMenu === element.id ? (
                    <AnchoredCardMenu anchor={gearRef.current}>
                      <CardInspector
                        element={element}
                        onChange={(patch) => updateElement(element.id, patch)}
                        onDelete={() => {
                          if (!slide) return;
                          updateSlide({ elements: slide.elements.filter((item) => item.id !== element.id) });
                          setSelectedId(null);
                          setCardMenu(null);
                        }}
                      />
                    </AnchoredCardMenu>
                  ) : null}
                  {element.id === selectedId
                    ? RESIZE_HANDLES.map((handle) => (
                        <span
                          key={handle}
                          className={`handle handle-${handle}`}
                          onPointerDown={(event) => {
                            event.stopPropagation();
                            event.preventDefault();
                            setSelectedId(element.id);
                            setTool("select");
                            resize.current = {
                              id: element.id,
                              handle,
                              startX: event.clientX,
                              startY: event.clientY,
                              x: element.position.x,
                              y: element.position.y,
                              w: element.size.width,
                              h: element.size.height,
                            };
                            event.currentTarget.setPointerCapture(event.pointerId);
                          }}
                          onPointerMove={(event) => {
                            const session = resize.current;
                            if (!session || session.id !== element.id) return;
                            const next = resizeFromHandle(
                              session,
                              session.handle,
                              (event.clientX - session.startX) / zoom,
                              (event.clientY - session.startY) / zoom,
                              canvas,
                            );
                            updateElement(session.id, next);
                          }}
                          onPointerUp={() => {
                            resize.current = null;
                          }}
                        />
                      ))
                    : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div className="page-strip" aria-label="Pages">
          {project.slides.map((item, index) => {
            const page = canvasOf(item);
            const scale = 112 / page.width;
            return (
              <button
                key={item.id}
                className={index === slideIndex ? "page-card on" : "page-card"}
                type="button"
                onClick={() => {
                  setSlideIndex(index);
                  setSelectedId(null);
                  setCardMenu(null);
                }}
              >
                <span
                  className="page-preview"
                  style={{ width: page.width * scale, height: page.height * scale }}
                >
                  <span
                    className="page-scale"
                    style={{
                      width: page.width,
                      height: page.height,
                      transform: `scale(${scale})`,
                      background: item.backgroundColor || "#ffffff",
                      backgroundImage: item.backgroundImage ? `url(${item.backgroundImage})` : undefined,
                    }}
                  >
                    {item.elements.slice(0, 8).map((element) => (
                      <span
                        key={element.id}
                        className="page-layer"
                        style={{
                          left: element.position.x,
                          top: element.position.y,
                          width: element.size.width,
                          height: element.size.height,
                        }}
                      >
                        <CardFace element={element} />
                      </span>
                    ))}
                  </span>
                </span>
                <span className="page-label">{index + 1}</span>
              </button>
            );
          })}
          <div className="page-tools">
            <button className="ghost" type="button" onClick={addSlide}>Add page</button>
            <button className="ghost" type="button" onClick={duplicateSlide}>Duplicate</button>
            <button className="ghost" type="button" onClick={removeSlide} disabled={project.slides.length < 2}>Delete</button>
          </div>
        </div>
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
              <CardInspector
                element={selected}
                onChange={(patch) => updateElement(selected.id, patch)}
                onDelete={() => {
                  if (!slide) return;
                  updateSlide({ elements: slide.elements.filter((element) => element.id !== selected.id) });
                  setSelectedId(null);
                }}
              />
            ) : slide ? (
              <SlideInspector
                slide={slide}
                canvas={canvas}
                onChange={updateSlide}
              />
            ) : (
              <p className="status">Select a card on the canvas to edit its content, colors, and size here.</p>
            )}
          </div>
        </aside>
      </div>
      {settingsOpen ? (
        <div className="flyout-root">
          <button className="flyout-backdrop" type="button" aria-label="Close settings" onClick={() => setSettingsOpen(false)} />
          <aside className="flyout" aria-label="Project settings">
            <ProjectSettingsView project={project} onChange={onChange} onBack={() => setSettingsOpen(false)} />
          </aside>
        </div>
      ) : null}
    </div>
  );
}

function SlideInspector({
  slide,
  canvas,
  onChange,
}: {
  slide: Slide;
  canvas: { width: number; height: number };
  onChange: (patch: Partial<Slide>) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <p className="kind">Slide</p>
      <label className="field">
        Slide type
        <select value={slide.type} onChange={(event) => onChange({ type: event.target.value })}>
          <option value="lesson">Lesson</option>
          <option value="quiz">Quiz</option>
          <option value="result">Result</option>
        </select>
      </label>
      <label className="field">
        Background
        <input type="color" value={slide.backgroundColor || "#ffffff"} onChange={(event) => onChange({ backgroundColor: event.target.value })} />
      </label>
      <div className="field">
        Background photo
        {slide.backgroundImage ? <img className="media-preview" src={slide.backgroundImage} alt="" /> : null}
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setBusy(true);
            setError(null);
            try {
              onChange({ backgroundImage: await uploadMedia(file, "backgrounds") });
            } catch (err) {
              setError(err instanceof Error ? err.message : "Could not upload that photo.");
            } finally {
              setBusy(false);
            }
          }}
        />
        {slide.backgroundImage ? (
          <button className="ghost" type="button" onClick={() => onChange({ backgroundImage: "" })}>Remove photo</button>
        ) : null}
        <small>{busy ? "Uploading…" : "Upload from this computer."}</small>
        {error ? <span className="error">{error}</span> : null}
      </div>
      <div className="grid-2">
        <label className="field">
          Canvas W
          <input
            type="number"
            value={canvas.width}
            onChange={(event) => onChange({ settings: { ...slide.settings, previewCanvasWidth: Number(event.target.value) || canvas.width } })}
          />
        </label>
        <label className="field">
          Canvas H
          <input
            type="number"
            value={canvas.height}
            onChange={(event) => onChange({ settings: { ...slide.settings, previewCanvasHeight: Number(event.target.value) || canvas.height } })}
          />
        </label>
      </div>
      <p className="status">Select a card to edit its content. Player chrome, quiz rules, and theme are in Settings.</p>
    </>
  );
}

function authParams(
  mode: AuthMode,
  fields: { email: string; password: string; name: string; code: string },
): Record<string, string> {
  const email = fields.email.trim();
  if (mode === "signUp") return { email, password: fields.password, name: fields.name, flow: "signUp" };
  if (mode === "reset") return { email, flow: "reset" };
  if (mode === "resetCode") {
    return { email, code: fields.code, newPassword: fields.password, flow: "reset-verification" };
  }
  return { email, password: fields.password, flow: "signIn" };
}

function AnchoredCardMenu({ anchor, children }: { anchor: HTMLElement | null; children: ReactNode }) {
  const [box, setBox] = useState({ top: 80, left: 80 });
  useEffect(() => {
    if (!anchor) return;
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const width = 260;
      const gap = 10;
      const roomOnRight = rect.right + gap + width <= window.innerWidth - 8;
      const left = roomOnRight ? rect.right + gap : Math.max(8, rect.left - gap - width);
      const top = Math.max(56, Math.min(rect.top, window.innerHeight - 160));
      setBox({ top, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor]);
  if (!anchor || typeof document === "undefined") return null;
  return createPortal(
    <div className="card-pop" style={{ top: box.top, left: box.left }} onPointerDown={(event) => event.stopPropagation()}>
      {children}
    </div>,
    document.body,
  );
}

function authMessage(err: unknown, mode: AuthMode) {
  const data = err && typeof err === "object" && "data" in err ? (err as { data?: unknown }).data : undefined;
  const raw = typeof data === "string" ? data : err instanceof Error ? err.message : "Could not sign in.";
  if (/already exists/i.test(raw)) return "This email already has an account. Sign in, or reset the password.";
  if (/Incorrect password|Invalid credentials/i.test(raw)) return "That email or password does not match.";
  if (/No account/i.test(raw)) return "No account for this email. Create one, or check the address.";
  if (/Invalid password|at least 8/i.test(raw)) return "Use at least 8 characters.";
  if (/Invalid code|Could not verify/i.test(raw)) return "That code is invalid or expired. Request a new one.";
  if (/Connection lost|in flight/i.test(raw)) {
    if (mode === "signUp") {
      return "The account server dropped the connection, so it did not confirm the account. If this email is already registered, reset the password. Otherwise try again.";
    }
    return "The account server dropped the connection before it could answer. Try again.";
  }
  const plain = raw.match(/Uncaught (?:ConvexError|Error):\s*(.+)/);
  if (plain) return plain[1].replace(/\s+Called by client.*/, "");
  if (raw.length > 240) return "Could not finish that request. Try again.";
  return raw;
}
