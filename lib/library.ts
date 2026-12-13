export type LibraryItem = { id: string; label: string; icon: string };

export type LibrarySection = {
  id: string;
  title: string;
  subtitle: string;
  components: LibraryItem[];
};

export const LIBRARY_SECTIONS: LibrarySection[] = [
  {
    id: "learn-assess",
    title: "Learn & Assess",
    subtitle: "Recall, practice, and application.",
    components: [
      { id: "decision-simulator", label: "Decision simulator", icon: "🔁" },
      { id: "hotspot-image", label: "Hotspot image", icon: "🎯" },
      { id: "click-sequence", label: "Click sequence", icon: "👆" },
      { id: "case-study", label: "Case study", icon: "📋" },
      { id: "guided-screenshot", label: "Guided screenshot", icon: "🖥️" },
      { id: "reflection-journal", label: "Reflection", icon: "📓" },
      { id: "confidence-check", label: "Confidence check", icon: "📈" },
      { id: "flashcard", label: "Flashcard", icon: "🎴" },
      { id: "multiple-choice", label: "Multiple Choice", icon: "☑️" },
      { id: "true-false", label: "True/False", icon: "✓✗" },
      { id: "fill-blank", label: "Fill Blank", icon: "📝" },
      { id: "accordion", label: "Accordion", icon: "📑" },
      { id: "list", label: "List", icon: "📋" },
      { id: "connect-pairs", label: "Connect pairs", icon: "🔗" },
      { id: "drag-reorder", label: "Drag reorder", icon: "🧲" },
      { id: "sorting-challenge", label: "Sort challenge", icon: "↕️" },
      { id: "drag-word-fill", label: "Word fill", icon: "🧩" },
      { id: "category-drops", label: "Categories", icon: "🗂️" },
      { id: "memory-match", label: "Memory", icon: "🃏" },
      { id: "myth-fact-tags", label: "Myth / fact", icon: "🔖" },
      { id: "best-explanation", label: "Best explain", icon: "💡" },
      { id: "process-unlock", label: "Process unlock", icon: "🔓" },
      { id: "scenario-branch", label: "Scenario", icon: "🔀" },
      { id: "tradeoff-teach", label: "Tradeoff", icon: "⚖️" },
      { id: "spot-bug", label: "Spot bug", icon: "🐞" },
      { id: "signal-sort", label: "Signal sort", icon: "📡" },
      { id: "hint-ladder", label: "Hint ladder", icon: "🪜" },
      { id: "safety-checklist", label: "Safety list", icon: "✅" },
    ],
  },
  {
    id: "text-media",
    title: "Text & Media",
    subtitle: "Headings, copy, buttons, and media.",
    components: [
      { id: "heading", label: "Heading", icon: "📰" },
      { id: "text", label: "Text", icon: "📝" },
      { id: "button", label: "Button", icon: "🔘" },
      { id: "card", label: "Info Card", icon: "📇" },
      { id: "image", label: "Image", icon: "🖼️" },
      { id: "video", label: "Video", icon: "🎥" },
      { id: "audio", label: "Audio", icon: "🔊" },
      { id: "quote", label: "Quote", icon: "💬" },
    ],
  },
  {
    id: "visual",
    title: "Visual",
    subtitle: "Shapes, progress, and dividers.",
    components: [
      { id: "design-rough", label: "Shape", icon: "⬜" },
      { id: "progress", label: "Progress", icon: "📊" },
      { id: "divider", label: "Divider", icon: "➖" },
    ],
  },
  {
    id: "engagement",
    title: "Engagement",
    subtitle: "Motivation and participation.",
    components: [
      { id: "rating", label: "Rating", icon: "⭐" },
      { id: "badge", label: "Badge", icon: "🏆" },
      { id: "xp-meter", label: "XP meter", icon: "✨" },
      { id: "streak-tracker", label: "Streak", icon: "🔥" },
      { id: "achievement-grid", label: "Achievements", icon: "🎖️" },
      { id: "quest-checklist", label: "Quest list", icon: "🗺️" },
      { id: "leaderboard", label: "Leaderboard", icon: "🥇" },
      { id: "live-poll", label: "Live poll", icon: "📊" },
      { id: "lens-toggle", label: "Lens toggle", icon: "🔭" },
      { id: "evidence-meter", label: "Evidence", icon: "📶" },
      { id: "tone-picker", label: "Tone pick", icon: "🎙️" },
    ],
  },
  {
    id: "fun-activities",
    title: "Fun & Ice Breakers",
    subtitle: "Short energizers between the lesson.",
    components: [
      { id: "lucky-spin", label: "Lucky spin", icon: "🎡" },
      { id: "mystery-boxes", label: "Mystery boxes", icon: "📦" },
      { id: "triple-slots", label: "Slots", icon: "🎰" },
      { id: "emoji-party", label: "Emoji party", icon: "🎊" },
      { id: "combo-smash", label: "Combo smash", icon: "👆" },
      { id: "reaction-tap", label: "Reaction tap", icon: "⚡" },
      { id: "fortune-cookie", label: "Fortune cookie", icon: "🥠" },
      { id: "shape-guess", label: "Shape guess", icon: "❔" },
    ],
  },
];

export function libraryItem(id: string): LibraryItem | undefined {
  for (const section of LIBRARY_SECTIONS) {
    const found = section.components.find((item) => item.id === id);
    if (found) return found;
  }
  return undefined;
}
