"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { config, frames } from "../data/museum";
import BookModal from "./BookModal";
import ConfessionFlow from "./ConfessionFlow";
import type { InputState } from "./input";
import MobileControls from "./MobileControls";
import { setSfxMuted } from "./sfx";
import { useAmbient } from "./useAmbient";

const MuseumScene = dynamic(() => import("./MuseumScene"), {
  ssr: false,
});

export default function MuseumExperience() {
  const inputRef = useRef<InputState>({
    moveX: 0,
    moveY: 0,
    auto: false,
    locked: true,
    request: -1,
  });
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeFrame, setActiveFrame] = useState<number | null>(null);
  const [zoomedSrc, setZoomedSrc] = useState<{ src: string; title: string } | null>(
    null
  );
  const [nearFrame, setNearFrame] = useState<number | null>(null);
  const [visited, setVisited] = useState<number[]>([]);
  const [atEnd, setAtEnd] = useState(false);
  const [auto, setAuto] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const ambient = useAmbient();

  const locked = !entered || activeFrame !== null || atEnd || zoomedSrc !== null;

  useEffect(() => {
    inputRef.current.locked = locked;
    if (locked) {
      inputRef.current.auto = false;
      inputRef.current.moveX = 0;
      inputRef.current.moveY = 0;
    }
  }, [locked]);

  useEffect(() => {
    inputRef.current.auto = auto && !locked;
  }, [auto, locked]);

  // Pintasan keyboard (Esc tutup zoom/buku, Enter/Spasi buka bingkai dekat)
  useEffect(() => {
    if (!entered) return;
    const onKey = (e: KeyboardEvent) => {
      if (zoomedSrc) {
        if (e.key === "Escape") setZoomedSrc(null);
        return;
      }
      if (activeFrame !== null) {
        if (e.key === "Escape") setActiveFrame(null);
        return;
      }
      if (!locked && nearFrame !== null && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        inputRef.current.request = nearFrame;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entered, activeFrame, zoomedSrc, locked, nearFrame]);

  useEffect(() => {
    if (!entered) return;
    const t = window.setTimeout(() => setShowHelp(false), 6500);
    return () => window.clearTimeout(t);
  }, [entered]);

  const handleFrame = useCallback((i: number) => {
    setActiveFrame(i);
    setVisited((prev) => (prev.includes(i) ? prev : [...prev, i]));
  }, []);

  const handleNear = useCallback((i: number | null) => {
    setNearFrame(i);
  }, []);

  const handleEnd = useCallback(() => setAtEnd(true), []);
  const handleReady = useCallback(() => setReady(true), []);

  const enter = () => {
    ambient.start();
    setEntered(true);
  };

  const openNearby = () => {
    if (nearFrame !== null && !locked) {
      inputRef.current.request = nearFrame;
    }
  };

  const frame = activeFrame !== null ? frames[activeFrame] : null;
  const near = nearFrame !== null ? frames[nearFrame] : null;

  return (
    <div className="fixed inset-0 h-dvh w-full overflow-hidden bg-[#140407] select-none">
      <MuseumScene
        inputRef={inputRef}
        onFrameClick={handleFrame}
        onNearFrame={handleNear}
        onReachEnd={handleEnd}
        onProgress={setProgress}
        onReady={handleReady}
      />

      {/* vignette */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_180px_rgba(0,0,0,0.65)]" />

      {/* titik bidik halus di tengah layar untuk desktop */}
      {entered && !locked && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 hidden h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f3d98f]/65 shadow-[0_0_8px_rgba(243,217,143,0.9)] [@media(pointer:fine)]:block" />
      )}

      {/* HUD */}
      {entered && (
        <>
          {/* Bar Atas */}
          <div className="pointer-events-none absolute left-0 right-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-5">
            <div className="flex flex-col gap-1.5">
              <div className="font-display text-[10px] sm:text-xs tracking-[0.28em] sm:tracking-[0.35em] text-[#e9c97f] drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                {config.museumTitle.toUpperCase()}
              </div>
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#d9b36a]/40 bg-black/50 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] tracking-wider text-[#f3dca0] backdrop-blur-md">
                <span>✦</span>
                <span>
                  Koleksi: {visited.length} / {frames.length}
                </span>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setAuto((a) => !a)}
                className={`hud-btn ${auto ? "hud-btn-on" : ""}`}
                aria-pressed={auto}
              >
                {auto ? (
                  "■ Berhenti"
                ) : (
                  <>
                    <span className="sm:hidden">▶ Otomatis</span>
                    <span className="hidden sm:inline">▶ Jalan otomatis</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMuted((m) => {
                    const next = !m;
                    ambient.setMuted(next);
                    setSfxMuted(next);
                    return next;
                  });
                }}
                className="hud-btn min-w-[38px]"
                aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
              >
                {muted ? "🔇" : "♪"}
              </button>
            </div>
          </div>

          {/* Progres lorong: di mobile tampil rapi di bawah bar atas agar area bawah lega untuk joystick; di desktop tampil di bawah tengah */}
          <div className="pointer-events-none absolute top-[66px] left-1/2 w-[min(230px,56vw)] -translate-x-1/2 sm:top-auto sm:bottom-6 sm:w-[min(420px,50vw)]">
            <div className="mb-1 text-center font-display text-[9px] sm:text-[10px] tracking-[0.26em] text-[#e9c97f]/85">
              {progress < 100 ? "MENUJU RUANG TERAKHIR" : "SAMPAI"}
            </div>
            <div className="h-[3px] overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-gradient-to-r from-[#b98a35] to-[#f3d98f] transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Prompt interaksi bingkai terdekat: di mobile duduk rapi di kanan bawah (bebas dari lingkaran kiri bawah), di desktop di tengah bawah */}
          {near && !locked && (
            <div className="pointer-events-auto absolute bottom-7 right-4 z-20 max-w-[calc(100vw-156px)] sm:bottom-20 sm:left-1/2 sm:right-auto sm:max-w-md sm:-translate-x-1/2">
              <button
                type="button"
                onClick={openNearby}
                className="panel-in flex w-full items-center justify-center gap-2 rounded-full border border-[#e7c578]/80 bg-[#20060b]/90 px-3.5 py-2.5 text-xs text-[#fbeedd] shadow-[0_10px_30px_rgba(0,0,0,0.7)] backdrop-blur-md transition hover:scale-105 active:scale-95 cursor-pointer sm:w-auto sm:px-5 sm:text-sm"
              >
                <span className="shrink-0 rounded bg-[#d9b36a] px-1.5 py-0.5 font-display text-[10px] font-bold text-[#24060a]">
                  <span className="hidden [@media(pointer:fine)]:inline">ENTER</span>
                  <span className="[@media(pointer:fine)]:hidden">BUKA</span>
                </span>
                <span className="truncate">
                  <b className="text-[#f3d98f]">{near.label}</b> · {near.title}
                </span>
              </button>
            </div>
          )}

          {/* Kontrol lingkaran tunggal untuk mode mobile (maju, kiri, kanan, mundur) */}
          {!locked && <MobileControls inputRef={inputRef} />}

          {/* Bantuan singkat (bisa diketuk untuk tutup) */}
          {showHelp && !locked && (
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="pointer-events-auto absolute left-1/2 top-[102px] sm:top-20 w-[min(92vw,460px)] -translate-x-1/2 rounded-xl border border-[#d9b36a]/40 bg-black/55 px-4 py-2.5 text-center text-xs sm:text-[13px] leading-relaxed text-[#f6e9dc] backdrop-blur-md cursor-pointer"
            >
              <span className="hidden md:inline">
                <b className="text-[#e9c97f]">W A S D</b> / panah untuk berjalan · geser mouse
                untuk melihat · klik bingkai untuk membuka bukunya
              </span>
              <span className="md:hidden">
                Geser <b className="text-[#e9c97f]">lingkaran</b> untuk maju, kiri &amp; kanan ·
                geser layar untuk melihat · ketuk bingkai untuk baca
              </span>
              <div className="mt-1 text-[#e9c97f]">
                Berjalan lurus sampai ujung ruangan (ketuk untuk tutup)
              </div>
            </button>
          )}
        </>
      )}

      {/* Layar Pembuka di atas latar 3D tiang & lorong museum */}
      {!entered && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-gradient-to-b from-[#120306]/55 via-[#180408]/35 to-[#100205]/70 p-5 text-center backdrop-blur-[1.5px]">
          <div className="panel-in max-w-xl rounded-3xl border border-[#d9b36a]/35 bg-[#1b0509]/55 px-6 py-8 sm:px-10 sm:py-10 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-md">
            <div className="mx-auto mb-3 h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-full border border-[#d9b36a]/60 shadow-[0_6px_22px_rgba(217,179,106,0.3)]">
              <Image
                src="/logo.png"
                alt="Logo Museum Kenangan"
                width={80}
                height={80}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="font-display text-[11px] sm:text-xs tracking-[0.42em] text-[#e9c97f]">
              SELAMAT DATANG DI
            </p>
            <h1 className="font-script mt-2 text-[58px] leading-none text-[#fbeedd] drop-shadow-[0_4px_20px_rgba(217,179,106,0.4)] sm:text-[86px]">
              Museum
            </h1>
            <div className="mx-auto my-5 h-px w-36 bg-gradient-to-r from-transparent via-[#d9b36a] to-transparent" />
            <p className="font-serif-quote text-[18px] leading-relaxed text-[#f6e8d8] sm:text-[21px]">
              Berjalanlah perlahan menyusuri galeri pameran ini, buka setiap arsip fotonya,
              dan telusuri hingga ujung lorong.
            </p>
            <button
              type="button"
              onClick={enter}
              disabled={!ready}
              className="btn-gold mt-7 min-h-[46px] disabled:opacity-50"
            >
              {ready ? "Masuk ke Museum" : "Menyiapkan galeri…"}
            </button>
            <p className="mt-4 text-[11px] tracking-widest text-[#e9c97f]/75">
              GUNAKAN SUARA UNTUK PENGALAMAN TERBAIK
            </p>
          </div>
        </div>
      )}

      {/* Buku 3D Detail Bingkai */}
      {frame && activeFrame !== null && (
        <BookModal
          pageKey={`frame-${activeFrame}`}
          coverLabel={frame.label.toUpperCase()}
          coverTitle={frame.title}
          onClose={() => setActiveFrame(null)}
          leftPage={
            <div className="flex flex-col items-center">
              <div className="w-full rounded-lg border border-[#b59156]/55 bg-[#fffaf0]/80 p-2 sm:p-2.5 shadow-[0_14px_30px_rgba(60,25,18,0.22)]">
                <button
                  type="button"
                  onClick={() => setZoomedSrc({ src: frame.src, title: frame.title })}
                  aria-label={`Perbesar gambar ${frame.title}`}
                  className="group relative block w-full aspect-[16/11] sm:aspect-[4/3] overflow-hidden rounded border-2 border-[#c29743] bg-[#1a080a] cursor-zoom-in"
                >
                  <Image
                    src={frame.src}
                    alt={frame.title}
                    fill
                    sizes="(max-width: 768px) 92vw, 420px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2.5 py-1 text-[10px] tracking-wider text-[#f6e9dc] backdrop-blur-sm">
                    🔍 Perbesar
                  </span>
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2 font-display text-[10px] tracking-[0.28em] text-[#7c5624]">
                <span>✦</span>
                <span>
                  KOLEKSI GALERI {activeFrame + 1} DARI {frames.length}
                </span>
                <span>✦</span>
              </div>
            </div>
          }
          rightPage={
            <div className="flex flex-col justify-between gap-6">
              <div>
                <p className="font-display text-[11px] font-semibold tracking-[0.34em] text-[#8a5d25]">
                  {frame.label.toUpperCase()}
                </p>
                <h3 className="font-script mt-1 text-[36px] leading-tight text-[#4c0b15] sm:text-[48px]">
                  {frame.title}
                </h3>
                <div className="my-3 flex items-center gap-2">
                  <span className="h-px w-16 bg-gradient-to-r from-[#a77a38] to-transparent" />
                  <span className="text-[10px] text-[#a77a38]">❖</span>
                  <span className="h-px w-10 bg-gradient-to-l from-[#a77a38]/60 to-transparent" />
                </div>
                <p className="font-serif-quote text-[18px] leading-[1.75] text-[#3a1c1e] sm:text-[20.5px]">
                  {frame.description}
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveFrame(null)}
                  className="btn-ink-gold min-h-[44px] w-full sm:w-auto !px-7 !py-2.5 !text-[11px]"
                >
                  Lanjut jalan
                </button>
              </div>
            </div>
          }
        />
      )}

      {/* Lightbox Zoom Gambar Penuh */}
      {zoomedSrc && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 p-3 sm:p-6 backdrop-blur-md"
          onClick={() => setZoomedSrc(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Foto penuh ${zoomedSrc.title}`}
        >
          <button
            type="button"
            onClick={() => setZoomedSrc(null)}
            aria-label="Tutup foto penuh"
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#d9b36a]/60 bg-black/60 text-white cursor-pointer"
          >
            ✕
          </button>
          <div
            className="relative h-[78dvh] w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={zoomedSrc.src}
              alt={zoomedSrc.title}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <p className="mt-3 font-script text-3xl text-[#fbeedd]">
            {zoomedSrc.title}
          </p>
        </div>
      )}

      {/* Surat & Pengakuan dalam bentuk Buku 3D */}
      {atEnd && (
        <ConfessionFlow
          onExit={() => {
            setAtEnd(false);
          }}
        />
      )}
    </div>
  );
}
