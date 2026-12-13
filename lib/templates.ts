import { DEFAULT_LESSON_SETTINGS } from "./lesson-settings";
import { blankProject, type OfferKind, type ProjectFile, type Slide } from "./model";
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

function project(name: string, slides: Slide[], offer: OfferKind): ProjectFile {
  const next = blankProject(name);
  next.slides = slides;
  next.offer = offer;
  next.settings = { ...DEFAULT_LESSON_SETTINGS, recipe: true };
  return next;
}

const OFFER_FOR_KIND: Record<Spec["kind"], OfferKind> = {
  skill: "training",
  micro: "lesson",
  onboard: "training",
  scenario: "training",
  workshop: "training",
  assess: "exam",
  comply: "training",
  quest: "training",
  reflect: "lesson",
};

function quiz(question: string, options: string[], correct: number) {
  return {
    question,
    options,
    items: options.map((text, index) => ({ text, isCorrect: index === correct })),
  };
}

function pairs(rows: Array<[string, string]>) {
  return { title: "Match the pairs", items: rows.map(([title, content]) => ({ title, content })) };
}

type Skill = {
  hookTitle: string;
  hookQuestion: string;
  teachTitle: string;
  teachBody: string;
  quizQuestion: string;
  quizOptions: string[];
  quizCorrect: number;
  fixHint: string;
  fixPairs: Array<[string, string]>;
  confidence: string;
  delayed?: { question: string; options: string[]; correct: number };
};

function skillSlides(d: Skill): Slide[] {
  const slides = [
    slide(d.hookTitle, "lesson", [
      placed("heading", 72, 56, { text: d.hookTitle }),
      placed("confidence-check", 72, 180, { title: d.hookQuestion, value: 2 }),
    ]),
    slide(d.teachTitle, "lesson", [
      placed("heading", 72, 48, { text: d.teachTitle }),
      placed("text", 72, 150, { text: d.teachBody }),
      placed("card", 640, 150, { title: "Remember", description: d.fixHint }),
    ]),
    slide("Check", "quiz", [
      placed("heading", 72, 40, { text: "Quick check" }),
      placed("multiple-choice", 72, 150, quiz(d.quizQuestion, d.quizOptions, d.quizCorrect)),
    ]),
    slide("Fix", "lesson", [
      placed("heading", 72, 40, { text: "Fix the mix-up" }),
      placed("text", 72, 140, { text: d.fixHint }),
      placed("connect-pairs", 640, 140, pairs(d.fixPairs)),
    ]),
  ];
  if (d.delayed) {
    slides.push(slide("Recall", "quiz", [
      placed("heading", 72, 40, { text: "A little later" }),
      placed("multiple-choice", 72, 150, quiz(d.delayed.question, d.delayed.options, d.delayed.correct)),
    ]));
  }
  slides.push(slide("Confidence", "result", [
    placed("heading", 72, 72, { text: "How did that feel?" }),
    placed("rating", 72, 200, { question: d.confidence, value: 3 }),
  ]));
  return slides;
}

type Micro = {
  hookTitle: string;
  hookPrompt: string;
  teachTitle: string;
  teachPoints: string[];
  checkQuestion: string;
  checkCorrect: number;
  resultTitle: string;
};

function microSlides(d: Micro): Slide[] {
  return [
    slide(d.hookTitle, "lesson", [
      placed("heading", 72, 72, { text: d.hookTitle }),
      placed("button", 72, 220, { label: d.hookPrompt }),
    ]),
    slide(d.teachTitle, "lesson", [
      placed("heading", 72, 48, { text: d.teachTitle }),
      placed("list", 72, 160, { title: d.teachTitle, items: d.teachPoints.map((text) => ({ text })) }),
    ]),
    slide("Check", "quiz", [
      placed("true-false", 72, 140, { question: d.checkQuestion, correctAnswer: d.checkCorrect === 0 }),
    ]),
    slide("Done", "result", [
      placed("heading", 72, 80, { text: d.resultTitle }),
      placed("badge", 72, 220, { title: d.resultTitle }),
    ]),
  ];
}

type Onboard = {
  welcome: string;
  culture: string;
  tools: string[];
  role: string;
  gateQuestion: string;
  gateOptions: string[];
  gateCorrect: number;
};

function onboardSlides(d: Onboard): Slide[] {
  return [
    slide("Welcome", "lesson", [
      placed("heading", 72, 56, { text: d.welcome }),
      placed("text", 72, 170, { text: d.culture }),
    ]),
    slide("Tools", "lesson", [
      placed("heading", 72, 48, { text: "What you will use" }),
      placed("list", 72, 160, { title: "Setup", items: d.tools.map((text) => ({ text })) }),
    ]),
    slide("Your role", "lesson", [
      placed("heading", 72, 64, { text: "Your role" }),
      placed("text", 72, 180, { text: d.role }),
    ]),
    slide("Gate", "quiz", [
      placed("heading", 72, 40, { text: "Before you start" }),
      placed("multiple-choice", 72, 150, quiz(d.gateQuestion, d.gateOptions, d.gateCorrect)),
    ]),
  ];
}

