import { useRef, useState } from "react";

const key = "typa:helpWidth";
const min = 280;
const max = 520;
const clamp = (width: number) => Math.max(min, Math.min(max, width));

export function useHelpWidth() {
  return useState(() => clamp(Number(localStorage.getItem(key)) || 344));
}

export function HelpResize({ width, onChange }: { width: number; onChange: (width: number) => void }) {
  const drag = useRef({ x: 0, width });

  function resize(next: number) {
    const value = clamp(next);
    onChange(value);
    localStorage.setItem(key, String(value));
  }

  return (
    <div role="separator" tabIndex={0} aria-label="Resize help" aria-orientation="vertical"
      aria-valuemin={min} aria-valuemax={max} aria-valuenow={width}
      className="absolute inset-y-0 -left-1 z-10 w-2 cursor-col-resize touch-none outline-none after:absolute after:inset-y-0 after:left-1 after:w-0.5 hover:after:bg-accent focus-visible:after:bg-accent active:after:bg-accent"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, width: e.currentTarget.parentElement!.offsetWidth };
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) resize(drag.current.width + drag.current.x - e.clientX);
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        resize(width + (e.key === "ArrowLeft" ? 16 : -16));
      }}
      onDoubleClick={() => resize(344)}
    />
  );
}
