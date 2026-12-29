export function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" opacity="0.7">
      <path d="M6 5.293l2.646-2.647.708.708L6.707 6l2.647 2.646-.708.708L6 6.707 3.354 9.354l-.708-.708L5.293 6 2.646 3.354l.708-.708L6 5.293z" />
    </svg>
  );
}

export function DragHandleIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
      <circle cx="3" cy="2" r="1" />
      <circle cx="7" cy="2" r="1" />
      <circle cx="3" cy="5" r="1" />
      <circle cx="7" cy="5" r="1" />
      <circle cx="3" cy="8" r="1" />
      <circle cx="7" cy="8" r="1" />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <path d="M6.5 1v4.5H11v1H6.5V11h-1V6.5H1v-1h4.5V1h1z" />
    </svg>
  );
}

export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" className={className}>
      <path d="M2.5 1.5L7.5 5L2.5 8.5V1.5z" />
    </svg>
  );
}

export function CodeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M5.854 4.146a.5.5 0 010 .708L3.207 7.5l2.647 2.646a.5.5 0 01-.708.708l-3-3a.5.5 0 010-.708l3-3a.5.5 0 01.708 0zm4.292 0a.5.5 0 00-.708.708L12.793 7.5l-2.647 2.646a.5.5 0 00.708.708l3-3a.5.5 0 000-.708l-3-3z" />
    </svg>
  );
}

export function TreeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M2 3.5A1.5 1.5 0 013.5 2h2A1.5 1.5 0 017 3.5v1A1.5 1.5 0 015.5 6H5v2h3.5A1.5 1.5 0 0110 9.5V10h.5a1.5 1.5 0 011.5 1.5v1a1.5 1.5 0 01-1.5 1.5h-2A7.5 7.5 0 017 12.5v-1A1.5 1.5 0 018.5 10H9v-.5a.5.5 0 00-.5-.5H5v1.5A1.5 1.5 0 013.5 12h-2A1.5 1.5 0 010 10.5v-1A1.5 1.5 0 011.5 8h2a.5.5 0 01.5.5V9h1V6H3.5A1.5 1.5 0 012 4.5v-1zM3.5 3a.5.5 0 00-.5.5v1a.5.5 0 00.5.5h2a.5.5 0 00.5-.5v-1a.5.5 0 00-.5-.5h-2zm-2 6.5a.5.5 0 01.5-.5h2a.5.5 0 01.5.5v1a.5.5 0 01-.5.5h-2a.5.5 0 01-.5-.5v-1zm9 1a.5.5 0 01.5-.5h2a.5.5 0 01.5.5v1a.5.5 0 01-.5.5h-2a.5.5 0 01-.5-.5v-1z" />
    </svg>
  );
}

export function TableIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M0 2a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H2a2 2 0 01-2-2V2zm15 2H1v10a1 1 0 001 1h12a1 1 0 001-1V4zm-5 1v3H6V5h4zM6 9h4v3H6V9zM5 5H1v3h4V5zm0 4H1v3h4V9zm6 0v3h4V9h-4zm4-1V5h-4v3h4z" />
    </svg>
  );
}

export function SideBySideIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M15 2H1a1 1 0 00-1 1v10a1 1 0 001 1h14a1 1 0 001-1V3a1 1 0 00-1-1zM7 13H1V3h6v10zm8 0H8V3h7v10zM3 5.5a.5.5 0 01.5-.5h2a.5.5 0 010 1h-2a.5.5 0 01-.5-.5zm7 0a.5.5 0 01.5-.5h2a.5.5 0 010 1h-2a.5.5 0 01-.5-.5zM3 8a.5.5 0 01.5-.5h2a.5.5 0 010 1h-2A.5.5 0 013 8zm7 0a.5.5 0 01.5-.5h2a.5.5 0 010 1h-2A.5.5 0 0110 8z" />
    </svg>
  );
}

export function DiffIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M2.5 1a1 1 0 00-1 1v12a1 1 0 001 1h5a.5.5 0 000-1H3V2h7v3.5a.5.5 0 001 0V2a1 1 0 00-1-1H2.5zM7 5.5a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5zm0 3a.5.5 0 01.5-.5h5a.5.5 0 010 1h-5a.5.5 0 01-.5-.5zM13.5 11a.5.5 0 010 1H12v1.5a.5.5 0 01-1 0V12H9.5a.5.5 0 010-1H11V9.5a.5.5 0 011 0V11h1.5zM4 5.5a.5.5 0 01.5-.5h1a.5.5 0 010 1h-1a.5.5 0 01-.5-.5zm0 3a.5.5 0 01.5-.5h1a.5.5 0 010 1h-1a.5.5 0 01-.5-.5z" />
    </svg>
  );
}