type Scenario = {
  hookTitle: string;
  hookContext: string;
  debriefTitle: string;
  debriefBody: string;
  gateQuestion: string;
  gateOptions: string[];
  gateCorrect: number;
};

function scenarioSlides(d: Scenario): Slide[] {
  return [
    slide(d.hookTitle, "lesson", [
      placed("heading", 72, 56, { text: d.hookTitle }),
      placed("text", 72, 170, { text: d.hookContext }),
    ]),
    slide("Choose", "lesson", [
      placed("scenario-branch", 72, 80, {
        title: d.hookTitle,
        description: d.hookContext,
        optionA: d.gateOptions[d.gateCorrect] ?? "The careful move",
        optionB: d.gateOptions.find((_, index) => index !== d.gateCorrect) ?? "The other move",
      }),
    ]),
    slide(d.debriefTitle, "lesson", [
      placed("heading", 72, 64, { text: d.debriefTitle }),
      placed("text", 72, 180, { text: d.debriefBody }),
    ]),
    slide("Gate", "quiz", [
      placed("multiple-choice", 72, 120, quiz(d.gateQuestion, d.gateOptions, d.gateCorrect)),
    ]),
  ];
}

type Workshop = {
  demoTitle: string;
  practiceTitle: string;
  reflectPrompt: string;
  applyQuestion: string;
  applyOptions: string[];
  applyCorrect: number;
};

function workshopSlides(d: Workshop): Slide[] {
  return [
    slide(d.demoTitle, "lesson", [
      placed("heading", 72, 64, { text: d.demoTitle }),
      placed("text", 72, 180, { text: "Watch the move, then try it yourself on the next page." }),
    ]),
    slide(d.practiceTitle, "lesson", [
      placed("heading", 72, 56, { text: d.practiceTitle }),
      placed("live-poll", 72, 170, { question: d.applyQuestion, options: d.applyOptions }),
    ]),
    slide("Reflect", "lesson", [
      placed("heading", 72, 64, { text: "Reflect" }),
      placed("reflection-journal", 72, 170, { prompt: d.reflectPrompt }),
    ]),
    slide("Apply", "quiz", [
      placed("multiple-choice", 72, 120, quiz(d.applyQuestion, d.applyOptions, d.applyCorrect)),
    ]),
  ];
}

type Assess = {
  preQuestion: string;
  preOptions: string[];
  preCorrect: number;
  teachTitle: string;
  teachBody: string;
  postQuestion: string;
  postOptions: string[];
  postCorrect: number;
};

function assessSlides(d: Assess): Slide[] {
  return [
    slide("Pretest", "quiz", [
      placed("heading", 72, 40, { text: "What do you already know?" }),
      placed("multiple-choice", 72, 150, quiz(d.preQuestion, d.preOptions, d.preCorrect)),
    ]),
    slide(d.teachTitle, "lesson", [
      placed("heading", 72, 64, { text: d.teachTitle }),
      placed("text", 72, 180, { text: d.teachBody }),
    ]),
    slide("Posttest", "quiz", [
      placed("heading", 72, 40, { text: "Check again" }),
      placed("multiple-choice", 72, 150, quiz(d.postQuestion, d.postOptions, d.postCorrect)),
    ]),
  ];
}

type Comply = {
  policyTitle: string;
  policyPoints: string[];
  scenarioContext: string;
  testQuestion: string;
  testOptions: string[];
  testCorrect: number;
};

function complySlides(d: Comply): Slide[] {
  return [
    slide(d.policyTitle, "lesson", [
      placed("heading", 72, 48, { text: d.policyTitle }),
      placed("list", 72, 160, { title: "Rules", items: d.policyPoints.map((text) => ({ text })) }),
    ]),
    slide("Scenario", "lesson", [
      placed("heading", 72, 64, { text: "A real moment" }),
      placed("text", 72, 180, { text: d.scenarioContext }),
    ]),
    slide("Gate", "quiz", [
      placed("multiple-choice", 72, 120, quiz(d.testQuestion, d.testOptions, d.testCorrect)),
    ]),
    slide("Pass", "result", [
      placed("badge", 72, 200, { title: `${d.policyTitle} passed` }),
    ]),
  ];
}

type Quest = {
  questTitle: string;
  questSteps: string[];
  bossQuestion: string;
  bossOptions: string[];
  bossCorrect: number;
  rewardLabel: string;
};

function questSlides(d: Quest): Slide[] {
  return [
    slide(d.questTitle, "lesson", [
      placed("heading", 72, 48, { text: d.questTitle }),
      placed("xp-meter", 72, 160),
    ]),
    slide("Path", "lesson", [
      placed("quest-checklist", 72, 80, { title: d.questTitle, items: d.questSteps.map((text) => ({ text })) }),
    ]),
    slide("Boss", "quiz", [
      placed("multiple-choice", 72, 120, quiz(d.bossQuestion, d.bossOptions, d.bossCorrect)),
    ]),
    slide("Reward", "result", [
      placed("badge", 72, 200, { title: d.rewardLabel }),
    ]),
  ];
}

type Reflect = { teachTitle: string; teachBody: string; journalPrompt: string; confidencePrompt: string };

