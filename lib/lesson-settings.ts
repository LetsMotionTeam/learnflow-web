import type { ProjectFile } from "./model";

export type PlayerTemplateId = "default" | "framed" | "full" | "theater" | "notepad" | "minimal";

export type LessonSettings = {
  flowMode: "lesson-only" | "lesson-then-quiz" | "quiz-only" | "mixed";
  allowSkip: boolean;
  requireCompletion: boolean;
  freeNavigation: boolean;
  quizMode: "practice" | "test" | "survey";
  showFeedback: "immediate" | "after-submission" | "never";
  allowRetry: boolean;
  maxAttempts: number;
  passingScore: number;
  randomizeQuestions: boolean;
  randomizeAnswers: boolean;
  showCorrectAnswers: boolean;
  timeLimit: number;
  assessmentEnabled: boolean;
  assessmentSource: "quiz-slides";
  assessmentQuestionLimit: number;
  showProgress: boolean;
  trackCompletion: boolean;
  certificateOnCompletion: boolean;
  theme: "modern" | "corporate" | "playful" | "education";
  showSlideNumbers: boolean;
  autoAdvance: boolean;
  autoAdvanceDelay: number;
  playerTemplate: PlayerTemplateId;
  stackSlideCards: boolean;
  followRecipeRules: boolean;
};

export const PLAYER_TEMPLATES: { id: PlayerTemplateId; name: string; description: string }[] = [
  { id: "default", name: "Classic", description: "Standard mobile width with a soft stage." },
  { id: "framed", name: "Framed", description: "Phone-style frame for app-like demos." },
  { id: "full", name: "Wide", description: "Uses the full preview column." },
  { id: "theater", name: "Theater", description: "Dark chrome around a light lesson stage." },
  { id: "notepad", name: "Notepad", description: "Warm paper look for reading." },
  { id: "minimal", name: "Compact", description: "Narrow layout with little chrome." },
];

export const THEMES = [
  { value: "modern", label: "Modern" },
  { value: "corporate", label: "Corporate" },
  { value: "playful", label: "Playful" },
  { value: "education", label: "Education" },
] as const;

export const DEFAULT_LESSON_SETTINGS: LessonSettings = {
  flowMode: "lesson-then-quiz",
  allowSkip: true,
  requireCompletion: false,
  freeNavigation: true,
  quizMode: "practice",
  showFeedback: "immediate",
  allowRetry: true,
  maxAttempts: 3,
  passingScore: 70,
  randomizeQuestions: false,
  randomizeAnswers: false,
  showCorrectAnswers: true,
  timeLimit: 0,
  assessmentEnabled: true,
  assessmentSource: "quiz-slides",
  assessmentQuestionLimit: 0,
  showProgress: true,
  trackCompletion: true,
  certificateOnCompletion: false,
  theme: "modern",
  showSlideNumbers: true,
  autoAdvance: false,
  autoAdvanceDelay: 5,
  playerTemplate: "default",
  stackSlideCards: true,
  followRecipeRules: true,
};

export function lessonSettingsOf(project: ProjectFile): LessonSettings {
  const raw = project.settings ?? {};
  const theme = project.theme === "corporate" || project.theme === "playful" || project.theme === "education"
    ? project.theme
    : typeof raw.theme === "string" && ["modern", "corporate", "playful", "education"].includes(raw.theme)
      ? (raw.theme as LessonSettings["theme"])
      : DEFAULT_LESSON_SETTINGS.theme;
  return {
    ...DEFAULT_LESSON_SETTINGS,
    ...pick(raw),
    theme,
  };
}

export function withLessonSettings(project: ProjectFile, patch: Partial<LessonSettings>): ProjectFile {
  const next = { ...lessonSettingsOf(project), ...patch };
  return {
    ...project,
    theme: next.theme,
    settings: { ...project.settings, ...next },
  };
}

function pick(raw: Record<string, unknown>): Partial<LessonSettings> {
  const next: Partial<LessonSettings> = {};
  for (const key of Object.keys(DEFAULT_LESSON_SETTINGS) as (keyof LessonSettings)[]) {
    if (raw[key] === undefined) continue;
    (next as Record<string, unknown>)[key] = raw[key];
  }
  return next;
}
