
import { useCallback, useEffect, useRef, useState } from "react";

export type SoundProfile = "soft" | "mechanical" | "typewriter";
type SoundKind = "keypress" | "space" | "enter" | "backspace";
const SETTINGS_KEY = "typing_sound_settings";

interface SoundSettings {
  enabled: boolean;
  volume: number;
  profile: SoundProfile;
  backspaceEnabled: boolean;
}

const defaults: SoundSettings = {
  enabled: true,
  volume: 35,
  profile: "soft",
  backspaceEnabled: true
};

function readSettings(): SoundSettings {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}")
    };
  } catch {
    return defaults;
  }
}

export function useTypingSound() {
  const [settings, setSettings] = useState<SoundSettings>(readSettings);
  const contextRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);

  useEffect(() => {
    return () => {
      const context = contextRef.current;
      if (context && context.state !== "closed") void context.close();
      contextRef.current = null;
      noiseBufferRef.current = null;
      compressorRef.current = null;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const update = useCallback((patch: Partial<SoundSettings>) => {
    setSettings(current => ({ ...current, ...patch }));
  }, []);

  const play = useCallback((kind: SoundKind = "keypress") => {
    if (!settings.enabled || settings.volume === 0) return;
    if (kind === "backspace" && !settings.backspaceEnabled) return;

    const AudioContextConstructor =
      window.AudioContext ||
      (window as typeof window & {
        webkitAudioContext?: typeof AudioContext
      }).webkitAudioContext;

    if (!AudioContextConstructor) return;

    if (!contextRef.current) {
      contextRef.current = new AudioContextConstructor();
    }

    const context = contextRef.current;
    if (context.state === "closed") return;

    if (context.state === "suspended") {
      void context.resume();
    }

    if (!compressorRef.current) {
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -22;
      compressor.knee.value = 10;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.001;
      compressor.release.value = 0.045;
      compressor.connect(context.destination);
      compressorRef.current = compressor;
    }

    if (!noiseBufferRef.current) {
      const buffer = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * 0.06),
        context.sampleRate
      );

      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = Math.random() * 2 - 1;
      }

      noiseBufferRef.current = buffer;
    }

    // One sound per actual keypress. No background music or loop.
    const now = context.currentTime;
    const isSpace = kind === "space";
    const isEnter = kind === "enter";
    const isBackspace = kind === "backspace";

    const variation = 0.92 + Math.random() * 0.16;
    const volume = settings.volume / 100;

    const duration = isEnter ? 0.052
      : isSpace ? 0.042
      : isBackspace ? 0.034
      : 0.027;

    const clickFrequency =
      settings.profile === "mechanical" ? 3900
      : settings.profile === "typewriter" ? 2350
      : 3000;

    const thockFrequency =
      settings.profile === "mechanical" ? 185
      : settings.profile === "typewriter" ? 125
      : 155;

    const loudness =
      (isEnter ? 0.105
        : isSpace ? 0.09
        : isBackspace ? 0.072
        : 0.082) * volume;

    // Short keyboard click
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    source.buffer = noiseBufferRef.current;
    source.playbackRate.value = variation;

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(clickFrequency * variation, now);
    filter.Q.setValueAtTime(1, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, loudness),
      now + 0.001
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter).connect(gain).connect(compressorRef.current);
    source.start(now);
    source.stop(now + duration);

    // Subtle low-frequency keycap thock
    const thock = context.createOscillator();
    const thockGain = context.createGain();

    thock.type = "triangle";
    thock.frequency.setValueAtTime(thockFrequency * variation, now);
    thock.frequency.exponentialRampToValueAtTime(
      Math.max(55, thockFrequency * 0.58),
      now + duration
    );

    thockGain.gain.setValueAtTime(0.0001, now);
    thockGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, loudness * 0.15),
      now + 0.002
    );
    thockGain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + duration
    );

    thock.connect(thockGain).connect(compressorRef.current);
    thock.start(now);
    thock.stop(now + duration);

  }, [settings]);

  return {
    ...settings,
    soundEnabled: settings.enabled,
    setSoundEnabled: (enabled: boolean) => update({ enabled }),
    setVolume: (volume: number) =>
      update({ volume: Math.max(0, Math.min(100, volume)) }),
    setProfile: (profile: SoundProfile) => update({ profile }),
    setBackspaceEnabled: (backspaceEnabled: boolean) =>
      update({ backspaceEnabled }),
    playKeypressSound: (
      kind: Exclude<SoundKind, "backspace"> = "keypress"
    ) => play(kind),
    playBackspaceSound: () => play("backspace"),
    playPreview: () => play("keypress")
  };
}