function reflectSlides(d: Reflect): Slide[] {
  return [
    slide(d.teachTitle, "lesson", [
      placed("heading", 72, 56, { text: d.teachTitle }),
      placed("text", 72, 170, { text: d.teachBody }),
    ]),
    slide("Journal", "lesson", [
      placed("reflection-journal", 72, 80, { prompt: d.journalPrompt }),
    ]),
    slide("Shift", "result", [
      placed("confidence-check", 72, 160, { title: d.confidencePrompt, value: 3 }),
    ]),
  ];
}

type Spec =
  | ({ kind: "skill"; id: string; name: string; description: string; emoji: string; category: string } & Skill)
  | ({ kind: "micro"; id: string; name: string; description: string; emoji: string; category: string } & Micro)
  | ({ kind: "onboard"; id: string; name: string; description: string; emoji: string; category: string } & Onboard)
  | ({ kind: "scenario"; id: string; name: string; description: string; emoji: string; category: string } & Scenario)
  | ({ kind: "workshop"; id: string; name: string; description: string; emoji: string; category: string } & Workshop)
  | ({ kind: "assess"; id: string; name: string; description: string; emoji: string; category: string } & Assess)
  | ({ kind: "comply"; id: string; name: string; description: string; emoji: string; category: string } & Comply)
  | ({ kind: "quest"; id: string; name: string; description: string; emoji: string; category: string } & Quest)
  | ({ kind: "reflect"; id: string; name: string; description: string; emoji: string; category: string } & Reflect);

