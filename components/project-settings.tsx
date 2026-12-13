"use client";

import {
  DEFAULT_LESSON_SETTINGS,
  PLAYER_TEMPLATES,
  THEMES,
  lessonSettingsOf,
  withLessonSettings,
  type LessonSettings,
} from "@/lib/lesson-settings";
import type { ProjectFile } from "@/lib/model";

export function ProjectSettingsView({
  project,
  onChange,
  onBack,
}: {
  project: ProjectFile;
  onChange: (project: ProjectFile) => void;
  onBack: () => void;
}) {
  const settings = lessonSettingsOf(project);
  const set = <K extends keyof LessonSettings>(key: K, value: LessonSettings[K]) => {
    onChange(withLessonSettings(project, { [key]: value }));
  };

  return (
    <div className="home">
      <header className="topbar home-bar">
        <button className="quiet" type="button" onClick={onBack}>Back</button>
        <div className="word">Project settings</div>
        <span className="status">{project.name}</span>
      </header>
      <main className="home-body settings-body">
        <section>
          <h2>Preview player</h2>
          <p className="status">How the published lesson is framed. This does not change the cards on the canvas.</p>
          <div className="template-grid">
            {PLAYER_TEMPLATES.map((item) => (
              <button
                key={item.id}
                className={settings.playerTemplate === item.id ? "choice on" : "choice"}
                type="button"
                onClick={() => set("playerTemplate", item.id)}
              >
                <strong>{item.name}</strong>
                <span>{item.description}</span>
              </button>
            ))}
          </div>
          <label className="field check">
            <input
              type="checkbox"
              checked={settings.stackSlideCards}
              onChange={(event) => set("stackSlideCards", event.target.checked)}
            />
            Stack cards vertically in the player (Forms-style). Editor layout stays the same.
          </label>
        </section>

        <section>
          <h2>Theme</h2>
          <p className="status">Accent color for buttons and progress in the published player.</p>
          <div className="chips">
            {THEMES.map((item) => (
              <button
                key={item.value}
                className={settings.theme === item.value ? "chip on" : "chip"}
                type="button"
                onClick={() => set("theme", item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2>Learning flow</h2>
          <label className="field">
            Flow mode
            <select value={settings.flowMode} onChange={(event) => set("flowMode", event.target.value as LessonSettings["flowMode"])}>
              <option value="lesson-only">Lesson only</option>
              <option value="lesson-then-quiz">Lesson then quiz</option>
              <option value="quiz-only">Quiz only</option>
              <option value="mixed">Mixed</option>
            </select>
          </label>
          <Toggle label="Free navigation" hint="Jump between slides" checked={settings.freeNavigation} onChange={(value) => set("freeNavigation", value)} />
          <Toggle label="Allow skip" hint="Learners can skip content" checked={settings.allowSkip} onChange={(value) => set("allowSkip", value)} />
          <Toggle label="Require completion" hint="Must finish all slides" checked={settings.requireCompletion} onChange={(value) => set("requireCompletion", value)} />
        </section>

        {settings.flowMode !== "lesson-only" ? (
          <section>
            <h2>Quiz</h2>
            <label className="field">
              Quiz mode
              <select value={settings.quizMode} onChange={(event) => set("quizMode", event.target.value as LessonSettings["quizMode"])}>
                <option value="practice">Practice</option>
                <option value="test">Test</option>
                <option value="survey">Survey</option>
              </select>
            </label>
            <label className="field">
              Feedback
              <select value={settings.showFeedback} onChange={(event) => set("showFeedback", event.target.value as LessonSettings["showFeedback"])}>
                <option value="immediate">Immediate</option>
                <option value="after-submission">After submission</option>
                <option value="never">Never</option>
              </select>
            </label>
            <div className="grid-2">
              <label className="field">Passing score %<input type="number" min={0} max={100} value={settings.passingScore} onChange={(event) => set("passingScore", Number(event.target.value) || 0)} /></label>
              <label className="field">Max attempts<input type="number" min={1} max={10} value={settings.maxAttempts} onChange={(event) => set("maxAttempts", Number(event.target.value) || 1)} /></label>
            </div>
            <label className="field">Time limit (minutes, 0 = none)<input type="number" min={0} value={settings.timeLimit} onChange={(event) => set("timeLimit", Number(event.target.value) || 0)} /></label>
            <Toggle label="Final exam from quiz slides" checked={settings.assessmentEnabled} onChange={(value) => set("assessmentEnabled", value)} />
            <label className="field">Exam question limit (0 = all)<input type="number" min={0} value={settings.assessmentQuestionLimit} onChange={(event) => set("assessmentQuestionLimit", Number(event.target.value) || 0)} /></label>
            <Toggle label="Allow retry" checked={settings.allowRetry} onChange={(value) => set("allowRetry", value)} />
            <Toggle label="Randomize questions" checked={settings.randomizeQuestions} onChange={(value) => set("randomizeQuestions", value)} />
            <Toggle label="Randomize answers" checked={settings.randomizeAnswers} onChange={(value) => set("randomizeAnswers", value)} />
            <Toggle label="Show correct answers" checked={settings.showCorrectAnswers} onChange={(value) => set("showCorrectAnswers", value)} />
          </section>
        ) : null}

        <section>
          <h2>Progress</h2>
          <Toggle label="Show progress bar" checked={settings.showProgress} onChange={(value) => set("showProgress", value)} />
          <Toggle label="Track completion" hint="Save finished sessions to Results" checked={settings.trackCompletion} onChange={(value) => set("trackCompletion", value)} />
          <Toggle label="Certificate on completion" checked={settings.certificateOnCompletion} onChange={(value) => set("certificateOnCompletion", value)} />
          <Toggle label="Auto-advance" checked={settings.autoAdvance} onChange={(value) => set("autoAdvance", value)} />
          {settings.autoAdvance ? (
            <label className="field">Auto-advance delay (seconds)<input type="number" min={1} max={30} value={settings.autoAdvanceDelay} onChange={(event) => set("autoAdvanceDelay", Math.max(1, Number(event.target.value) || DEFAULT_LESSON_SETTINGS.autoAdvanceDelay))} /></label>
          ) : null}
          <Toggle label="Show slide numbers" checked={settings.showSlideNumbers} onChange={(value) => set("showSlideNumbers", value)} />
        </section>
      </main>
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="field check">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>
        {label}
        {hint ? <small>{hint}</small> : null}
      </span>
    </label>
  );
}
