import { DEFAULT_LESSON_SETTINGS } from "./lesson-settings";
import { blankProject, type ProjectFile, type Slide } from "./model";
import { placed } from "./tools";

export type StarterTemplate = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: string;
  slides: number;
  build: () => ProjectFile;
};

const WEB = {
  previewCanvasWidth: 1280,
  previewCanvasHeight: 720,
  previewLayoutSource: "web-canvas",
};

function slide(title: string, type: Slide["type"], elements: Slide["elements"], background = "#ffffff"): Slide {
  return { id: crypto.randomUUID(), type, title, elements, settings: { ...WEB }, backgroundColor: background };
}

function project(name: string, slides: Slide[]): ProjectFile {
  const next = blankProject(name);
  next.slides = slides;
  next.settings = { ...DEFAULT_LESSON_SETTINGS, recipe: true };
  return next;
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: "skill-builder-coding",
    name: "Skill Builder: Coding basics",
    description: "Hook, teach, quiz, fix, then a confidence check.",
    emoji: "💻",
    category: "Mastery",
    slides: 5,
    build: () =>
      project("Skill Builder: Coding basics", [
        slide("Ready to code?", "lesson", [
          placed("heading", 80, 72, { text: "Ready to code?" }),
          placed("confidence-check", 80, 200, { title: "How confident are you with variables?", value: 2 }),
        ]),
        slide("Variables & types", "lesson", [
          placed("heading", 80, 64, { text: "Variables & types" }),
          placed("text", 80, 170, { text: "Use const for values that do not change. typeof returns the type of a value." }),
          placed("card", 80, 340, { title: "Tip", description: "const is block-scoped and cannot be reassigned." }),
        ]),
        slide("Check", "quiz", [
          placed("heading", 80, 56, { text: "Quick check" }),
          placed("multiple-choice", 80, 150, {
            question: "Which keyword declares a constant in JavaScript?",
            items: [
              { id: crypto.randomUUID(), text: "var", isCorrect: false },
              { id: crypto.randomUUID(), text: "const", isCorrect: true },
              { id: crypto.randomUUID(), text: "let", isCorrect: false },
              { id: crypto.randomUUID(), text: "static", isCorrect: false },
            ],
            options: ["var", "const", "let", "static"],
          }),
        ]),
        slide("Fix", "lesson", [
          placed("heading", 80, 56, { text: "Fix the mix-up" }),
          placed("connect-pairs", 80, 150, { title: "Match the pairs" }),
        ]),
        slide("Confidence", "result", [
          placed("heading", 80, 80, { text: "How did that feel?" }),
          placed("rating", 80, 200, { question: "Confidence declaring variables now?", value: 3 }),
        ]),
      ]),
  },
  {
    id: "skill-builder-sales",
    name: "Skill Builder: Sales discovery",
    description: "Ask before you pitch — SPIN practice.",
    emoji: "🤝",
    category: "Mastery",
    slides: 4,
    build: () =>
      project("Skill Builder: Sales discovery", [
        slide("Discovery first", "lesson", [
          placed("heading", 80, 72, { text: "Discovery first" }),
          placed("quote", 80, 200, { text: "Ask before you tell.", author: "SPIN" }),
        ]),
        slide("SPIN", "lesson", [
          placed("heading", 80, 56, { text: "SPIN discovery" }),
          placed("list", 80, 160, { title: "The loop", items: [{ text: "Situation" }, { text: "Problem" }, { text: "Implication" }, { text: "Need-payoff" }] }),
        ]),
        slide("Quiz", "quiz", [
          placed("multiple-choice", 80, 80, {
            question: "What should come first in a discovery call?",
            items: [
              { id: crypto.randomUUID(), text: "Demo", isCorrect: false },
              { id: crypto.randomUUID(), text: "Pricing", isCorrect: false },
              { id: crypto.randomUUID(), text: "Open questions", isCorrect: true },
              { id: crypto.randomUUID(), text: "Contract", isCorrect: false },
            ],
            options: ["Demo", "Pricing", "Open questions", "Contract"],
          }),
        ]),
        slide("Confidence", "result", [placed("rating", 80, 160, { question: "Ready for your next discovery call?", value: 3 })]),
      ]),
  },
  {
    id: "micro-sprint-safety",
    name: "Micro Sprint: Safety moment",
    description: "A two-minute safety pulse.",
    emoji: "🦺",
    category: "Sprint",
    slides: 3,
    build: () =>
      project("Micro Sprint: Safety moment", [
        slide("Pause", "lesson", [
          placed("heading", 80, 80, { text: "Safety moment" }),
          placed("text", 80, 180, { text: "One risk you can name is one risk you can reduce." }),
        ]),
        slide("Check", "quiz", [placed("true-false", 80, 120, { question: "Locking the screen when you step away is a safety control." })]),
        slide("Commit", "result", [placed("reflection-journal", 80, 120, { title: "One action today", description: "Write the smallest safety habit you will keep." })]),
      ]),
  },
  {
    id: "onboarding-team",
    name: "Onboarding: Meet the team",
    description: "Welcome, culture, then a short check.",
    emoji: "👋",
    category: "Onboarding",
    slides: 4,
    build: () =>
      project("Onboarding: Meet the team", [
        slide("Welcome", "lesson", [
          placed("heading", 80, 72, { text: "Welcome aboard" }),
          placed("card", 80, 180, { title: "How we work", description: "Ask early, ship small, share what you learn." }),
        ]),
        slide("Culture", "lesson", [
          placed("list", 80, 80, { title: "Culture codes", items: [{ text: "Be kind and direct" }, { text: "Show your work" }, { text: "Leave it better" }] }),
        ]),
        slide("Quiz", "quiz", [placed("true-false", 80, 140, { question: "It is okay to ask a question before you have the perfect answer." })]),
        slide("Next", "result", [placed("quest-checklist", 80, 120)]),
      ]),
  },
  {
    id: "scenario-ethics",
    name: "Scenario: Ethics at work",
    description: "A branch, a tradeoff, then a reflection.",
    emoji: "⚖️",
    category: "Scenario",
    slides: 4,
    build: () =>
      project("Scenario: Ethics at work", [
        slide("The moment", "lesson", [
          placed("heading", 80, 64, { text: "A messy request" }),
          placed("case-study", 80, 160, { title: "Friday 6pm", description: "A stakeholder asks you to ship a change without telling the customer." }),
        ]),
        slide("Choose", "lesson", [placed("scenario-branch", 80, 100)]),
        slide("Tradeoff", "lesson", [placed("tradeoff-teach", 80, 120)]),
        slide("Reflect", "result", [placed("reflection-journal", 80, 140, { title: "What would you do Monday?" })]),
      ]),
  },
  {
    id: "assessment-math",
    name: "Assessment First: Math refresh",
    description: "Quiz first, then a short reteach.",
    emoji: "🧮",
    category: "Assessment",
    slides: 3,
    build: () =>
      project("Assessment First: Math refresh", [
        slide("Check", "quiz", [
          placed("heading", 80, 48, { text: "What do you already know?" }),
          placed("fill-blank", 80, 160, { sentence: "12% of 50 is ___." }),
        ]),
        slide("Teach", "lesson", [
          placed("heading", 80, 64, { text: "Percent means per hundred" }),
          placed("text", 80, 170, { text: "12% of 50 is 0.12 × 50 = 6." }),
        ]),
        slide("Retry", "quiz", [placed("multiple-choice", 80, 100, { question: "What is 10% of 80?", options: ["6", "8", "10", "18"] })]),
      ]),
  },
  {
    id: "quest-onboarding",
    name: "Quest: Onboarding adventure",
    description: "XP, a quest list, then a badge.",
    emoji: "🗺️",
    category: "Quest",
    slides: 4,
    build: () =>
      project("Quest: Onboarding adventure", [
        slide("Start", "lesson", [
          placed("heading", 80, 56, { text: "Your first week quest" }),
          placed("xp-meter", 80, 160),
        ]),
        slide("Path", "lesson", [placed("quest-checklist", 80, 80)]),
        slide("Play", "lesson", [placed("mystery-boxes", 80, 120)]),
        slide("Badge", "result", [placed("badge", 80, 200, { title: "Onboarding hero" })]),
      ]),
  },
  {
    id: "reflective-habit",
    name: "Reflective: Learning habit",
    description: "A journal, a streak, and a next step.",
    emoji: "📓",
    category: "Reflective",
    slides: 3,
    build: () =>
      project("Reflective: Learning habit", [
        slide("Look back", "lesson", [
          placed("heading", 80, 72, { text: "What stuck this week?" }),
          placed("reflection-journal", 80, 180),
        ]),
        slide("Streak", "lesson", [placed("streak-tracker", 80, 160)]),
        slide("Next", "result", [placed("button", 80, 280, { label: "Set a 10-minute reminder" })]),
      ]),
  },
  {
    id: "workshop-feedback",
    name: "Workshop: Feedback lab",
    description: "Practice SBI with a live poll.",
    emoji: "🎤",
    category: "Workshop",
    slides: 3,
    build: () =>
      project("Workshop: Feedback lab", [
        slide("SBI", "lesson", [
          placed("heading", 80, 56, { text: "Feedback lab" }),
          placed("list", 80, 160, { title: "SBI", items: [{ text: "Situation" }, { text: "Behavior" }, { text: "Impact" }] }),
        ]),
        slide("Poll", "lesson", [placed("live-poll", 80, 100)]),
        slide("Try", "result", [placed("tone-picker", 80, 120)]),
      ]),
  },
  {
    id: "compliance-privacy",
    name: "Compliance Gate: Privacy",
    description: "Facts, a myth check, then a pass gate.",
    emoji: "🔒",
    category: "Compliance",
    slides: 4,
    build: () =>
      project("Compliance Gate: Privacy", [
        slide("Why", "lesson", [
          placed("heading", 80, 64, { text: "Privacy is a practice" }),
          placed("text", 80, 170, { text: "Only collect what you need. Lock screens. Never paste secrets into chat." }),
        ]),
        slide("Myth", "lesson", [placed("myth-fact-tags", 80, 80)]),
        slide("Quiz", "quiz", [placed("true-false", 80, 140, { question: "Customer data can be pasted into a public Slack channel if names are removed." })]),
        slide("Pass", "result", [placed("badge", 80, 220, { title: "Privacy gate passed" })]),
      ]),
  },
];

export const TEMPLATE_CATEGORIES = ["All", ...Array.from(new Set(STARTER_TEMPLATES.map((item) => item.category)))];
