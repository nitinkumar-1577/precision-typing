import { useRef, useEffect, useState, useMemo, memo } from "react";
import { Home, Volume2, VolumeX } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PersonalBestBadge } from "@/components/PersonalBestBadge";
import type { SoundProfile } from "@/hooks/useTypingSound";

interface TypingScreenProps {
  text: string;
  userInput: string;
  currentIndex: number;
  timeLeft: number;
  wpm: number;
  accuracy: number;
  isRunning: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  volume: number;
  profile: SoundProfile;
  backspaceEnabled: boolean;
  onVolumeChange: (value: number) => void;
  onProfileChange: (profile: SoundProfile) => void;
  onBackspaceSoundChange: (enabled: boolean) => void;
  onPreviewSound: () => void;
  onInput: (value: string, selectionStart?: number) => void;
  onCursorMove: (selectionStart: number) => void;
  onHome: () => void;
  onSubmit: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  personalBest: number;
}

const CharSpan = memo(function CharSpan({
char, state, highlightErrors,
}: {
char: string;
state: "correct" | "incorrect" | "missed" | "pending" | "current";
highlightErrors: boolean;
}) {
  let className = "text-muted-foreground";
if (state === "correct") className = "text-[hsl(var(--foreground))]";
else if ((state === "incorrect" || state === "missed") && highlightErrors) {
  className = "bg-red-500/20 text-red-500";
}  else if (state === "current") className = "bg-primary/20 text-foreground";

  return <span className={className}>{char}</span>;
});

export function TypingScreen({
  text, userInput, currentIndex, timeLeft, wpm, accuracy, isRunning,
soundEnabled, onToggleSound, onInput, onCursorMove, onHome, onSubmit,
  isDark, onToggleTheme, personalBest, volume, profile, backspaceEnabled,
  onVolumeChange, onProfileChange, onBackspaceSoundChange, onPreviewSound,
}: TypingScreenProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const textDisplayRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(true);
const [highlightErrors, setHighlightErrors] = useState(true);
  useEffect(() => { textareaRef.current?.focus(); }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const frame = requestAnimationFrame(() => {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, window.innerHeight * 0.45)}px`;
    });
    return () => cancelAnimationFrame(frame);
  }, [userInput]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const container = textDisplayRef.current;
      const currentCharacter = container?.querySelector<HTMLElement>(`[data-typing-index="${currentIndex}"]`);
      if (!container || !currentCharacter) return;

      const characterTop = currentCharacter.offsetTop;
      const characterBottom = characterTop + currentCharacter.offsetHeight;
      const visibleTop = container.scrollTop;
      const visibleBottom = visibleTop + container.clientHeight;
      if (characterBottom > visibleBottom) {
        container.scrollTop = characterBottom - container.clientHeight;
      } else if (characterTop < visibleTop) {
        container.scrollTop = characterTop;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [currentIndex, text]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const renderedText = useMemo(() => text.split("").map((char, index) => {
    let state: "correct" | "incorrect" | "missed" | "pending" | "current" = "pending";
    if (index === currentIndex) {
      state = "current";
    } else if (index < currentIndex) {
      if (index >= userInput.length) {
        state = "missed";
      } else {
        state = userInput[index] === char ? "correct" : "incorrect";
      }
    }
    return <span key={index} data-typing-index={index}><CharSpan
  char={char}
  state={state}
  highlightErrors={highlightErrors}
/></span>;
}), [text, userInput, currentIndex, highlightErrors]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
  <div className="flex flex-col items-stretch gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm sm:justify-start sm:gap-6">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Time:</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">WPM:</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">{wpm}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Acc:</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">{accuracy}%</span>
          </div>
        </div>
     <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <PersonalBestBadge wpm={personalBest} />
          <button onClick={onToggleSound} className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" title={soundEnabled ? "Mute" : "Unmute"}>
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <details className="relative">
            <summary className="cursor-pointer list-none rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-secondary">Sound</summary>
            <div className="absolute right-0 z-20 mt-2 w-56 rounded-lg border border-border bg-card p-3 shadow-lg">
              <label className="block text-xs text-muted-foreground">Volume: {volume}%</label>
              <input className="w-full" type="range" min="0" max="100" value={volume} onChange={(e) => onVolumeChange(Number(e.target.value))} />
              <select className="mt-2 w-full rounded border border-input bg-background p-1 text-xs" value={profile} onChange={(e) => onProfileChange(e.target.value as SoundProfile)}>
                <option value="soft">Soft keyboard</option><option value="mechanical">Mechanical</option><option value="typewriter">Typewriter</option>
              </select>
              <label className="mt-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={backspaceEnabled} onChange={(e) => onBackspaceSoundChange(e.target.checked)} /> Backspace sound</label>
              <button className="mt-2 text-xs text-primary" onClick={onPreviewSound}>Preview sound</button>
            </div>
          </details>
          <button
  type="button"
  onClick={() => setHighlightErrors((prev) => !prev)}
  aria-pressed={highlightErrors}
  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
    highlightErrors
      ? "bg-primary/15 text-primary"
      : "bg-secondary text-muted-foreground"
  }`}
>
  Highlight: {highlightErrors ? "ON" : "OFF"}
</button>
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          <button onClick={onHome} className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">Home</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center px-4 pt-6 sm:px-6">
        <div className="w-full max-w-6xl">
          {!isFocused && (
            <div className="mb-2 cursor-pointer rounded-md bg-current-bg px-3 py-1.5 text-center text-sm text-muted-foreground" onClick={() => textareaRef.current?.focus()}>
              Click here to continue typing
            </div>
          )}

          <div
            ref={textDisplayRef}
            className="relative mb-4 max-h-[calc(100dvh-18rem)] overflow-y-auto rounded-lg border border-border bg-card p-3 font-mono text-base font-medium leading-8 text-justify cursor-text select-none"
            onClick={() => textareaRef.current?.focus()}
          >
            {renderedText}
          </div>

          <div className="flex justify-center">
            <button onClick={onSubmit} className="rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
              Submit Test
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={userInput}
            onChange={(e) => onInput(e.target.value, e.target.selectionStart ?? e.target.value.length)}
            onSelect={(e) => onCursorMove(e.currentTarget.selectionStart)}
            onKeyDown={(e) => { if (e.key === "Tab") e.preventDefault(); }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="mt-2 min-h-16 max-h-28 w-full resize-none overflow-y-auto rounded-lg border border-border bg-background/50 p-3 font-mono text-sm leading-6 text-foreground outline-none focus:ring-2 focus:ring-ring"
            placeholder="Start typing here..."
            aria-label="Typing input"
            autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}
