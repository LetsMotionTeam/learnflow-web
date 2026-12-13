import { libraryItem } from "./library";
import type { SlideElement } from "./model";

export type ToolId =
  | "select"
  | "heading"
  | "text"
  | "card"
  | "quote"
  | "list"
  | "image"
  | "button"
  | "multiple-choice"
  | "true-false"
  | "flashcard"
  | "accordion";

export type InsertTool = {
  id: Exclude<ToolId, "select">;
  label: string;
  hint: string;
  width: number;
  height: number;
};

export const INSERT_TOOLS: InsertTool[] = [
  { id: "heading", label: "Heading", hint: "Title", width: 520, height: 88 },
  { id: "text", label: "Text", hint: "Paragraph", width: 480, height: 120 },
  { id: "card", label: "Card", hint: "Info card", width: 360, height: 220 },
  { id: "quote", label: "Quote", hint: "Pull quote", width: 420, height: 160 },
  { id: "list", label: "List", hint: "Takeaways", width: 420, height: 220 },
  { id: "image", label: "Image", hint: "Picture", width: 420, height: 260 },
  { id: "button", label: "Button", hint: "Continue", width: 280, height: 64 },
  { id: "multiple-choice", label: "Choice", hint: "Quiz", width: 460, height: 280 },
  { id: "true-false", label: "True / False", hint: "Quiz", width: 420, height: 200 },
  { id: "flashcard", label: "Flashcard", hint: "Flip card", width: 320, height: 220 },
  { id: "accordion", label: "Accordion", hint: "Sections", width: 460, height: 240 },
];

export function createElement(type: string, index: number): SlideElement {
  const tool = INSERT_TOOLS.find((item) => item.id === type);
  const item = libraryItem(type);
  const offset = (index % 6) * 24;
  return {
    id: crypto.randomUUID(),
    type,
    content: defaultContent(type, item?.label ?? type),
    position: { x: 72 + offset, y: 72 + offset },
    size: { width: tool?.width ?? 420, height: tool?.height ?? 240 },
    style: {
      backgroundColor: type === "button" ? "#111827" : type === "divider" ? "transparent" : "#ffffff",
      borderRadius: type === "divider" ? 0 : 16,
    },
  };
}

function defaultContent(type: string, label: string): Record<string, unknown> {
  switch (type) {
    case "heading":
      return { text: "New heading", level: "h2", includeInFinalExam: false };
    case "text":
      return { text: "Write the idea learners should remember.", includeInFinalExam: false };
    case "card":
      return {
        title: "Info card",
        description: "Short summary learners see first.",
        body: "Add the longer explanation here.",
        includeInFinalExam: false,
      };
    case "quote":
      return {
        text: "The most important idea to remember is…",
        author: "Course insight",
        includeInFinalExam: false,
      };
    case "list":
      return {
        title: "Key takeaways",
        items: [
          { id: crypto.randomUUID(), text: "First learning point" },
          { id: crypto.randomUUID(), text: "Second learning point" },
          { id: crypto.randomUUID(), text: "Third learning point" },
        ],
        listStyle: "bullet",
        includeInFinalExam: false,
      };
    case "image":
      return { url: "", alt: "Image", caption: "", includeInFinalExam: false };
    case "button":
      return { label: "Continue", actionKind: "nextStep", includeInFinalExam: false };
    case "multiple-choice":
      return {
        question: "Which statement best matches what you just learned?",
        items: [
          { id: crypto.randomUUID(), text: "The core idea from this section", isCorrect: true },
          { id: crypto.randomUUID(), text: "A related but secondary detail", isCorrect: false },
          { id: crypto.randomUUID(), text: "A common oversimplification", isCorrect: false },
        ],
        options: [
          "The core idea from this section",
          "A related but secondary detail",
          "A common oversimplification",
        ],
        answerMode: "single",
        correctIndices: [0],
        feedbackCorrect: "Correct — well done.",
        feedbackIncorrect: "Not quite — review and try again.",
        allowRetry: true,
        includeInFinalExam: true,
      };
    case "true-false":
      return {
        question: "The main idea from this section applies in everyday situations.",
        correctAnswer: true,
        trueLabel: "True",
        falseLabel: "False",
        feedbackCorrect: "Correct — well done.",
        feedbackIncorrect: "Not quite — review and try again.",
        allowRetry: true,
        includeInFinalExam: true,
      };
    case "flashcard":
      return {
        frontText: "Question",
        backText: "Answer",
        frontSideMode: "text",
        backSideMode: "text",
        includeInFinalExam: false,
      };
    case "accordion":
      return {
        items: [
          { id: crypto.randomUUID(), title: "Section 1", content: "First piece of content." },
          { id: crypto.randomUUID(), title: "Section 2", content: "More detail when this opens." },
        ],
        expandMode: "single",
        includeInFinalExam: false,
      };
    case "fill-blank":
      return {
        question: "Complete the sentence: the main idea is ____.",
        answer: "practice",
        includeInFinalExam: true,
      };
    case "video":
      return { url: "", caption: "Video", includeInFinalExam: false };
    case "audio":
      return { url: "", caption: "Audio", includeInFinalExam: false };
    case "progress":
      return { label: "Lesson progress", value: 40, includeInFinalExam: false };
    case "badge":
      return { title: "Badge", description: "Earned for finishing this section.", icon: "🏆", includeInFinalExam: false };
    case "divider":
      return { label: "", includeInFinalExam: false };
    case "rating":
      return { question: "How confident are you?", max: 5, includeInFinalExam: false };
    default:
      return {
        title: label,
        description: "Open Expand to edit this card.",
        body: "",
        includeInFinalExam: false,
      };
  }
}
