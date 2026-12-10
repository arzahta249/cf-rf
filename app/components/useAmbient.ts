"use client";

import { useCallback, useEffect, useRef } from "react";
import { config } from "../data/museum";

// Progresi romantis waltz 6/8 bergaya pop-akustik (G - D/F# - Em7 - Cmaj9)
const WALTZ_PROGRESSION: number[][] = [
  [196.0, 246.94, 293.66, 392.0, 493.88], // G
  [185.0, 220.0, 293.66, 369.99, 440.0],  // D/F#
  [164.81, 246.94, 293.66, 392.0, 493.88], // Em7
  [130.81, 196.0, 246.94, 329.63, 392.0],  // Cmaj9
];

/** Musik latar: memutar MP3 (/audio/taylor.mp3) jika tersedia, atau melodi waltz romantis */
export function useAmbient() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const mutedRef = useRef(false);

  const playWaltzBar = (ctx: AudioContext, master: GainNode, notes: number[]) => {
    const now = ctx.currentTime;
    // Pad hangat
    const gPad = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1050;
    gPad.gain.setValueAtTime(0.0001, now);
    gPad.gain.exponentialRampToValueAtTime(0.28, now + 0.9);
    gPad.gain.exponentialRampToValueAtTime(0.0001, now + 3.7);
    f.connect(gPad);
    gPad.connect(master);

    notes.slice(0, 3).forEach((fr) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = fr;
      o.connect(f);
      o.start(now);
      o.stop(now + 3.8);
    });

    // Arpeggio petikan lembut 6/8
    const arp = [notes[0], notes[1], notes[2], notes[3], notes[4], notes[2]];
    arp.forEach((fr, idx) => {
      const t = now + idx * 0.52;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = fr;
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 1.45);
    });
  };

  const startFallback = useCallback(() => {
    if (ctxRef.current) {
      ctxRef.current.resume().catch(() => {});
      return;
    }
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = mutedRef.current ? 0 : 0.16;
    master.connect(ctx.destination);
    ctxRef.current = ctx;
    masterRef.current = master;
    const tick = () => {
      playWaltzBar(
        ctx,
        master,
        WALTZ_PROGRESSION[stepRef.current % WALTZ_PROGRESSION.length]
      );
      stepRef.current += 1;
    };
    tick();
    timerRef.current = window.setInterval(tick, 3200);
  }, []);

  const start = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => startFallback());
      return;
    }
    const audio = new Audio(config.bgMusic);
    audio.loop = true;
    audio.volume = mutedRef.current ? 0 : 0.45;
    audioRef.current = audio;

    audio.addEventListener("error", () => {
      audioRef.current = null;
      startFallback();
    });

    audio.play().catch(() => {
      audioRef.current = null;
      startFallback();
    });
  }, [startFallback]);

  const setMuted = useCallback((muted: boolean) => {
    mutedRef.current = muted;
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
    const m = masterRef.current;
    const c = ctxRef.current;
    if (m && c) m.gain.setTargetAtTime(muted ? 0 : 0.16, c.currentTime, 0.2);
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      ctxRef.current?.close().catch(() => {});
    };
  }, []);

  return { start, setMuted };
}
