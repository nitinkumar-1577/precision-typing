import { Button } from "@/components/ui/button";
import { Keyboard, Type, FileText } from "lucide-react";
import { InputMode } from "@/hooks/useTypingEngine";
import { getParagraphCount } from "@/lib/paragraphs";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PersonalBestBadge } from "@/components/PersonalBestBadge";
import { HistoryTable } from "@/components/HistoryTable";
import type { TestResult } from "@/hooks/useHistory";
import { useEffect, useRef, useState } from "react";

interface HomeScreenProps {
  wordCount: number;
  setWordCount: (n: number) => void;
  keystrokeCount: number;
  setKeystrokeCount: (n: number) => void;
  duration: number;
  setDuration: (d: number) => void;
  inputMode: InputMode;
  setInputMode: (m: InputMode) => void;
  selectedParagraphId: number;
  setSelectedParagraphId: (id: number) => void;
  customParagraph: string;
  setCustomParagraph: (t: string) => void;
  onStart: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  personalBest: number;
  history: TestResult[];
}

export function HomeScreen({
  wordCount,
  setWordCount,
  keystrokeCount,
  setKeystrokeCount,
  duration,
  setDuration,
  inputMode,
  setInputMode,
  selectedParagraphId,
  setSelectedParagraphId,
  customParagraph,
  setCustomParagraph,
  onStart,
  isDark,
  onToggleTheme,
  personalBest,
  history,
}: HomeScreenProps) {
  const paragraphCount = getParagraphCount();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [validationOpen, setValidationOpen] = useState(false);
  const targetInputRef = useRef<HTMLInputElement>(null);
  const [wordTargetText, setWordTargetText] = useState(String(wordCount));
  const [keystrokeTargetText, setKeystrokeTargetText] = useState(String(keystrokeCount));

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const install = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const handleWordChange = (val: number) => {
    const clamped = Math.min(2000, Math.max(0, val));
    setWordCount(clamped);
  };

  const handleKeystrokeChange = (val: number) => {
    const clamped = Math.min(10000, Math.max(0, val));
    setKeystrokeCount(clamped);
    setWordCount(Math.ceil(clamped / 5));
  };

  const updateTargetText = (
    raw: string,
    maximum: number,
    setText: (value: string) => void,
    updateValue: (value: number) => void,
  ) => {
    if (raw === "") {
      setText("");
      return;
    }
    const parsed = Number(raw);
    if (!Number.isInteger(parsed)) return;
    const bounded = Math.min(maximum, Math.max(0, parsed));
    setText(String(bounded));
    updateValue(bounded);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center bg-background p-4 overflow-hidden">
      {/* Background decorations */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/4 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-primary/8 blur-[150px]" />
        <div className="absolute right-1/4 bottom-1/3 h-[300px] w-[300px] rounded-full bg-primary/5 blur-[100px]" />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex w-full max-w-5xl items-center justify-between mb-4 pt-2">
        <PersonalBestBadge wpm={personalBest} />
        <div className="flex items-center gap-2">
          {installPrompt && <button onClick={install} className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground hover:bg-secondary">Install app</button>}
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center w-full">
        <div className="w-full max-w-5xl space-y-5">
          {/* Header */}
          <div className="text-center space-y-1.5">
            <div className="flex items-center justify-center gap-2.5 mb-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Keyboard className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">Precision Typing Test</h1>
            </div>
            <p className="text-sm text-muted-foreground">Practice with exam-standard accuracy</p>
          </div>

          {/* Card */}
          <div className="space-y-4 rounded-2xl border border-border/50 bg-card/60 backdrop-blur-xl p-5 shadow-lg shadow-primary/5">
            {/* Mode Tabs */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Type className="h-3.5 w-3.5" /> Mode
              </label>
              <div className="flex rounded-xl border border-border/50 overflow-hidden">
                {(["words", "keystrokes", "paragraph"] as InputMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setInputMode(mode)}
                    className={`flex-1 px-3 py-2 text-sm font-medium capitalize transition-all duration-200 ${
                      inputMode === mode
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "bg-card/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Word Mode */}
            {inputMode === "words" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">Words (1–2000)</label>
                    <input
                      type="number" min={1} max={2000}
                      ref={targetInputRef}
                      value={wordTargetText}
                      onChange={(e) => updateTargetText(e.target.value, 2000, setWordTargetText, handleWordChange)}
                      className="w-full rounded-xl border border-input bg-background/80 px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="mt-1 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
                      Reference size: {Math.max(0, Number(wordTargetText) || 0) * 5} characters
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Keystroke Mode */}
            {inputMode === "keystrokes" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground">Keystrokes (1–10000)</label>
                    <input
                      type="number" min={1} max={10000} value={keystrokeTargetText}
                      ref={targetInputRef}
                      onChange={(e) => updateTargetText(e.target.value, 10000, setKeystrokeTargetText, handleKeystrokeChange)}
                      className="w-full rounded-xl border border-input bg-background/80 px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring transition-shadow"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="mt-1 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
                      Reference size: {Math.ceil((Math.max(0, Number(keystrokeTargetText) || 0)) / 5)} words
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Paragraph Mode */}
            {inputMode === "paragraph" && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-foreground">Select Paragraph (1–{paragraphCount})</label>
                  <select
                    value={selectedParagraphId}
                    onChange={(e) => setSelectedParagraphId(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-input bg-background/80 px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring transition-shadow"
                  >
                    {Array.from({ length: paragraphCount }, (_, i) => (
                      <option key={i + 1} value={i + 1}>Paragraph {i + 1}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-foreground">Or paste custom paragraph</label>
                  <textarea
                    value={customParagraph}
                    onChange={(e) => setCustomParagraph(e.target.value)}
                    placeholder="Paste your own paragraph here..."
                    rows={3}
                    className="w-full rounded-xl border border-input bg-background/80 px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring resize-none transition-shadow"
                  />
                </div>
              </div>
            )}


            {/* Duration - Manual Input */}
            <div className="flex justify-center space-y-0 space-x-20">
              <label className="text-sm font-medium text-foreground ">Duration (1–20 minutes)</label>
              <input
                type="number" min={1} max={20} value={duration}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (!isNaN(v)) setDuration(Math.min(20, Math.max(1, v)));
                }}
                className="w-full rounded-xl border border-input bg-background/80 px-5 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
            </div>
<div className="flex justify-center w-full">
            <Button onClick={() => {
              const target = inputMode === "words" ? Number(wordTargetText) : inputMode === "keystrokes" ? Number(keystrokeTargetText) : 1;
              if (!Number.isInteger(target) || target <= 0) {
                setValidationOpen(true);
                return;
              }
              onStart();
            }} className="w-fit mx-auto px-8 py-2 shadow-sm rounded-xl" size="default">
              <FileText className="h-4 w-4 mr-2" />
              Start Typing Test
            </Button></div>
          </div>
          {validationOpen && (
            <div role="alertdialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-xl">
                <p className="text-sm text-foreground">Please choose a word or keystroke target greater than 0.</p>
                <Button className="mt-4 w-full" onClick={() => { setValidationOpen(false); targetInputRef.current?.focus(); }}>OK</Button>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-muted-foreground">
            Default: 50 words · 250 keystrokes · 10 minutes
          </p>

          {/* History Table */}
          <HistoryTable history={history} />
          <section className="mt-8 space-y-3 rounded-2xl border border-border/50 bg-card/40 p-5">
  <h2 className="text-lg font-bold text-foreground">
    About Precision Typing – Free Online Typing Test
  </h2>

  <p className="text-sm leading-6 text-muted-foreground">
    Precision Typing is a free online typing test platform designed to
    help users measure and improve their typing speed and accuracy.
    Practice with word, keystroke, and paragraph typing tests, check
    your Words Per Minute (WPM), and track your typing performance.
  </p>

  <h2 className="text-base font-semibold text-foreground">
    Features of Precision Typing
  </h2>

  <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
    <li>Free online typing speed test.</li>
    <li>Measure typing speed in WPM and accuracy.</li>
    <li>Word, keystroke, and paragraph practice modes.</li>
    <li>Customizable typing test duration.</li>
    <li>Personal best and typing test history.</li>
  </ul>
</section><section className="mt-6 space-y-4 rounded-2xl border border-border/50 bg-card/40 p-5">
  <h2 className="text-lg font-bold text-foreground">
    Online Typing Test – Frequently Asked Questions
  </h2>

  <div className="space-y-2">
    <h3 className="font-semibold text-foreground">
      What is an online typing test?
    </h3>
    <p className="text-sm leading-6 text-muted-foreground">
      An online typing test helps you measure your typing speed and
      accuracy by typing words, keystrokes, or paragraphs.
    </p>
  </div>

  <div className="space-y-2">
    <h3 className="font-semibold text-foreground">
      How is typing speed measured?
    </h3>
    <p className="text-sm leading-6 text-muted-foreground">
      Typing speed is commonly measured in Words Per Minute (WPM).
      Accuracy helps you understand how correctly you type.
    </p>
  </div>

  <div className="space-y-2">
    <h3 className="font-semibold text-foreground">
      Is Precision Typing free?
    </h3>
    <p className="text-sm leading-6 text-muted-foreground">
      Yes, Precision Typing provides free online typing tests with
      word, keystroke, and paragraph practice modes.
    </p>
  </div>

  <div className="space-y-2">
    <h3 className="font-semibold text-foreground">
      Can I choose the typing test duration?
    </h3>
    <p className="text-sm leading-6 text-muted-foreground">
      Yes, you can choose a test duration from 1 to 20 minutes.
    </p>
  </div>
</section>
          
        </div>
      </div>
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}
