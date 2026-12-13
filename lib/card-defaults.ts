export function defaultSize(type: string): { width: number; height: number } {
  const sizes: Record<string, { width: number; height: number }> = {
    heading: { width: 520, height: 88 },
    text: { width: 480, height: 140 },
    button: { width: 280, height: 64 },
    card: { width: 320, height: 200 },
    "multiple-choice": { width: 420, height: 280 },
    "true-false": { width: 380, height: 200 },
    "fill-blank": { width: 440, height: 180 },
    flashcard: { width: 260, height: 300 },
    accordion: { width: 420, height: 240 },
    list: { width: 360, height: 220 },
    quote: { width: 420, height: 160 },
    progress: { width: 360, height: 64 },
    badge: { width: 280, height: 72 },
    divider: { width: 480, height: 28 },
    image: { width: 360, height: 220 },
    video: { width: 420, height: 240 },
    audio: { width: 360, height: 120 },
    "design-rough": { width: 180, height: 120 },
    rating: { width: 360, height: 140 },
    "xp-meter": { width: 340, height: 140 },
    "streak-tracker": { width: 300, height: 140 },
    leaderboard: { width: 320, height: 220 },
    "achievement-grid": { width: 360, height: 200 },
    "quest-checklist": { width: 340, height: 200 },
    "lucky-spin": { width: 280, height: 260 },
    "live-poll": { width: 360, height: 220 },
    "sorting-challenge": { width: 360, height: 240 },
    "reaction-tap": { width: 300, height: 200 },
    "scenario-branch": { width: 400, height: 240 },
    "connect-pairs": { width: 420, height: 240 },
    "drag-word-fill": { width: 420, height: 200 },
    "drag-reorder": { width: 360, height: 240 },
    "shape-guess": { width: 360, height: 260 },
    "memory-match": { width: 380, height: 240 },
    "category-drops": { width: 420, height: 260 },
    "fortune-cookie": { width: 300, height: 180 },
    "mystery-boxes": { width: 360, height: 200 },
    "emoji-party": { width: 340, height: 180 },
    "combo-smash": { width: 300, height: 200 },
    "triple-slots": { width: 360, height: 180 },
    "myth-fact-tags": { width: 400, height: 260 },
    "process-unlock": { width: 400, height: 260 },
    "tradeoff-teach": { width: 400, height: 220 },
    "spot-bug": { width: 400, height: 200 },
    "best-explanation": { width: 420, height: 280 },
    "hint-ladder": { width: 380, height: 240 },
    "signal-sort": { width: 400, height: 240 },
    "safety-checklist": { width: 380, height: 240 },
    "lens-toggle": { width: 380, height: 220 },
    "evidence-meter": { width: 380, height: 200 },
    "tone-picker": { width: 380, height: 220 },
    "decision-simulator": { width: 420, height: 240 },
    "hotspot-image": { width: 420, height: 260 },
    "click-sequence": { width: 380, height: 220 },
    "case-study": { width: 420, height: 260 },
    "guided-screenshot": { width: 420, height: 240 },
    "reflection-journal": { width: 400, height: 220 },
    "confidence-check": { width: 360, height: 160 },
  };
  return sizes[type] ?? { width: 360, height: 200 };
}

export function defaultFill(type: string): string {
  const fills: Record<string, string> = {
    heading: "transparent",
    text: "transparent",
    button: "#111827",
    divider: "transparent",
    quote: "#f8fafc",
    flashcard: "#f1f5f9",
    "true-false": "#ffffff",
    "multiple-choice": "#ffffff",
    badge: "#fffbeb",
    progress: "#ffffff",
    "xp-meter": "#f5f3ff",
    "streak-tracker": "#fff7ed",
    "lucky-spin": "#fdf4ff",
    "reaction-tap": "#ecfdf5",
    "fortune-cookie": "#fff7ed",
    "emoji-party": "#fdf2f8",
    "mystery-boxes": "#eff6ff",
    rating: "#fffbeb",
    image: "#f8fafc",
    video: "#0f172a",
    audio: "#f1f5f9",
    "design-rough": "#94a3b833",
  };
  return fills[type] ?? "#ffffff";
}

