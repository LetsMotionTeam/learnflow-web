"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { anyApi } from "convex/server";
import type { ProjectFile } from "@/lib/model";

type AnswerRow = {
  slideId: string;
  questionId: string;
  question: string;
  answer: string;
  correct: boolean | null;
};

type Attempt = {
  id: string;
  name: string;
  email: string;
  startedAt: number | null;
  completedAt: number | null;
  durationSeconds: number;
  attemptNumber: number;
  outcome: string;
  score: number | null;
  correct: number;
  totalQuestions: number;
  viewedSlides: string[];
  answers: AnswerRow[];
  dwell: Record<string, number>;
  visits: Record<string, number>;
  clicks: number;
  idleSeconds: number;
  avgAnswerTries: number;
  answerTries: Record<string, number>;
};

type CloudRow = {
  _id: string;
  completedAt?: number;
  startedAt?: number;
  durationSeconds?: number;
  attemptNumber?: number;
  response?: Record<string, unknown>;
};

export function CloudResults({ project, onBack }: { project: ProjectFile; onBack: () => void }) {
  const rows = useQuery(anyApi.learnerResponses.listByExternalProjectId, {
    externalProjectId: project.id,
  }) as CloudRow[] | undefined;
  const attempts = useMemo(() => (rows ?? []).map(normalizeAttempt), [rows]);
  return <Dashboard project={project} onBack={onBack} loading={rows === undefined} attempts={attempts} signedIn />;
}

export function TrialResults({ project, onBack }: { project: ProjectFile; onBack: () => void }) {
  return <Dashboard project={project} onBack={onBack} loading={false} attempts={[]} signedIn={false} />;
}

