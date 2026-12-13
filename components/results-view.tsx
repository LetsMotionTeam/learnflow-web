"use client";

import { useQuery } from "convex/react";
import { anyApi } from "convex/server";
import type { ProjectFile } from "@/lib/model";

type ResponseRow = {
  _id: string;
  completedAt?: number;
  durationSeconds?: number;
  attemptNumber?: number;
  score?: number;
  outcome?: string;
  response?: Record<string, unknown>;
};

export function CloudResults({
  project,
  onBack,
}: {
  project: ProjectFile;
  onBack: () => void;
}) {
  const rows = useQuery(anyApi.learnerResponses.listByExternalProjectId, {
    externalProjectId: project.id,
  }) as ResponseRow[] | undefined;

  return (
    <ResultsLayout project={project} onBack={onBack} loading={rows === undefined} rows={rows ?? []} signedIn />
  );
}

export function TrialResults({
  project,
  onBack,
}: {
  project: ProjectFile;
  onBack: () => void;
}) {
  return <ResultsLayout project={project} onBack={onBack} loading={false} rows={[]} signedIn={false} />;
}

function ResultsLayout({
  project,
  onBack,
  loading,
  rows,
  signedIn,
}: {
  project: ProjectFile;
  onBack: () => void;
  loading: boolean;
  rows: ResponseRow[];
  signedIn: boolean;
}) {
  const scores = rows.map((row) => numberish(row.score ?? row.response?.score)).filter((value): value is number => value != null);
  const avg = scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null;
  const passed = rows.filter((row) => String(row.outcome ?? row.response?.outcome ?? "").toLowerCase().includes("pass")).length;
  const durations = rows.map((row) => numberish(row.durationSeconds)).filter((value): value is number => value != null);
  const avgTime = durations.length ? Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length) : null;

  return (
    <div className="home">
      <header className="topbar home-bar">
        <button className="quiet" type="button" onClick={onBack}>Projects</button>
        <div className="word">{project.name}</div>
        <span className="status">Results</span>
      </header>
      <main className="home-body">
        {!signedIn ? (
          <p className="status">Results show up here after you sign in, publish, and a learner finishes the lesson.</p>
        ) : null}
        {signedIn && project.status !== "published" && rows.length === 0 ? (
          <p className="status">Publish this lesson so learners can send results here.</p>
        ) : null}
        <div className="stats">
          <article><small>Attempts</small><strong>{loading ? "…" : rows.length}</strong></article>
          <article><small>Average score</small><strong>{loading ? "…" : avg == null ? "—" : avg}</strong></article>
          <article><small>Passed</small><strong>{loading ? "…" : passed}</strong></article>
          <article><small>Average time</small><strong>{loading ? "…" : avgTime == null ? "—" : `${avgTime}s`}</strong></article>
        </div>
        {rows.length ? (
          <table className="results">
            <thead>
              <tr><th>When</th><th>Learner</th><th>Score</th><th>Outcome</th><th>Time</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row._id}>
                  <td>{row.completedAt ? new Date(row.completedAt).toLocaleString() : "—"}</td>
                  <td>{learnerName(row)}</td>
                  <td>{numberish(row.score ?? row.response?.score) ?? "—"}</td>
                  <td>{String(row.outcome ?? row.response?.outcome ?? "—")}</td>
                  <td>{row.durationSeconds != null ? `${row.durationSeconds}s` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : signedIn && !loading ? (
          <p className="status">No learner attempts yet.</p>
        ) : null}
      </main>
    </div>
  );
}

function numberish(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function learnerName(row: ResponseRow) {
  const response = row.response ?? {};
  const value = response.name ?? response.learnerName ?? response.email ?? response.learnerEmail;
  return typeof value === "string" && value.trim() ? value : "—";
}