export function LayoutHorizontalIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M1 2a1 1 0 011-1h12a1 1 0 011 1v12a1 1 0 01-1 1H2a1 1 0 01-1-1V2zm1 0v12h5.5V2H2zm6.5 0v12H14V2H8.5z" />
    </svg>
  );
}

export function LayoutVerticalIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M1 2a1 1 0 011-1h12a1 1 0 011 1v12a1 1 0 01-1 1H2a1 1 0 01-1-1V2zm1 0v5.5h12V2H2zm0 6.5V14h12V8.5H2z" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M4 0a1 1 0 011 1v1h6V1a1 1 0 112 0v1h1a2 2 0 012 2v10a2 2 0 01-2 2H2a2 2 0 01-2-2V4a2 2 0 012-2h1V1a1 1 0 011-1zM1 6v8a1 1 0 001 1h12a1 1 0 001-1V6H1z" />
    </svg>
  );
}

export function WrapIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M2 3.5a.5.5 0 01.5-.5h11a.5.5 0 010 1h-11a.5.5 0 01-.5-.5zm0 4a.5.5 0 01.5-.5h9a2.5 2.5 0 010 5H7.707l1.147 1.146a.5.5 0 01-.708.708l-2-2a.5.5 0 010-.708l2-2a.5.5 0 01.708.708L7.707 11H11.5a1.5 1.5 0 000-3h-9a.5.5 0 01-.5-.5z" />
    </svg>
  );
}

export function FullscreenIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
    </svg>
  );
}

export function ExitFullscreenIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" />
    </svg>
  );
}

export function PasteIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.5 1h-5A1.5 1.5 0 004 2.5V3H2.5A1.5 1.5 0 001 4.5v10A1.5 1.5 0 002.5 16h8a1.5 1.5 0 001.5-1.5V13h1.5a1.5 1.5 0 001.5-1.5v-7L11.5 1z" />
      <path d="M12 13v1.5a.5.5 0 01-.5.5h-8a.5.5 0 01-.5-.5v-10a.5.5 0 01.5-.5H4" />
    </svg>
  );
}

export function ClearIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M2 4h12M5.333 4V2.667a1.333 1.333 0 011.334-1.334h2.666a1.333 1.333 0 011.334 1.334V4M12.667 4v9.333a1.333 1.333 0 01-1.334 1.334H4.667a1.333 1.333 0 01-1.334-1.334V4" />
    </svg>
  );
}

export function ImageIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M6.002 5.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
      <path d="M2.002 1a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V3a2 2 0 00-2-2h-12zm12 1a1 1 0 011 1v6.5l-3.777-1.947a.5.5 0 00-.577.093l-3.71 3.71-2.66-1.772a.5.5 0 00-.63.062L1.002 12V3a1 1 0 011-1h12z" />
    </svg>
  );
}

export function SplitIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M1 2a1 1 0 011-1h12a1 1 0 011 1v12a1 1 0 01-1 1H2a1 1 0 01-1-1V2zm6.5 0H2v12h5.5V2zm1 0v12H14V2H8.5z" />
    </svg>
  );
}

export function FadeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1a7 7 0 100 14A7 7 0 008 1zM2 8a6 6 0 016-6v12a6 6 0 01-6-6z" />
    </svg>
  );
}

export function SliderIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M7 1v14h2V1H7zM5 4L2 8l3 4V4zm6 0v8l3-4-3-4z" />
    </svg>
  );
}

export function HighlightIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0a8 8 0 100 16A8 8 0 008 0zm0 2a6 6 0 110 12A6 6 0 018 2zm0 2a4 4 0 100 8 4 4 0 000-8zm0 2a2 2 0 110 4 2 2 0 010-4z" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 1a6 6 0 110 12A6 6 0 018 2zm-.5 3a.75.75 0 111.5 0 .75.75 0 01-1.5 0zM7 7.5a.5.5 0 01.5-.5h1a.5.5 0 01.5.5v4a.5.5 0 01-.5.5h-1a.5.5 0 01-.5-.5v-4z" />
    </svg>
  );
}

export function CounterIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9h3m-1.5-1.5v3M10 9h1m3-1.5v3M9 15.5h6M4 20h16a2 2 0 002-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

export function DeleteIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
      <path d="M6 5.293l2.646-2.647.708.708L6.707 6l2.647 2.646-.708.708L6 6.707 3.354 9.354l-.708-.708L5.293 6 2.646 3.354l.708-.708L6 5.293z" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-faint" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="7" cy="7" r="5" /><path d="M11 11L14 14" />
    </svg>
  );
}

export function TransformerIcon({ color, iconPath, className }: { color: string; iconPath: string; className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke={`color-mix(in srgb, ${color} 70%, var(--text))`} strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={iconPath} />
    </svg>
  );
}