export function defaultContent(type: string, label: string): Record<string, unknown> {
  const id = () => crypto.randomUUID();
  switch (type) {
    case "heading":
      return { text: "New heading", level: "h2", alignment: "left", color: "#0f172a" };
    case "text":
      return { text: "Enter your text here…", alignment: "left", color: "#334155" };
    case "button":
      return { label: "Continue", actionKind: "nextStep", fill: "#111827", color: "#ffffff" };
    case "card":
      return {
        title: "Info card",
        description: "Short summary learners see first.",
        body: "Add more context here.",
        icon: "💡",
        mediaKind: "icon",
        clickBehavior: "expand",
        fill: "#ffffff",
      };
    case "quote":
      return { text: "The most important idea to remember is…", author: "Course insight", accentColor: "#6366f1" };
    case "list":
      return {
        title: "Key takeaways",
        items: [
          { id: id(), text: "First learning point" },
          { id: id(), text: "Second learning point" },
          { id: id(), text: "Third learning point" },
        ],
        listStyle: "bullet",
      };
    case "image":
      return { url: "", alt: "Image", caption: "" };
    case "video":
      return { url: "", caption: "Video" };
    case "audio":
      return { url: "", caption: "Audio clip" };
    case "multiple-choice":
      return {
        question: "Which statement best matches what you just learned?",
        items: [
          { id: id(), text: "The core idea from this section", isCorrect: true },
          { id: id(), text: "A related but secondary detail", isCorrect: false },
          { id: id(), text: "A common oversimplification", isCorrect: false },
        ],
        options: ["The core idea from this section", "A related but secondary detail", "A common oversimplification"],
        correctIndices: [0],
        fill: "#ffffff",
      };
    case "true-false":
      return {
        question: "The main idea from this section applies in everyday situations.",
        correctAnswer: true,
        trueLabel: "True",
        falseLabel: "False",
      };
    case "flashcard":
      return { frontText: "Question", backText: "Answer", frontBackground: "#f1f5f9", backBackground: "#e2e8f0" };
    case "accordion":
      return {
        items: [
          { id: id(), title: "Section 1", content: "First piece of content." },
          { id: id(), title: "Section 2", content: "More detail when this opens." },
        ],
      };
    case "fill-blank":
      return { promptLabel: "Fill in the blank", sentence: "The capital of France is ___.", answer: "Paris" };
    case "progress":
      return { label: "Lesson progress", value: 40, barColor: "#2563eb", trackColor: "#e2e8f0" };
    case "badge":
      return { title: "Quiz champion", icon: "🏆" };
    case "divider":
      return { thicknessPx: 2, color: "#cbd5e1" };
    case "rating":
      return { question: "How confident are you?", max: 5, value: 3 };
    case "design-rough":
      return { variant: "rectangle", fill: "#94a3b833", stroke: "#1e293b" };
    case "xp-meter":
      return { title: "Experience points", level: 3, currentXp: 120, nextLevelXp: 200 };
    case "streak-tracker":
      return { title: "Learning streak", streakDays: 5, caption: "Keep the chain going." };
    case "leaderboard":
      return {
        title: "Top learners",
        entries: [
          { name: "Alex", score: 980 },
          { name: "Sam", score: 920 },
          { name: "Jordan", score: 880 },
        ],
      };
    case "achievement-grid":
      return {
        title: "Achievements",
        items: [
          { icon: "🎯", label: "First quiz", earned: true },
          { icon: "🔥", label: "7-day streak", earned: false },
          { icon: "🧠", label: "Deep dive", earned: false },
        ],
      };
    case "quest-checklist":
      return { title: "Module quest", items: [{ text: "Skim the objectives" }, { text: "Complete the practice" }, { text: "Pass the check-in" }] };
    case "lucky-spin":
      return { title: "Bonus wheel", items: [{ text: "+10 XP" }, { text: "Hint" }, { text: "Extra retry" }, { text: "Shout-out" }] };
    case "live-poll":
      return { question: "Which topic should we go deeper on next?", options: ["Foundations", "Examples", "Advanced tips"] };
    case "sorting-challenge":
      return { title: "Put the process in order", items: [{ text: "Clarify the goal" }, { text: "Draft a plan" }, { text: "Ship a small slice" }, { text: "Review results" }] };
    case "reaction-tap":
      return { title: "Reaction check", hint: "When the pad turns green, tap as fast as you can." };
    case "scenario-branch":
      return {
        title: "Choose your move",
        description: "A stakeholder pushes back on your timeline. What do you do first?",
        optionA: "Align on scope",
        optionB: "Commit to the date",
      };
    case "connect-pairs":
      return {
        title: "Match the pairs",
        items: [
          { title: "Sprint planning", content: "Time-boxed scope" },
          { title: "Retro", content: "Continuous improvement" },
          { title: "Definition of Done", content: "Shared quality bar" },
        ],
      };
    case "drag-word-fill":
      return { title: "Fill the blanks", sentence: "The capital of France is ___." };
    case "drag-reorder":
      return { title: "Learning loop", items: [{ text: "Discover the need" }, { text: "Define success" }, { text: "Deliver increment" }, { text: "Debrief & adapt" }] };
    case "shape-guess":
      return { title: "What is it?", question: "I live in the sea and have many arms.", options: ["Octopus", "Squid", "Jellyfish"] };
    case "memory-match":
      return { title: "Match the terms", options: ["HTML", "CSS", "ARIA", "A11y"] };
    case "category-drops":
      return { title: "Sort the practices", optionA: "Ceremonies", optionB: "Artifacts" };
    case "fortune-cookie":
      return { title: "Fortune cookie", text: "Ship small. Celebrate smaller." };
    case "mystery-boxes":
      return { title: "Pick a mystery box", options: ["Sticker pack", "Extra break", "Mystery badge"] };
    case "emoji-party":
      return { title: "Emoji party", text: "🎉 ✨ 🦄 🍩 🚀" };
    case "combo-smash":
      return { title: "Combo smash", value: 5 };
    case "triple-slots":
      return { title: "Lucky reels", options: ["🍒", "7️⃣", "🍀"] };
    case "myth-fact-tags":
      return {
        title: "Myth or fact?",
        items: [
          { title: "Multitasking always makes you finish faster.", content: "Myth" },
          { title: "Spaced review beats one long cram session.", content: "Fact" },
        ],
      };
    case "process-unlock":
      return {
        title: "Ship a thin slice",
        items: [
          { title: "1 · Frame", content: "Name the user outcome." },
          { title: "2 · Slice", content: "Cut scope until it fits one cycle." },
          { title: "3 · Ship", content: "Release, watch signals, adjust." },
        ],
      };
    case "tradeoff-teach":
      return { title: "Speed vs depth", optionA: "Ship faster", optionB: "Polish longer" };
    case "spot-bug":
      return { title: "Spot the bug", text: "In HTTP, traffic is always encrypted without TLS." };
    case "best-explanation":
      return {
        title: "Teach APIs to a teammate",
        question: "Which opening line sets them up to learn fastest?",
        options: ["Use a metaphor they already know.", "Start with every acronym.", "Read the RFC aloud."],
      };
    case "hint-ladder":
      return { title: "Hint ladder", items: [{ text: "Tiny hint" }, { text: "Bigger hint" }, { text: "Show the idea" }] };
    case "signal-sort":
      return { title: "Signal sort", optionA: "Signal", optionB: "Noise" };
    case "safety-checklist":
      return { title: "Safety list", items: [{ text: "Unique password" }, { text: "Lock the screen" }, { text: "Verify the sender" }] };
    case "lens-toggle":
      return { title: "Lens toggle", options: ["User", "Business", "Craft"] };
    case "evidence-meter":
      return { title: "Evidence", value: 60, barColor: "#0ea5e9" };
    case "tone-picker":
      return { title: "Tone pick", options: ["Warm & curious", "Crisp & direct", "Silent & avoid"] };
    case "decision-simulator":
      return { title: "Decision", description: "Pick a path, then see what it teaches.", optionA: "Ask for data", optionB: "Ship tonight" };
    case "hotspot-image":
      return { title: "Hotspot image", description: "Tap the markers to learn each region.", url: "", alt: "Hotspot image" };
    case "click-sequence":
      return { title: "Click sequence", items: [{ text: "Open settings" }, { text: "Choose privacy" }, { text: "Save" }] };
    case "case-study":
      return { title: "Case study", description: "A short scene, then a decision.", body: "What would you do first?" };
    case "guided-screenshot":
      return { title: "Guided screenshot", description: "Walk through the screen in order.", url: "", alt: "Screenshot" };
    case "reflection-journal":
      return { title: "Reflection", description: "Write one thing you will try tomorrow." };
    case "confidence-check":
      return { title: "Confidence check", value: 3, max: 5 };
    default:
      return { title: label, description: `A ${label.toLowerCase()} card.`, icon: "▢" };
  }
}