const CATALOG: Spec[] = [
  { kind: "skill", id: "skill-builder-coding", name: "Skill Builder: Coding basics", description: "Variables & types · hook, teach, quiz, fix, then confidence.", emoji: "💻", category: "Mastery", hookTitle: "Ready to code?", hookQuestion: "How confident are you with variables?", teachTitle: "Variables & types", teachBody: "Use const for values that do not change. typeof returns the type of a value.", quizQuestion: "Which keyword declares a constant in JavaScript?", quizOptions: ["var", "const", "let", "static"], quizCorrect: 1, fixHint: "const is block-scoped and cannot be reassigned.", fixPairs: [["const", "Immutable binding"], ["let", "Reassignable"]], confidence: "How confident are you declaring variables now?" },
  { kind: "skill", id: "skill-builder-sales", name: "Skill Builder: Sales discovery", description: "Ask before you pitch — SPIN practice.", emoji: "🤝", category: "Mastery", hookTitle: "Discovery first", hookQuestion: "Do you lead with product or pain?", teachTitle: "SPIN discovery", teachBody: "Situation, Problem, Implication, Need-payoff. Ask before you tell.", quizQuestion: "What should come first in a discovery call?", quizOptions: ["Demo", "Pricing", "Open questions", "Contract"], quizCorrect: 2, fixHint: "Open questions uncover pain before you propose.", fixPairs: [["Situation", "Context questions"], ["Problem", "Pain questions"]], confidence: "Confidence running discovery on your next call?" },
  { kind: "skill", id: "skill-builder-leadership", name: "Skill Builder: Leadership feedback", description: "SBI feedback model and a practice loop.", emoji: "🎯", category: "Mastery", hookTitle: "Feedback that lands", hookQuestion: "Have you used SBI before?", teachTitle: "SBI framework", teachBody: "Situation: when and where. Behavior: the observable action. Impact: the effect on the team or goal.", quizQuestion: "Which part of SBI describes what you saw?", quizOptions: ["Situation", "Behavior", "Impact", "Intent"], quizCorrect: 1, fixHint: "Behavior must be observable — not a guess about intent.", fixPairs: [["Situation", "Context"], ["Impact", "Consequence"]], confidence: "Ready to give SBI feedback this week?" },
  { kind: "skill", id: "skill-builder-customer", name: "Skill Builder: Customer empathy", description: "Listen, mirror, then solve.", emoji: "💬", category: "Mastery", hookTitle: "Customer on the line", hookQuestion: "Mirror feelings or jump to fixes?", teachTitle: "Listen, mirror, solve", teachBody: "Acknowledge the emotion, paraphrase the issue, then offer one clear next step.", quizQuestion: "Best first response to an angry customer?", quizOptions: ["Policy quote", "Empathy and paraphrase", "Transfer", "Discount"], quizCorrect: 1, fixHint: "Validation reduces escalation before solutions.", fixPairs: [["Mirror", "Reflect feeling"], ["Solve", "One next step"]], confidence: "Confidence de-escalating tough calls?" },
  { kind: "skill", id: "skill-builder-data", name: "Skill Builder: Data literacy", description: "Metrics versus dimensions.", emoji: "📊", category: "Mastery", hookTitle: "Read the chart", hookQuestion: "Can you spot the metric?", teachTitle: "Metrics vs dimensions", teachBody: "Metrics aggregate, like revenue or count. Dimensions slice, like region or product.", quizQuestion: "Which is a metric?", quizOptions: ["Country", "Product line", "Total revenue", "Week number"], quizCorrect: 2, fixHint: "Metrics answer how much. Dimensions answer which slice.", fixPairs: [["Metric", "Aggregated number"], ["Dimension", "Category"]], confidence: "Confidence reading dashboard tiles?" },
  { kind: "micro", id: "micro-sprint-product", name: "Micro Sprint: Product tip", description: "One feature in four short beats.", emoji: "⚡", category: "Micro", hookTitle: "60-second feature", hookPrompt: "Tap when you are ready", teachTitle: "Smart collections", teachPoints: ["Group assets by campaign", "Share one link with stakeholders", "Auto-sync from Express"], checkQuestion: "Smart collections sync automatically from Express.", checkCorrect: 0, resultTitle: "Feature unlocked" },
  { kind: "micro", id: "micro-sprint-safety", name: "Micro Sprint: Safety moment", description: "A two-minute PPE pulse.", emoji: "🦺", category: "Micro", hookTitle: "Before you start", hookPrompt: "Ready for a safety check?", teachTitle: "PPE essentials", teachPoints: ["Hard hat in active zones", "Safety glasses when cutting", "Report hazards immediately"], checkQuestion: "Safety glasses are optional when using power tools.", checkCorrect: 1, resultTitle: "Stay safe today" },
  { kind: "micro", id: "micro-sprint-tool", name: "Micro Sprint: Tool shortcut", description: "One keyboard shortcut, four beats.", emoji: "⌨️", category: "Micro", hookTitle: "Save 10 clicks", hookPrompt: "Hit ready when set", teachTitle: "Duplicate layer", teachPoints: ["Select the layer", "Press Ctrl+D (Cmd+D on Mac)", "Drag to reposition"], checkQuestion: "Ctrl+D duplicates the selected layer.", checkCorrect: 0, resultTitle: "Shortcut saved" },
  { kind: "micro", id: "micro-sprint-policy", name: "Micro Sprint: Policy pulse", description: "One remote-work rule, then a check.", emoji: "📋", category: "Micro", hookTitle: "Policy in 60s", hookPrompt: "Ready?", teachTitle: "Remote access", teachPoints: ["VPN required off-site", "Lock the screen when away", "No shared credentials"], checkQuestion: "VPN is optional on public Wi-Fi.", checkCorrect: 1, resultTitle: "Policy pulse complete" },
  { kind: "micro", id: "micro-sprint-habit", name: "Micro Sprint: Daily habit", description: "Plant one two-minute habit.", emoji: "🌱", category: "Micro", hookTitle: "One small step", hookPrompt: "Tap when committed", teachTitle: "2-minute rule", teachPoints: ["Shrink the task to 2 minutes", "Same time each day", "Celebrate completion"], checkQuestion: "The 2-minute rule helps overcome procrastination.", checkCorrect: 0, resultTitle: "Habit planted" },
  { kind: "skill", id: "spaced-mastery-vocab", name: "Spaced Mastery: Vocabulary", description: "Learn the term, then recall it later.", emoji: "📖", category: "Mastery", hookTitle: "Word sprint", hookQuestion: "Ready for new terms?", teachTitle: "Key terms", teachBody: "Active recall beats re-reading. Test yourself soon after learning.", quizQuestion: "Active recall means…", quizOptions: ["Re-reading notes", "Testing yourself", "Highlighting", "Skimming"], quizCorrect: 1, fixHint: "Retrieval strengthens memory more than exposure.", fixPairs: [["Recall", "Pull from memory"], ["Review", "Passive read"]], confidence: "Confidence using these terms?", delayed: { question: "Which technique strengthens memory most?", options: ["Highlighting", "Active recall", "Copying slides", "Listening only"], correct: 1 } },
  { kind: "skill", id: "spaced-mastery-compliance", name: "Spaced Mastery: Compliance facts", description: "A policy fact, then a later check.", emoji: "✅", category: "Mastery", hookTitle: "Compliance essentials", hookQuestion: "Know the reporting window?", teachTitle: "Incident reporting", teachBody: "Report security incidents within 24 hours via the portal.", quizQuestion: "Report incidents within…", quizOptions: ["1 hour", "24 hours", "1 week", "Never"], quizCorrect: 1, fixHint: "The window is 24 hours. Escalate if you are unsure.", fixPairs: [["Portal", "Official channel"], ["Chat only", "Not sufficient"]], confidence: "Confidence reporting an incident?", delayed: { question: "The official incident channel is…", options: ["Personal email", "Security portal", "Social media", "Chat only"], correct: 1 } },
  { kind: "skill", id: "spaced-mastery-product", name: "Spaced Mastery: Product facts", description: "Tier differences, then a delayed quiz.", emoji: "📦", category: "Mastery", hookTitle: "Know your tiers", hookQuestion: "Pro vs Enterprise?", teachTitle: "Tier differences", teachBody: "Pro includes team sharing. Enterprise adds SSO, audit logs, and dedicated support.", quizQuestion: "SSO is available on…", quizOptions: ["Free", "Pro", "Enterprise", "All tiers"], quizCorrect: 2, fixHint: "Enterprise adds SSO and audit.", fixPairs: [["Pro", "Team sharing"], ["Enterprise", "SSO and audit"]], confidence: "Confidence explaining tiers?", delayed: { question: "Audit logs ship with…", options: ["Free", "Pro only", "Enterprise", "None"], correct: 2 } },
  { kind: "skill", id: "spaced-mastery-safety", name: "Spaced Mastery: Safety drills", description: "Evacuation order, then a later check.", emoji: "🚨", category: "Mastery", hookTitle: "Evac ready?", hookQuestion: "Know your assembly point?", teachTitle: "Evacuation order", teachBody: "Alarm, nearest exit, assembly point, then a head count.", quizQuestion: "After exiting, go to…", quizOptions: ["Parking lot", "Assembly point", "Cafeteria", "Home"], quizCorrect: 1, fixHint: "The assembly point is where the head count happens.", fixPairs: [["Exit", "Nearest safe route"], ["Assembly", "Head count"]], confidence: "Confidence during a drill?", delayed: { question: "First action when the alarm sounds?", options: ["Finish the email", "Use the elevator", "Nearest exit", "Hide"], correct: 2 } },
  { kind: "skill", id: "spaced-mastery-refresh", name: "Spaced Mastery: Skills refresh", description: "An annual refresher with a later recall.", emoji: "🔄", category: "Mastery", hookTitle: "Annual refresh", hookQuestion: "Still sharp on the basics?", teachTitle: "Core workflow", teachBody: "Plan, execute, review, document. Never skip the review.", quizQuestion: "Which step prevents repeat mistakes?", quizOptions: ["Plan", "Execute", "Review", "Skip"], quizCorrect: 2, fixHint: "Review captures the lessons.", fixPairs: [["Review", "Capture lessons"], ["Document", "Share knowledge"]], confidence: "Confidence on the core workflow?", delayed: { question: "Which missing step causes repeats?", options: ["Plan", "Review", "Execute", "None"], correct: 1 } },
  { kind: "onboard", id: "onboarding-team", name: "Onboarding: Meet the team", description: "Welcome, tools, role, then a gate.", emoji: "👥", category: "Onboarding", welcome: "Welcome to the team", culture: "We ship iteratively, give direct feedback, and celebrate wins.", tools: ["Slack #general", "Notion wiki", "Jira board"], role: "You own feature delivery from spec to release.", gateQuestion: "Where do we document decisions?", gateOptions: ["Random chats", "Notion wiki", "Personal notes", "Nowhere"], gateCorrect: 1 },
  { kind: "onboard", id: "onboarding-product", name: "Onboarding: Product 101", description: "Product pillars for a new hire.", emoji: "🚀", category: "Onboarding", welcome: "Welcome to the product org", culture: "Users first — validate before you build.", tools: ["Figma", "Amplitude", "Linear"], role: "Partner with design and engineering on outcomes.", gateQuestion: "We validate ideas by…", gateOptions: ["Building first", "User research", "Guessing", "Copying rivals only"], gateCorrect: 1 },
  { kind: "onboard", id: "onboarding-culture", name: "Onboarding: Culture codes", description: "Values and norms for day one.", emoji: "🌟", category: "Onboarding", welcome: "Our culture in action", culture: "Candor with care — challenge ideas, respect people.", tools: ["Values deck", "ERG groups", "All-hands"], role: "Model psychological safety on your squad.", gateQuestion: "Candor with care means…", gateOptions: ["Avoid conflict", "Attack people", "Challenge ideas respectfully", "Stay silent"], gateCorrect: 2 },
  { kind: "onboard", id: "onboarding-tools", name: "Onboarding: Tools setup", description: "Get the stack configured.", emoji: "🛠️", category: "Onboarding", welcome: "Tooling setup", culture: "Secure defaults — MFA everywhere.", tools: ["Okta SSO", "1Password", "VPN client"], role: "Keep credentials out of tickets and chat.", gateQuestion: "MFA is…", gateOptions: ["Optional", "Required", "For admins only", "Deprecated"], gateCorrect: 1 },
  { kind: "onboard", id: "onboarding-role", name: "Onboarding: Role clarity", description: "What success looks like in 90 days.", emoji: "🎯", category: "Onboarding", welcome: "Your first 90 days", culture: "Ask questions early. Blockers are team problems.", tools: ["30-60-90 plan", "Buddy channel", "Goals doc"], role: "Ship one meaningful improvement by day 60.", gateQuestion: "Best way to unblock yourself?", gateOptions: ["Wait silently", "Ask your buddy or lead", "Quit", "Guess"], gateCorrect: 1 },
  { kind: "scenario", id: "scenario-ethics", name: "Scenario: Ethics at work", description: "A vendor gift during an open RFP.", emoji: "⚖️", category: "Scenario", hookTitle: "Gift from a vendor", hookContext: "A vendor offers front-row tickets during an RFP. Procurement is still open.", debriefTitle: "Debrief", debriefBody: "Decline gifts that could influence procurement. Log it and escalate.", gateQuestion: "Correct action during an RFP?", gateOptions: ["Accept the tickets", "Decline and disclose", "Share with the team", "Ignore it"], gateCorrect: 1 },
  { kind: "scenario", id: "scenario-conflict", name: "Scenario: Team conflict", description: "A loud architecture argument in standup.", emoji: "🤼", category: "Scenario", hookTitle: "Hot debate in standup", hookContext: "Two engineers argue loudly about architecture in front of the squad.", debriefTitle: "Facilitation debrief", debriefBody: "Pause, restate the goal, and take the detailed debate offline.", gateQuestion: "Best immediate move?", gateOptions: ["Pick a winner", "Pause and take it offline", "Cancel standup forever", "Assign blame"], gateCorrect: 1 },
  { kind: "scenario", id: "scenario-crisis", name: "Scenario: Crisis comms", description: "Checkout is down and mentions are spiking.", emoji: "📣", category: "Scenario", hookTitle: "Service down", hookContext: "Checkout fails for every EU customer. Social mentions are spiking.", debriefTitle: "Comms debrief", debriefBody: "Acknowledge the impact, share an ETA, skip the blame, and update often.", gateQuestion: "The first public message should…", gateOptions: ["Blame the vendor", "Acknowledge and share an ETA", "Stay silent", "Delete the posts"], gateCorrect: 1 },
  { kind: "scenario", id: "scenario-negotiation", name: "Scenario: Negotiation", description: "Extra scope, same deadline.", emoji: "📝", category: "Scenario", hookTitle: "Scope vs deadline", hookContext: "The client wants two extra features without moving the date.", debriefTitle: "Negotiation debrief", debriefBody: "Separate interests from positions. Trade scope for time or budget.", gateQuestion: "Best anchor?", gateOptions: ["Free work", "Trade scope or date", "Quit", "Hide the risk"], gateCorrect: 1 },
  { kind: "scenario", id: "scenario-clinical", name: "Scenario: Clinical handoff", description: "A shift change that needs SBAR.", emoji: "🏥", category: "Scenario", hookTitle: "Shift change", hookContext: "A patient has a rising lactate. The incoming nurse asks for an update mid-task.", debriefTitle: "SBAR debrief", debriefBody: "Use SBAR: Situation, Background, Assessment, Recommendation.", gateQuestion: "Handoff format?", gateOptions: ["SBAR", "Wing it", "Text only", "Skip it"], gateCorrect: 0 },
  { kind: "workshop", id: "workshop-design", name: "Workshop: Design critique", description: "Demo, practice, reflect, then apply.", emoji: "🎨", category: "Workshop", demoTitle: "Critique demo", practiceTitle: "Try a critique", reflectPrompt: "What feedback landed best?", applyQuestion: "Critiques should focus on…", applyOptions: ["People", "Goals and users", "Personal taste only", "Speed only"], applyCorrect: 1 },
  { kind: "workshop", id: "workshop-facilitation", name: "Workshop: Facilitation basics", description: "Keep a room on the agenda.", emoji: "🗣️", category: "Workshop", demoTitle: "Agenda demo", practiceTitle: "Timebox practice", reflectPrompt: "Where did the energy drop?", applyQuestion: "When discussion drifts you should…", applyOptions: ["Let it run", "Park it and move on", "End early always", "Assign blame"], applyCorrect: 1 },
  { kind: "workshop", id: "workshop-coding-lab", name: "Workshop: Coding lab", description: "A guided API exercise.", emoji: "👩‍💻", category: "Workshop", demoTitle: "API walkthrough", practiceTitle: "Build the endpoint", reflectPrompt: "What tripped you up?", applyQuestion: "A REST GET should be…", applyOptions: ["Idempotent", "Cached forever", "An encrypted body only", "Deprecated"], applyCorrect: 0 },
  { kind: "workshop", id: "workshop-sales-roleplay", name: "Workshop: Sales roleplay", description: "Practice a discovery call.", emoji: "🎭", category: "Workshop", demoTitle: "Discovery demo", practiceTitle: "Roleplay round", reflectPrompt: "Which question opened the most?", applyQuestion: "Open questions are…", applyOptions: ["Yes or no", "Broad and exploratory", "Always scripted", "Avoided"], applyCorrect: 1 },
  { kind: "workshop", id: "workshop-feedback", name: "Workshop: Feedback lab", description: "Practice SBI in pairs.", emoji: "💡", category: "Workshop", demoTitle: "SBI demo", practiceTitle: "Pair feedback", reflectPrompt: "How did the receiver react?", applyQuestion: "SBI Impact describes…", applyOptions: ["A guess about intent", "The effect on the team or goal", "Personality", "Gossip"], applyCorrect: 1 },
  { kind: "assess", id: "assessment-first-math", name: "Assessment First: Math refresh", description: "Pretest, teach the gap, then posttest.", emoji: "➗", category: "Mastery", preQuestion: "What is 20% of 150?", preOptions: ["20", "30", "40", "50"], preCorrect: 1, teachTitle: "Percent of a number", teachBody: "Turn the percent into a decimal (20% = 0.2), then multiply: 0.2 × 150 = 30.", postQuestion: "What is 15% of 200?", postOptions: ["15", "25", "30", "35"], postCorrect: 2 },
  { kind: "assess", id: "assessment-first-language", name: "Assessment First: Grammar check", description: "Find the agreement gap, then fix it.", emoji: "🔤", category: "Mastery", preQuestion: "Choose the correct verb: The team ___ ready.", preOptions: ["is", "are", "were", "be"], preCorrect: 0, teachTitle: "Collective nouns", teachBody: "In US English, a collective noun often takes a singular verb: The team is…", postQuestion: "The committee ___ voting today.", postOptions: ["is", "are", "were", "have"], postCorrect: 0 },
  { kind: "assess", id: "assessment-first-software", name: "Assessment First: Git basics", description: "Commit versus push, diagnosed first.", emoji: "🔀", category: "Mastery", preQuestion: "git push sends commits to…", preOptions: ["Local only", "The remote", "Trash", "Nowhere"], preCorrect: 1, teachTitle: "Commit vs push", teachBody: "commit saves locally. push uploads those commits to the remote.", postQuestion: "After commit, the changes are on the remote automatically.", postOptions: ["True", "False"], postCorrect: 1 },
  { kind: "assess", id: "assessment-first-policy", name: "Assessment First: Data policy", description: "Test how PII should be handled.", emoji: "🔒", category: "Mastery", preQuestion: "Customer emails in Slack are…", preOptions: ["Public", "PII — handle carefully", "Optional", "Marketing data"], preCorrect: 1, teachTitle: "PII handling", teachBody: "Treat emails as PII. Minimize exposure and use approved tools only.", postQuestion: "Share a customer list from personal email?", postOptions: ["Yes", "No", "Sometimes", "If it is encrypted, always"], postCorrect: 1 },
  { kind: "assess", id: "assessment-first-skills", name: "Assessment First: Excel skills", description: "Lookup functions, pretest first.", emoji: "📈", category: "Mastery", preQuestion: "Which finds a value in a table?", preOptions: ["SUM", "VLOOKUP", "CONCAT", "LEN"], preCorrect: 1, teachTitle: "Lookup functions", teachBody: "VLOOKUP searches the first column. XLOOKUP is more flexible in modern Excel.", postQuestion: "XLOOKUP replaces many VLOOKUP limitations.", postOptions: ["True", "False"], postCorrect: 0 },
  { kind: "comply", id: "compliance-harassment", name: "Compliance Gate: Anti-harassment", description: "A must-pass harassment policy.", emoji: "🛡️", category: "Compliance", policyTitle: "Anti-harassment policy", policyPoints: ["Zero tolerance for harassment", "Report via the HR portal", "Retaliation is prohibited"], scenarioContext: "A colleague keeps sending unwanted messages after you said stop.", testQuestion: "Correct response?", testOptions: ["Ignore it forever", "Report via the HR portal", "Retaliate", "Share it publicly first"], testCorrect: 1 },
  { kind: "comply", id: "compliance-privacy", name: "Compliance Gate: Privacy", description: "Minimum data, then a pass gate.", emoji: "🔐", category: "Compliance", policyTitle: "Privacy essentials", policyPoints: ["Collect the minimum data", "Honor deletion requests", "Document the lawful basis"], scenarioContext: "Marketing asks for a full export of every user email, with no ticket.", testQuestion: "You should…", testOptions: ["Send it immediately", "Verify the lawful basis and the process", "Post it in chat", "Refuse without review"], testCorrect: 1 },
  { kind: "comply", id: "compliance-safety", name: "Compliance Gate: Workplace safety", description: "Hazards, PPE, and a pass gate.", emoji: "⚠️", category: "Compliance", policyTitle: "Safety rules", policyPoints: ["Report hazards immediately", "PPE is required in marked zones", "Keep exits clear"], scenarioContext: "There is a spill in the aisle and no sign. A meeting starts in five minutes.", testQuestion: "First action?", testOptions: ["Ignore it for the meeting", "Secure the area and report it", "Walk through the spill", "Blame someone"], testCorrect: 1 },
  { kind: "comply", id: "compliance-financial", name: "Compliance Gate: Financial conduct", description: "Material nonpublic information.", emoji: "💼", category: "Compliance", policyTitle: "Financial conduct", policyPoints: ["Do not trade on material nonpublic information", "Pre-clear trades", "Disclose conflicts"], scenarioContext: "You see unpublished earnings in a draft deck.", testQuestion: "You may…", testOptions: ["Buy the stock immediately", "Share the tip with a friend", "Do nothing and follow the policy", "Tweet a hint"], testCorrect: 2 },
  { kind: "comply", id: "compliance-health", name: "Compliance Gate: Health info", description: "Minimum necessary access to health records.", emoji: "🏥", category: "Compliance", policyTitle: "Health information", policyPoints: ["Minimum necessary access", "No photos of records", "Keep devices secure"], scenarioContext: "A teammate asks for a patient name to win a bet.", testQuestion: "Correct response?", testOptions: ["Share the name", "Refuse, and report it if needed", "Share initials only", "Post it in the group chat"], testCorrect: 1 },
  { kind: "quest", id: "quest-product", name: "Quest: Product launch", description: "XP, a boss question, then a reward.", emoji: "🏆", category: "Quest", questTitle: "Launch quest", questSteps: ["Watch the teaser", "Try the feature", "Share feedback"], bossQuestion: "Smart collections help teams ___ assets.", bossOptions: ["delete", "organize", "ignore", "hide"], bossCorrect: 1, rewardLabel: "Launch hero" },
  { kind: "quest", id: "quest-culture", name: "Quest: Culture week", description: "A culture path with a boss question.", emoji: "🎉", category: "Quest", questTitle: "Culture quest", questSteps: ["Join an ERG event", "Shout out a teammate", "Share a value story"], bossQuestion: "Psychological safety means it is safe to ___ ideas.", bossOptions: ["hide", "challenge", "attack", "ignore"], bossCorrect: 1, rewardLabel: "Culture champion" },
  { kind: "quest", id: "quest-skills", name: "Quest: Skills upgrade", description: "Practice, teach, then level up.", emoji: "⬆️", category: "Quest", questTitle: "Skill upgrade", questSteps: ["Pick one skill", "Practice for 10 minutes", "Teach a peer"], bossQuestion: "Teaching others ___ your mastery.", bossOptions: ["weakens", "reinforces", "replaces", "blocks"], bossCorrect: 1, rewardLabel: "Skill level up" },
  { kind: "quest", id: "quest-onboarding", name: "Quest: Onboarding adventure", description: "A new-hire quest line.", emoji: "🗺️", category: "Quest", questTitle: "Onboarding quest", questSteps: ["Meet your buddy", "Set up your tools", "Ship a tiny win"], bossQuestion: "The best person for a blocker is usually your ___.", bossOptions: ["buddy", "random stranger", "nobody", "social feed"], bossCorrect: 0, rewardLabel: "Onboarding complete" },
  { kind: "quest", id: "quest-compliance", name: "Quest: Compliance hero", description: "A compliance refresh as a quest.", emoji: "🦸", category: "Quest", questTitle: "Compliance quest", questSteps: ["Read the policy delta", "Spot the risk", "Run a report drill"], bossQuestion: "Report incidents through the official ___.", bossOptions: ["portal", "meme", "guess", "delay"], bossCorrect: 0, rewardLabel: "Compliance hero" },
  { kind: "reflect", id: "reflective-leadership", name: "Reflective: Leadership moment", description: "A decision, a journal, a confidence shift.", emoji: "🧭", category: "Reflective", teachTitle: "Leadership pause", teachBody: "Slow down before a high-stakes call. Name the stakes, the options, and the values.", journalPrompt: "Describe one decision this week. What would you redo?", confidencePrompt: "Confidence leading tough conversations?" },
  { kind: "reflect", id: "reflective-wellbeing", name: "Reflective: Wellbeing check-in", description: "Energy, boundaries, and one experiment.", emoji: "🌿", category: "Reflective", teachTitle: "Energy audit", teachBody: "Notice what drains you and what fuels you. Boundaries protect a pace you can keep.", journalPrompt: "What drained you most this week? Name one boundary to try.", confidencePrompt: "Confidence protecting your energy?" },
  { kind: "reflect", id: "reflective-change", name: "Reflective: Change readiness", description: "Name where you are on the change curve.", emoji: "🔄", category: "Reflective", teachTitle: "Change curve", teachBody: "Denial, resistance, exploration, commitment. Name where you are.", journalPrompt: "What worries you about the change? What opportunity do you see?", confidencePrompt: "Confidence navigating this change?" },
  { kind: "reflect", id: "reflective-feedback", name: "Reflective: Feedback received", description: "Turn one piece of feedback into an experiment.", emoji: "📬", category: "Reflective", teachTitle: "Feedback loop", teachBody: "Separate the signal from the noise. Pick one behavior to try.", journalPrompt: "What feedback stuck with you? What tiny experiment will you run?", confidencePrompt: "Confidence acting on feedback?" },
  { kind: "reflect", id: "reflective-learning", name: "Reflective: Learning habit", description: "How you learn, and what to repeat.", emoji: "📚", category: "Reflective", teachTitle: "How you learn best", teachBody: "Mix active recall, spacing, and teaching someone else. Cut passive re-reading.", journalPrompt: "When did you learn fastest recently? What conditions helped?", confidencePrompt: "Confidence designing your next learning sprint?" },
];

function slidesOf(spec: Spec): Slide[] {
  switch (spec.kind) {
    case "skill":
      return skillSlides(spec);
    case "micro":
      return microSlides(spec);
    case "onboard":
      return onboardSlides(spec);
    case "scenario":
      return scenarioSlides(spec);
    case "workshop":
      return workshopSlides(spec);
    case "assess":
      return assessSlides(spec);
    case "comply":
      return complySlides(spec);
    case "quest":
      return questSlides(spec);
    case "reflect":
      return reflectSlides(spec);
  }
}

export const STARTER_TEMPLATES: StarterTemplate[] = CATALOG.map((spec) => {
  const slides = slidesOf(spec);
  return {
    id: spec.id,
    name: spec.name,
    description: spec.description,
    emoji: spec.emoji,
    category: spec.category,
    slides: slides.length,
    build: () => project(spec.name, slidesOf(spec), OFFER_FOR_KIND[spec.kind]),
  };
});

export const TEMPLATE_CATEGORIES = ["All", "Mastery", "Micro", "Onboarding", "Scenario", "Workshop", "Compliance", "Quest", "Reflective"];
