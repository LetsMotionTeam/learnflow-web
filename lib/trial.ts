import { blankProject, type ProjectFile } from "./model";
import { createElement } from "./tools";

const STORAGE_KEY = "learnflow-web-trial-projects";

export function loadTrialProjects(): ProjectFile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [sampleProject()];
    const parsed = JSON.parse(raw) as ProjectFile[];
    if (!Array.isArray(parsed) || parsed.length === 0) return [sampleProject()];
    return parsed.filter((project) => project && typeof project.id === "string");
  } catch {
    return [sampleProject()];
  }
}

export function writeTrialProjects(projects: ProjectFile[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function sampleProject(): ProjectFile {
  const project = blankProject("Sample lesson");
  const heading = createElement("heading", 0);
  heading.content = { text: "Welcome to LearnFlow", level: "h2", includeInFinalExam: false };
  heading.position = { x: 80, y: 72 };
  const text = createElement("text", 1);
  text.content = {
    text: "This trial stays in this browser. Add a layer from the left, then move it on the canvas.",
    includeInFinalExam: false,
  };
  text.position = { x: 80, y: 180 };
  project.slides[0] = {
    ...project.slides[0],
    title: "Welcome",
    elements: [heading, text],
  };
  return project;
}