function Dashboard({
  project,
  onBack,
  loading,
  attempts,
  signedIn,
}: {
  project: ProjectFile;
  onBack: () => void;
  loading: boolean;
  attempts: Attempt[];
  signedIn: boolean;
}) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const summary = useMemo(() => summarize(project, attempts), [project, attempts]);
  const visible = attempts.filter((attempt) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return attempt.name.toLowerCase().includes(q) || attempt.email.toLowerCase().includes(q);
  });
  const open = attempts.find((attempt) => attempt.id === openId) ?? null;
  const base = fileBase(project.name);

  return (
    <div className="home results-page">
      <header className="topbar home-bar">
        <button className="quiet" type="button" onClick={open ? () => setOpenId(null) : onBack}>
          {open ? "All results" : "Projects"}
        </button>
        <div className="word">{project.name}</div>
        <span className="status">{open ? open.name : "Results"}</span>
        <div className="spacer" />
        <button className="ghost" type="button" disabled={!attempts.length} onClick={() => downloadClassCsv(project, attempts, base)}>CSV</button>
        <button className="ghost" type="button" disabled={!attempts.length} onClick={() => downloadAnswersCsv(project, attempts, base)}>Answers</button>
        <button className="ghost" type="button" disabled={!attempts.length} onClick={() => downloadJson(attempts, base)}>JSON</button>
        <button className="ghost" type="button" disabled={!attempts.length} onClick={() => downloadSummaryPng(project.name, summary, base)}>PNG</button>
      </header>
      <main className="home-body">
        {!signedIn ? <p className="status">Sign in, publish, and let a learner finish. Their score, answers, and time show up here.</p> : null}
        {signedIn && project.status !== "published" && attempts.length === 0 ? (
          <p className="status">Publish this lesson so learners can send results here.</p>
        ) : null}
        {open ? (
          <LearnerPaper project={project} attempt={open} base={base} />
        ) : (
          <>
            <div className="dash-tools">
              <input className="search" placeholder="Search a learner" value={query} onChange={(event) => setQuery(event.target.value)} />
              <span className="status">{loading ? "Loading…" : `${summary.learners} learners · ${attempts.length} attempts`}</span>
            </div>
            <div className="stats">
              <Tile label="Learners" value={loading ? "…" : String(summary.learners)} />
              <Tile label="Attempts" value={loading ? "…" : String(attempts.length)} />
              <Tile label="Pass rate" value={loading ? "…" : pct(summary.passRate)} />
              <Tile label="Average score" value={loading ? "…" : summary.avgScore == null ? "—" : `${summary.avgScore}%`} />
              <Tile label="Question accuracy" value={loading ? "…" : pct(summary.accuracy)} />
              <Tile label="Average time" value={loading ? "…" : clock(summary.avgSeconds)} />
              <Tile label="Slides seen" value={loading ? "…" : summary.avgSlides.toFixed(1)} />
              <Tile label="Needs a follow-up" value={loading ? "…" : String(summary.followUp.length)} />
            </div>
            <div className="dash-grid">
              <section className="panel">
                <h3>Score bands</h3>
                <div className="bars">
                  {summary.bands.map((band) => (
                    <div className="bar-row" key={band.label}>
                      <span>{band.label}</span>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${band.share}%` }} /></div>
                      <span>{band.count}</span>
                    </div>
                  ))}
                </div>
              </section>
              <section className="panel">
                <h3>Outcomes</h3>
                <div className="bars">
                  {summary.outcomes.map((item) => (
                    <div className="bar-row" key={item.label}>
                      <span>{item.label}</span>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${item.share}%` }} /></div>
                      <span>{item.count}</span>
                    </div>
                  ))}
                </div>
                {summary.followUp.length ? (
                  <>
                    <h3 style={{ marginTop: 18 }}>Follow up</h3>
                    <ul className="answer-list">
                      {summary.followUp.map((attempt) => (
                        <li key={attempt.id}>
                          <button className="quiet" type="button" onClick={() => setOpenId(attempt.id)}>
                            {attempt.name} · {attempt.score == null ? "no score" : `${attempt.score}%`} · {attempt.outcome || "finished"}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : <p className="status">No one under 60%, and no failed attempts.</p>}
              </section>
            </div>
            <div className="stack">
              <section className="panel">
                <h3>Questions, hardest first</h3>
                {summary.questions.length === 0 ? <p className="status">No quiz answers yet.</p> : (
                  <table className="results">
                    <thead>
                      <tr><th>Question</th><th>Learners</th><th>Correct</th><th>Tries</th></tr>
                    </thead>
                    <tbody>
                      {summary.questions.map((question) => (
                        <tr key={question.id}>
                          <td>{question.prompt}</td>
                          <td>{question.learners}</td>
                          <td>{pct(question.correctRate)}</td>
                          <td>{question.avgTries.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
              <section className="panel">
                <h3>Pages</h3>
                {summary.slides.length === 0 ? <p className="status">No page timing yet.</p> : (
                  <table className="results">
                    <thead>
                      <tr><th>Page</th><th>Learners</th><th>Avg time</th><th>Visits</th></tr>
                    </thead>
                    <tbody>
                      {summary.slides.map((slide) => (
                        <tr key={slide.id}>
                          <td>{slide.title}</td>
                          <td>{slide.learners}</td>
                          <td>{clock(slide.avgSeconds)}</td>
                          <td>{slide.visits}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
              <section className="panel">
                <h3>Learners</h3>
                {loading ? <p className="status">Loading attempts…</p> : visible.length === 0 ? (
                  <p className="status">{attempts.length ? "No learner matches that search." : "No learner attempts yet."}</p>
                ) : (
                  <table className="results">
                    <thead>
                      <tr><th>When</th><th>Learner</th><th>Score</th><th>Outcome</th><th>Correct</th><th>Time</th><th>Try</th></tr>
                    </thead>
                    <tbody>
                      {visible.map((attempt) => (
                        <tr key={attempt.id} className="pick" onClick={() => setOpenId(attempt.id)}>
                          <td>{when(attempt.completedAt)}</td>
                          <td>{attempt.name}{attempt.email ? <><br /><span className="status">{attempt.email}</span></> : null}</td>
                          <td>{attempt.score == null ? "—" : `${attempt.score}%`}</td>
                          <td><Outcome outcome={attempt.outcome} /></td>
                          <td>{attempt.totalQuestions ? `${attempt.correct}/${attempt.totalQuestions}` : "—"}</td>
                          <td>{clock(attempt.durationSeconds)}</td>
                          <td>{attempt.attemptNumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function LearnerPaper({ project, attempt, base }: { project: ProjectFile; attempt: Attempt; base: string }) {
  const slides = slideRows(project, [attempt]);
  return (
    <div className="stack">
      <div className="stats">
        <Tile label="Score" value={attempt.score == null ? "—" : `${attempt.score}%`} />
        <Tile label="Outcome" value={attempt.outcome || "—"} />
        <Tile label="Correct" value={attempt.totalQuestions ? `${attempt.correct}/${attempt.totalQuestions}` : "—"} />
        <Tile label="Time" value={clock(attempt.durationSeconds)} />
        <Tile label="Idle" value={clock(attempt.idleSeconds)} />
        <Tile label="Clicks" value={String(attempt.clicks)} />
        <Tile label="Pages seen" value={String(attempt.viewedSlides.length)} />
        <Tile label="Attempt" value={String(attempt.attemptNumber)} />
      </div>
      <section className="panel">
        <h3>{attempt.name}{attempt.email ? ` · ${attempt.email}` : ""}</h3>
        <p className="status">Finished {when(attempt.completedAt)}. Started {when(attempt.startedAt)}.</p>
        <div className="dash-tools" style={{ marginTop: 12 }}>
          <button className="ghost" type="button" onClick={() => downloadClassCsv(project, [attempt], `${base}-learner`)}>CSV</button>
          <button className="ghost" type="button" onClick={() => downloadAnswersCsv(project, [attempt], `${base}-learner-answers`)}>Answers</button>
          <button className="ghost" type="button" onClick={() => downloadJson([attempt], `${base}-learner`)}>JSON</button>
        </div>
      </section>
      <section className="panel">
        <h3>Answers</h3>
        {attempt.answers.length === 0 ? <p className="status">This attempt has no saved answers.</p> : (
          <ul className="answer-list">
            {attempt.answers.map((answer, index) => (
              <li key={`${answer.questionId}-${index}`}>
                <strong>{answer.question}</strong>
                <p>{answer.answer || "—"}</p>
                <span className={answer.correct === true ? "ok" : answer.correct === false ? "bad" : "status"}>
                  {answer.correct === true ? "Correct" : answer.correct === false ? "Not correct" : "Not scored"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel">
        <h3>Time on each page</h3>
        {slides.length === 0 ? <p className="status">No page timing on this attempt.</p> : (
          <table className="results">
            <thead><tr><th>Page</th><th>Time</th><th>Visits</th></tr></thead>
            <tbody>
              {slides.map((slide) => (
                <tr key={slide.id}><td>{slide.title}</td><td>{clock(slide.avgSeconds)}</td><td>{slide.visits}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return <article><small>{label}</small><strong>{value}</strong></article>;
}

function Outcome({ outcome }: { outcome: string }) {
  const key = outcome.toLowerCase();
  const kind = key === "passed" ? "pass" : key === "failed" ? "fail" : "done";
  return <span className={`pill ${kind}`}>{outcome || "—"}</span>;
}

function summarize(project: ProjectFile, attempts: Attempt[]) {
  const learners = new Set(attempts.map((attempt) => (attempt.email || attempt.name).toLowerCase())).size;
  const scored = attempts.filter((attempt) => attempt.score != null);
  const avgScore = scored.length ? Math.round(scored.reduce((sum, attempt) => sum + (attempt.score ?? 0), 0) / scored.length) : null;
  const passed = attempts.filter((attempt) => attempt.outcome === "passed").length;
  const answers = attempts.reduce((sum, attempt) => sum + attempt.answers.length, 0);
  const correct = attempts.reduce((sum, attempt) => sum + attempt.answers.filter((answer) => answer.correct === true).length, 0);
  const avgSeconds = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.durationSeconds, 0) / attempts.length) : 0;
  const avgSlides = attempts.length ? attempts.reduce((sum, attempt) => sum + attempt.viewedSlides.length, 0) / attempts.length : 0;
  const bands = ["0–20", "20–40", "40–60", "60–80", "80–100"].map((label, index) => {
    const count = scored.filter((attempt) => {
      const score = Math.max(0, Math.min(100, attempt.score ?? 0));
      return Math.min(4, Math.floor(score / 20)) === index;
    }).length;
    return { label, count, share: scored.length ? Math.round((count / scored.length) * 100) : 0 };
  });
  const outcomeLabels = [
    ["passed", "Passed"],
    ["failed", "Failed"],
    ["completed", "Completed"],
  ] as const;
  const outcomes = outcomeLabels.map(([key, label]) => {
    const count = attempts.filter((attempt) => attempt.outcome === key).length;
    return { label, count, share: attempts.length ? Math.round((count / attempts.length) * 100) : 0 };
  });
  const followUp = attempts
    .filter((attempt) => attempt.outcome === "failed" || (attempt.score != null && attempt.score < 60))
    .slice(0, 6);
  return {
    learners,
    avgScore,
    passRate: attempts.length ? passed / attempts.length : 0,
    accuracy: answers ? correct / answers : 0,
    avgSeconds,
    avgSlides,
    bands,
    outcomes,
    followUp,
    questions: questionRows(attempts),
    slides: slideRows(project, attempts),
  };
}

function questionRows(attempts: Attempt[]) {
  const map = new Map<string, { prompt: string; learners: Set<string>; total: number; correct: number; tries: number }>();
  for (const attempt of attempts) {
    for (const answer of attempt.answers) {
      const row = map.get(answer.questionId) ?? { prompt: answer.question, learners: new Set<string>(), total: 0, correct: 0, tries: 0 };
      row.total += 1;
      if (answer.correct === true) row.correct += 1;
      row.learners.add(attempt.id);
      row.tries += attempt.answerTries[answer.slideId] ?? 1;
      map.set(answer.questionId, row);
    }
  }
  return [...map.entries()]
    .map(([id, row]) => ({
      id,
      prompt: row.prompt,
      learners: row.learners.size,
      correctRate: row.total ? row.correct / row.total : 0,
      avgTries: row.total ? row.tries / row.total : 0,
    }))
    .sort((a, b) => a.correctRate - b.correctRate);
}

function slideRows(project: ProjectFile, attempts: Attempt[]) {
  const titles = new Map((project.slides ?? []).map((slide) => [slide.id, slide.title || "Page"]));
  const map = new Map<string, { seconds: number; learners: Set<string>; visits: number }>();
  for (const attempt of attempts) {
    const seen = new Set<string>([...Object.keys(attempt.dwell), ...attempt.viewedSlides]);
    for (const id of seen) {
      const row = map.get(id) ?? { seconds: 0, learners: new Set<string>(), visits: 0 };
      row.seconds += attempt.dwell[id] ?? 0;
      row.visits += attempt.visits[id] ?? (attempt.viewedSlides.includes(id) ? 1 : 0);
      row.learners.add(attempt.id);
      map.set(id, row);
    }
  }
  return [...map.entries()]
    .map(([id, row]) => ({
      id,
      title: titles.get(id) || "Page",
      learners: row.learners.size,
      avgSeconds: row.learners.size ? Math.round(row.seconds / row.learners.size) : 0,
      visits: row.visits,
    }))
    .sort((a, b) => b.avgSeconds - a.avgSeconds);
}

function normalizeAttempt(row: CloudRow): Attempt {
  const response = row.response ?? {};
  const participant = record(response.participant);
  const analytics = record(response.analytics);
  const answers = Array.isArray(response.answers) ? response.answers.map(normalizeAnswer) : [];
  const dwell = numberMap(analytics?.slideDwellSeconds);
  const visits = numberMap(analytics?.slideVisitCount);
  const clicks = countClicks(analytics?.elementClicksBySlide);
  const answerTries = numberMap(analytics?.answerAttemptsBySlide);
  const tries = Object.values(answerTries);
  const name = text(participant?.name) || text(response.learnerName) || text(response.name) || "Anonymous";
  const email = text(participant?.email) || text(response.learnerEmail) || text(response.email);
  return {
    id: row._id,
    name,
    email,
    startedAt: timeOf(row.startedAt ?? response.startedAt),
    completedAt: timeOf(row.completedAt ?? response.completedAt),
    durationSeconds: numberOf(row.durationSeconds) ?? numberOf(response.durationSeconds) ?? 0,
    attemptNumber: numberOf(row.attemptNumber) ?? numberOf(response.attemptNumber) ?? 1,
    outcome: text(response.outcome) || "completed",
    score: numberOf(response.score),
    correct: numberOf(response.correctAnswers) ?? answers.filter((answer) => answer.correct === true).length,
    totalQuestions: numberOf(response.totalQuestions) ?? answers.length,
    viewedSlides: Array.isArray(response.viewedSlides) ? response.viewedSlides.filter((id): id is string => typeof id === "string") : [],
    answers,
    dwell,
    visits,
    clicks,
    idleSeconds: numberOf(analytics?.totalIdleSeconds) ?? 0,
    avgAnswerTries: average(tries),
    answerTries,
  };
}

function normalizeAnswer(value: unknown): AnswerRow {
  const row = record(value) ?? {};
  const raw = row.answer;
  const answer = typeof raw === "string" ? raw : raw == null ? "" : JSON.stringify(raw);
  return {
    slideId: text(row.slideId),
    questionId: text(row.questionId) || text(row.question) || "question",
    question: text(row.question) || text(row.questionId) || "Question",
    answer,
    correct: typeof row.isCorrect === "boolean" ? row.isCorrect : null,
  };
}

function downloadClassCsv(project: ProjectFile, attempts: Attempt[], base: string) {
  const headers = ["Learner", "Email", "Started", "Finished", "Duration (s)", "Attempt", "Outcome", "Score (%)", "Correct", "Questions", "Pages seen", "Idle (s)", "Clicks", "Avg tries"];
  const lines = attempts.map((attempt) => [
    attempt.name, attempt.email, stamp(attempt.startedAt), stamp(attempt.completedAt), attempt.durationSeconds,
    attempt.attemptNumber, attempt.outcome, attempt.score ?? "", attempt.correct, attempt.totalQuestions,
    attempt.viewedSlides.length, attempt.idleSeconds, attempt.clicks, Math.round(attempt.avgAnswerTries * 10) / 10,
  ]);
  saveText([`# Project: ${project.name}`, `# Exported: ${new Date().toISOString()}`, headers.join(","), ...lines.map((line) => line.map(csv).join(","))].join("\r\n"), `${base}.csv`, "text/csv");
}

function downloadAnswersCsv(project: ProjectFile, attempts: Attempt[], base: string) {
  const headers = ["Learner", "Email", "Finished", "Question", "Answer", "Correct", "Page"];
  const lines = attempts.flatMap((attempt) => attempt.answers.map((answer) => [
    attempt.name, attempt.email, stamp(attempt.completedAt), answer.question, answer.answer,
    answer.correct == null ? "" : answer.correct ? "yes" : "no",
    project.slides?.find((slide) => slide.id === answer.slideId)?.title || answer.slideId,
  ]));
  saveText([`# Project: ${project.name}`, headers.join(","), ...lines.map((line) => line.map(csv).join(","))].join("\r\n"), `${base}-answers.csv`, "text/csv");
}

function downloadJson(attempts: Attempt[], base: string) {
  saveText(JSON.stringify(attempts, null, 2), `${base}.json`, "application/json");
}

function downloadSummaryPng(title: string, summary: ReturnType<typeof summarize>, base: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 40px Segoe UI, sans-serif";
  ctx.fillText(title.slice(0, 42), 48, 72);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "22px Segoe UI, sans-serif";
  ctx.fillText("LearnFlow class summary", 48, 112);
  const tiles = [
    ["Learners", String(summary.learners)],
    ["Pass rate", pct(summary.passRate)],
    ["Avg score", summary.avgScore == null ? "—" : `${summary.avgScore}%`],
    ["Accuracy", pct(summary.accuracy)],
    ["Avg time", clock(summary.avgSeconds)],
    ["Follow up", String(summary.followUp.length)],
  ];
  tiles.forEach((tile, index) => {
    const x = 48 + (index % 3) * 360;
    const y = 170 + Math.floor(index / 3) * 130;
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(x, y, 330, 110);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "18px Segoe UI, sans-serif";
    ctx.fillText(tile[0], x + 20, y + 36);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 36px Segoe UI, sans-serif";
    ctx.fillText(tile[1], x + 20, y + 82);
  });
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 22px Segoe UI, sans-serif";
  ctx.fillText("Score bands", 48, 480);
  summary.bands.forEach((band, index) => {
    const y = 510 + index * 42;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "18px Segoe UI, sans-serif";
    ctx.fillText(band.label, 48, y + 18);
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(150, y, 700, 22);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(150, y, Math.max(4, band.share * 7), 22);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(String(band.count), 870, y + 18);
  });
  canvas.toBlob((blob) => {
    if (blob) saveBlob(blob, `${base}-summary.png`);
  });
}

function saveText(body: string, name: string, type: string) {
  saveBlob(new Blob(["\uFEFF", body], { type: `${type};charset=utf-8` }), name);
}

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function csv(value: unknown) {
  const textValue = value == null ? "" : String(value);
  return /[",\n]/.test(textValue) ? `"${textValue.replace(/"/g, '""')}"` : textValue;
}

function fileBase(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "learnflow";
}

function pct(value: number) {
  return `${Math.round(value * 100)}%`;
}

function clock(seconds: number) {
  const whole = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return minutes ? `${minutes}m ${rest}s` : `${rest}s`;
}

function when(value: number | null) {
  return value == null ? "—" : new Date(value).toLocaleString();
}

function stamp(value: number | null) {
  return value == null ? "" : new Date(value).toISOString();
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function numberOf(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function timeOf(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function countClicks(value: unknown) {
  const groups = record(value);
  if (!groups) return 0;
  let total = 0;
  for (const group of Object.values(groups)) {
    const counts = record(group);
    if (!counts) continue;
    for (const count of Object.values(counts)) {
      if (typeof count === "number") total += count;
    }
  }
  return total;
}

function average(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function numberMap(value: unknown): Record<string, number> {
  const source = record(value);
  if (!source) return {};
  const out: Record<string, number> = {};
  for (const [key, item] of Object.entries(source)) {
    if (typeof item === "number") out[key] = item;
  }
  return out;
}
