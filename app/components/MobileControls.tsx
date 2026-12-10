"use client";

import { useRef, useState } from "react";
import type { RefObject } from "react";
import type { InputState } from "./input";

export default function MobileControls({
  inputRef,
}: {
  inputRef: RefObject<InputState>;
}) {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const activeId = useRef<number | null>(null);
  const [active, setActive] = useState(false);

  const update = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    const knob = knobRef.current;
    if (!base || !knob) return;
    const rect = base.getBoundingClientRect();
    const r = rect.width / 2;
    const maxDist = r - 18;
    let dx = clientX - (rect.left + r);
    let dy = clientY - (rect.top + r);
    const len = Math.hypot(dx, dy);
    if (len > maxDist) {
      dx = (dx / len) * maxDist;
      dy = (dy / len) * maxDist;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    inputRef.current.moveX = dx / maxDist;
    inputRef.current.moveY = -dy / maxDist;
  };

  const reset = () => {
    activeId.current = null;
    setActive(false);
    if (knobRef.current) knobRef.current.style.transform = "translate(0px,0px)";
    inputRef.current.moveX = 0;
    inputRef.current.moveY = 0;
  };

  return (
    <div className="mobile-controls pointer-events-auto fixed bottom-5 left-5 z-20 flex-col items-center gap-1.5">
      <div
        ref={baseRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (activeId.current !== null) return;
          e.preventDefault();
          activeId.current = e.pointerId;
          setActive(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          update(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activeId.current === e.pointerId) update(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activeId.current === e.pointerId) reset();
        }}
        onPointerCancel={(e) => {
          if (activeId.current === e.pointerId) reset();
        }}
        onLostPointerCapture={(e) => {
          if (activeId.current === e.pointerId) reset();
        }}
        aria-label="Kontrol lingkaran untuk maju, kiri, kanan, dan mundur"
        className={`relative h-28 w-28 touch-none select-none rounded-full border backdrop-blur-md transition-shadow ${
          active
            ? "border-[#f3d98f]/90 bg-[#28070d]/70 shadow-[0_0_32px_rgba(243,217,143,0.45)]"
            : "border-[#d9b36a]/55 bg-black/40 shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
        }`}
      >
        {/* Cincin dalam halus */}
        <div className="pointer-events-none absolute inset-3 rounded-full border border-[#d9b36a]/20" />

        {/* Penunjuk arah maju, kiri, kanan, mundur */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[10px] text-[#e9c97f]/75">
          <span className="absolute top-1.5">▲</span>
          <span className="absolute bottom-1.5">▼</span>
          <span className="absolute left-2">◀</span>
          <span className="absolute right-2">▶</span>
        </div>

        {/* Tombol lingkaran tengah */}
        <div
          ref={knobRef}
          className="pointer-events-none absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] h-11 w-11 rounded-full border border-[#fff2cb]/50 bg-gradient-to-br from-[#f6dd96] via-[#d4a94f] to-[#a87a2a] shadow-[0_4px_14px_rgba(0,0,0,0.6)]"
        />
      </div>
    </div>
  );
}
