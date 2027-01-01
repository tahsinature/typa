import type { ComponentType } from "react";
import QRCode from "qrcode";

// Illustrative samples avoid mounting editors or rerunning the active transform.
const qr = QRCode.create("Hello!").modules;
const rows = ["Coffee", "4", "Lunch", "12", "Total", "16"];
const samples: Record<string, string> = {
  "raw-output": "Coffee    4\nLunch    12\nTotal    16",
  "raw-input": "Hello, world!│",
  "json-tree": "▾ order\n   ▸ items  [2]\n     total: 16",
  "json-multi": '{\n  "items": 2,\n  "total": 16\n}',
  "hierarchy-tree": "Project\n├─ Archive\n└─ Notes",
  "image-details": "PNG    960 × 720\nJPG    960 × 720",
  "port-viewer": "localhost:3000\n● Listening",
  "port-table": "PORT    PROCESS\n3000    node\n8000    python",
  "ratio-workspace": "16 : 9\n1920 × 1080",
  validation: "✓ Valid JSON",
};

export function ViewPreview({ id, icon: Icon }: { id: string; icon: ComponentType }) {
  switch (id) {
    case "present-big-text":
      return <strong className="text-5xl tracking-tight text-danger">Hello!</strong>;
    case "present-spell-out":
      return <div className="flex gap-1">{["Hotel", "Echo", "Lima"].map(word => (
        <div key={word} className="w-12 rounded-lg bg-bg-elevated py-3 text-center text-[11px]">
          <b className="block text-xl text-result">{word[0]}</b>{word}
        </div>
      ))}</div>;
    case "present-qr-code":
      return <svg width="116" height="116" viewBox={`-4 -4 ${qr.size + 8} ${qr.size + 8}`} shapeRendering="crispEdges" className="rounded-lg bg-white">
        <path d={Array.from(qr.data, (on, i) => on ? `M${i % qr.size} ${Math.floor(i / qr.size)}h1v1h-1Z` : "").join("")} />
      </svg>;
    case "number-tools":
      return <div className="text-center text-xs"><strong className="mb-2 block font-mono text-2xl text-accent">1,250</strong>One thousand two hundred<br />fifty</div>;
    case "sheet":
    case "image":
    case "table":
      return <div className={id === "image" ? "rounded-lg bg-linear-to-br from-indigo-500 to-pink-300 p-3" : ""}>
        <div className={`grid grid-cols-[2fr_1fr] bg-bg font-mono text-xs [&>:nth-child(even)]:text-right ${id === "table" ? "border border-border [&>*]:border [&>*]:border-border" : "[&>:nth-child(even)]:text-result"}`}>
          {rows.map(cell => <span key={cell} className="px-3 py-1">{cell}</span>)}
        </div>
      </div>;
    case "visual-diff":
    case "diff":
      return <div className={`flex gap-1 font-mono text-xs ${id === "diff" ? "flex-col" : ""}`}>
        <span className="rounded bg-danger/15 p-2 text-danger">− old</span>
        <span className="rounded bg-result/15 p-2 text-result">+ new</span>
      </div>;
    case "image-fade":
    case "image-slider":
    case "image-split":
    case "image-highlight":
      return <svg viewBox="0 0 160 90" className="w-4/5 rounded-lg bg-accent/10">
        <path fill="var(--cl-accent)" d="M0 76L44 25L110 90H0Z" />
        <path fill="var(--cl-result)" d="M46 90L116 32L160 78V90Z" />
        <circle cx="119" cy="19" r="9" fill="var(--cl-danger)" />
        {id === "image-highlight" && <circle cx="119" cy="19" r="14" fill="none" stroke="var(--cl-danger)" />}
        {id === "image-fade" && <circle cx="96" cy="19" r="9" fill="var(--cl-danger)" opacity=".4" />}
        {id === "image-split" && <path stroke="var(--bg)" strokeWidth="8" d="M80 0V90" />}
        {id === "image-slider" && <g fill="white"><path stroke="white" d="M80 0V90" /><circle cx="80" cy="45" r="6" /></g>}
      </svg>;
    default:
      return samples[id] ? <pre className="text-xs leading-6 text-accent">{samples[id]}</pre>
        : <span className="text-accent [&>svg]:size-16"><Icon /></span>;
  }
}
