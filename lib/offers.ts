import { LEARNER_ORIGIN } from "./convex-url";
import type { OfferKind, ProjectFile } from "./model";

export const FREE_LINKS: Record<OfferKind, number> = {
  lesson: 2,
  exam: 2,
  training: 2,
};

export const OFFER_LABEL: Record<OfferKind, string> = {
  lesson: "Lesson",
  exam: "Exam",
  training: "Training",
};

const OFFER_PLURAL: Record<OfferKind, string> = {
  lesson: "lessons",
  exam: "exams",
  training: "trainings",
};

export function isOffer(value: unknown): value is OfferKind {
  return value === "lesson" || value === "exam" || value === "training";
}

export function selectedOffer(project: ProjectFile): OfferKind {
  return isOffer(project.offer) ? project.offer : "lesson";
}

export function slotKind(project: ProjectFile): OfferKind {
  return isOffer(project.publishedOffer) ? project.publishedOffer : selectedOffer(project);
}

export function isPublished(project: ProjectFile): boolean {
  return project.status === "published";
}

export function usedSlots(projects: ProjectFile[]): Record<OfferKind, number> {
  const counts: Record<OfferKind, number> = { lesson: 0, exam: 0, training: 0 };
  for (const project of projects) {
    if (!isPublished(project) || project.freeSlot === false) continue;
    counts[slotKind(project)] += 1;
  }
  return counts;
}

function byTime(a: ProjectFile, b: ProjectFile): number {
  const left = a.publishedAt || a.createdAt || a.id;
  const right = b.publishedAt || b.createdAt || b.id;
  return left < right ? -1 : left > right ? 1 : 0;
}

export function learnerUrl(id: string): string {
  return `${LEARNER_ORIGIN}/preview/${encodeURIComponent(id)}`;
}

/** Null when this publish can go out without an active membership. */
export function needsLicense(projects: ProjectFile[], project: ProjectFile): string | null {
  if (project.freeSlot === true) return null;
  const kind = isPublished(project) ? slotKind(project) : selectedOffer(project);
  const limit = FREE_LINKS[kind];
  if (project.freeSlot === false) {
    return "This link was published with a membership. Enter an active license to update it.";
  }
  const others = projects.filter((item) => item.id !== project.id && isPublished(item) && slotKind(item) === kind && item.freeSlot !== false);
  if (!isPublished(project)) {
    if (others.length < limit) return null;
    return `A free account can publish ${limit} ${OFFER_PLURAL[kind]}. This would be another one. Enter the membership license to publish it.`;
  }
  const ranked = [...others, project].sort(byTime);
  const allowed = ranked.slice(0, limit).some((item) => item.id === project.id);
  if (allowed) return null;
  return "This link is past the free allowance. Enter an active membership license to update it.";
}

export function freeLine(projects: ProjectFile[]): string {
  const counts = usedSlots(projects);
  const left = (kind: OfferKind) => Math.max(0, FREE_LINKS[kind] - counts[kind]);
  return `Free links left: ${left("lesson")} lessons · ${left("exam")} exams · ${left("training")} trainings`;
}
