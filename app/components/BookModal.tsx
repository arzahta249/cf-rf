"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { sfxFlip, sfxOpen } from "./sfx";

interface BookModalProps {
  /** Identitas halaman aktif; setiap berubah akan memicu animasi membalik halaman */
  pageKey: string;
  /** Judul kecil di sampul depan buku saat animasi membuka */
  coverLabel?: string;
  coverTitle?: string;
  /** Konten halaman kiri (di desktop tampil 2 halaman berdampingan) */
  leftPage?: ReactNode;
  /** Konten halaman utama / kanan */
  rightPage: ReactNode;
  /** Dipanggil setelah animasi menutup buku selesai */
  onClose?: () => void;
  /** Tampilkan tombol tutup kecil di sudut kanan atas buku */
  showCloseButton?: boolean;
  /** Arah balik halaman */
  flipDirection?: "next" | "prev";
}

export default function BookModal({
  pageKey,
  coverLabel = "GALERI KENANGAN",
  coverTitle = "Buku Kenangan",
  leftPage,
  rightPage,
  onClose,
  showCloseButton = true,
  flipDirection = "next",
}: BookModalProps) {
  const [phase, setPhase] = useState<"entering" | "open" | "closing">("entering");
  const [flipping, setFlipping] = useState<"none" | "next" | "prev">("none");
  const prevKeyRef = useRef(pageKey);

  // Animasi buka sampul buku saat pertama muncul
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      sfxOpen();
      setPhase("open");
    }, 90);
    return () => window.clearTimeout(t1);
  }, []);

  // Animasi membalik lembar kertas tiap pageKey berubah
  useEffect(() => {
    if (prevKeyRef.current === pageKey) return;
    prevKeyRef.current = pageKey;
    sfxFlip();
    const startTimer = window.setTimeout(() => {
      setFlipping(flipDirection);
    }, 0);
    const endTimer = window.setTimeout(() => setFlipping("none"), 620);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pageKey, flipDirection]);

  const handleClose = () => {
    if (!onClose || phase === "closing") return;
    sfxFlip();
    setPhase("closing");
    window.setTimeout(() => {
      onClose();
    }, 520);
  };

  const isCoverOpen = phase === "open";
  const hasSpread = Boolean(leftPage);

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 md:p-6 transition-all duration-500 ${
        phase === "closing"
          ? "bg-black/0 backdrop-blur-none opacity-0"
          : "bg-black/75 backdrop-blur-md opacity-100"
      }`}
      onClick={onClose ? handleClose : undefined}
      role="dialog"
      aria-modal="true"
    >
      {/* Wrapper Perspektif 3D */}
      <div
        className={`book-stage relative w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hasSpread ? "max-w-[940px]" : "max-w-[560px] md:max-w-[820px]"
        } ${
          phase === "entering"
            ? "scale-[0.8] translate-y-8 opacity-0"
            : phase === "closing"
            ? "scale-[0.84] translate-y-6 opacity-0"
            : "scale-100 translate-y-0 opacity-100"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bayangan jatuh lembut di bawah buku */}
        <div className="pointer-events-none absolute -bottom-5 left-1/2 h-9 w-[90%] -translate-x-1/2 rounded-full bg-black/80 blur-xl" />

        {/* Badan Buku Hardcover Kulit Marun & Emas */}
        <div className="book-shell relative flex max-h-[91dvh] min-h-0 sm:min-h-[490px] w-full rounded-[16px] bg-gradient-to-b from-[#550d1a] via-[#37060f] to-[#210307] p-2 sm:p-4 shadow-[0_32px_85px_rgba(0,0,0,0.88),inset_0_0_0_1px_rgba(232,194,116,0.55)]">
          {/* Jahitan / garis foil emas di tepi kulit buku */}
          <div className="pointer-events-none absolute inset-1.5 rounded-[12px] border border-dashed border-[#d9b36a]/35" />

          {/* Sudut penguat kuningan/emas hardcover */}
          <div className="pointer-events-none absolute left-1.5 top-1.5 h-5 w-5 rounded-tl-[10px] border-l-2 border-t-2 border-[#e7c578]/75" />
          <div className="pointer-events-none absolute right-1.5 top-1.5 h-5 w-5 rounded-tr-[10px] border-r-2 border-t-2 border-[#e7c578]/75" />
          <div className="pointer-events-none absolute bottom-1.5 left-1.5 h-5 w-5 rounded-bl-[10px] border-b-2 border-l-2 border-[#e7c578]/75" />
          <div className="pointer-events-none absolute bottom-1.5 right-1.5 h-5 w-5 rounded-br-[10px] border-b-2 border-r-2 border-[#e7c578]/75" />

          {/* Pita pembatas buku satin marun di bagian bawah tengah */}
          <div className="pointer-events-none absolute -bottom-5 left-1/2 z-0 hidden -translate-x-1/2 md:block">
            <div
              className="h-7 w-5 bg-gradient-to-b from-[#7b0d1e] to-[#4a0510] shadow-md"
              style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%)" }}
            />
          </div>

          {/* Tombol tutup di sudut kanan atas buku */}
          {showCloseButton && onClose && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup buku"
              className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-[#8e6b38]/55 bg-[#f7ebd4]/95 text-[#4a2614] shadow-md transition hover:bg-[#ebd5b2] hover:scale-105 active:scale-95 cursor-pointer"
            >
              ✕
            </button>
          )}

          {/* Tumpukan tepi kertas kiri & kanan (memberi ilusi ketebalan lembar buku) */}
          <div className="book-page-edges relative flex w-full min-h-0 overflow-hidden rounded-[9px] px-[4px] sm:px-[7px] py-[2px] shadow-[inset_0_0_20px_rgba(72,42,18,0.3)]">
            {/* Punggung buku di tengah (desktop 2 halaman) */}
            {hasSpread && (
              <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-9 -translate-x-1/2 bg-gradient-to-r from-black/5 via-black/25 to-black/5 md:block" />
            )}

            {/* Konten Halaman */}
            <div className="book-scroll relative z-10 flex w-full min-h-0 flex-col overflow-y-auto rounded-[6px] md:flex-row md:overflow-hidden">
              {/* HALAMAN KIRI */}
              {leftPage && (
                <div className="parchment-page parchment-left relative flex w-full shrink-0 flex-col p-4 pb-4 sm:p-8 md:w-1/2 md:shrink md:overflow-y-auto md:border-r md:border-[#c3aa82]/70 border-b border-[#c3aa82]/50 md:border-b-0">
                  <PageCornerOrnaments />
                  <div className="relative z-10 my-auto w-full">{leftPage}</div>
                </div>
              )}

              {/* HALAMAN KANAN / TUNGGAL */}
              <div
                className={`parchment-page parchment-right relative flex w-full shrink-0 flex-col p-4 pt-5 sm:p-8 md:shrink md:overflow-y-auto ${
                  leftPage ? "md:w-1/2" : "w-full"
                } ${showCloseButton && onClose ? "pr-11 sm:pr-12 md:pr-8" : ""}`}
              >
                <PageCornerOrnaments />
                <div className="relative z-10 my-auto w-full">{rightPage}</div>
              </div>
            </div>

            {/* LEMBAR KERTAS TERLIPAT 3D SAAT BERPINDAH HALAMAN */}
            {flipping !== "none" && (
              <div
                key={pageKey}
                className={`pointer-events-none absolute inset-y-0 z-30 w-full md:w-1/2 ${
                  flipping === "next"
                    ? "right-0 origin-left animate-page-flip-next"
                    : "left-0 origin-right animate-page-flip-prev"
                }`}
              >
                <div className="h-full w-full bg-gradient-to-l from-[#f6ebd7] via-[#e7d6ba] to-[#d0b994] shadow-[-12px_0_28px_rgba(0,0,0,0.35)] border-l border-[#b89763]/40" />
              </div>
            )}

            {/* SAMPUL DEPAN KULIT 3D YANG TERBUKA MENYAMPING */}
            <div
              className={`book-front-cover pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center rounded-[8px] border-2 border-[#d9b36a]/70 bg-gradient-to-br from-[#5b0d1b] via-[#3c0711] to-[#230308] p-6 sm:p-8 text-center shadow-[0_20px_50px_rgba(0,0,0,0.85)] ${
                isCoverOpen ? "book-cover-open" : ""
              }`}
            >
              <div className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-[6px] border border-[#d9b36a]/50" />
              <div className="pointer-events-none absolute inset-4 sm:inset-5 rounded-[4px] border border-[#d9b36a]/25" />
              <p className="font-display text-[10px] sm:text-[11px] tracking-[0.42em] text-[#e7c578]">
                {coverLabel}
              </p>
              <h3 className="font-script mt-2 sm:mt-3 text-[42px] leading-none text-[#fbeedd] sm:text-[62px] drop-shadow-[0_4px_14px_rgba(0,0,0,0.6)]">
                {coverTitle}
              </h3>
              <div className="mt-4 sm:mt-5 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#d9b36a]/75 bg-[#d9b36a]/15 text-lg sm:text-xl text-[#f3d98f] shadow-inner">
                ❖
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageCornerOrnaments() {
  return (
    <>
      <div className="pointer-events-none absolute left-2.5 top-2.5 h-5 w-5 border-l border-t border-[#9f7a44]/45" />
      <div className="pointer-events-none absolute right-2.5 top-2.5 h-5 w-5 border-r border-t border-[#9f7a44]/45" />
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 h-5 w-5 border-b border-l border-[#9f7a44]/45" />
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 h-5 w-5 border-b border-r border-[#9f7a44]/45" />
    </>
  );
}
