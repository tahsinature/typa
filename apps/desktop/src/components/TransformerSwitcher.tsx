import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { getTransformerMeta } from "@/lib/transformer-meta";
import { useTabStore } from "@/stores/tabStore";
import { TransformerIcon } from "./Icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

interface SwitcherProps {
  tabId: string | null;
  transformId: string;
  description?: string;
  inputPanel: string;
  outputPanel: string;
  preset?: string;
  inToolbar?: boolean;
}

/** Keep the details beside their source state, with a local trigger in fullscreen. */
export function TransformerSwitcher({ tabId, inToolbar = true, ...details }: SwitcherProps) {
  const active = useTabStore((s) => s.activeTabId === tabId);
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setToolbar(document.getElementById("transformer-switcher"));
  }, []);

  if (!active) return null;
  const control = <SwitcherButton {...details} />;
  if (!inToolbar) return control;
  return toolbar && createPortal(control, toolbar);
}

function SwitcherButton({ transformId, description, inputPanel, outputPanel, preset }: Omit<SwitcherProps, "tabId" | "inToolbar">) {
  const { transformName, iconPath, color } = getTransformerMeta(transformId);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`Switch transformer, current transformer: ${transformName}`}
          aria-haspopup="dialog"
          aria-keyshortcuts="Meta+K Control+K"
          onClick={() => window.dispatchEvent(new Event("open-transformer-picker"))}
          className="flex h-7 items-center gap-1.5 rounded-lg bg-bg-elevated/60 px-2 text-xs font-medium text-text hover:bg-bg-hover data-[state=delayed-open]:bg-bg-hover focus-visible:ring-2 focus-visible:ring-accent cursor-pointer transition-colors max-[780px]:px-1.5"
        >
          <TransformerIcon color={color} iconPath={iconPath} />
          <span className="truncate max-w-[16vw] max-[780px]:hidden">{transformName}</span>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-text-secondary max-[780px]:hidden" aria-hidden>
            <path d="m2 4 4 4 4-4" />
          </svg>
        </button>
      </TooltipTrigger>
      <TooltipContent align="end" sideOffset={8} className="w-[284px] !rounded-xl !p-4 !text-xs !shadow-lg">
        <p className="font-semibold text-sm text-text">{transformName}</p>
        {description && <p className="mt-1.5 leading-relaxed">{description}</p>}
        <dl className="my-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-border py-3">
          <dt>Input</dt>
          <dd className="font-medium text-text">{inputPanel === "None" ? "No separate panel" : inputPanel}</dd>
          <dt>Output</dt>
          <dd className="font-medium text-text">{outputPanel === "None" ? "No separate panel" : outputPanel}</dd>
          {preset && <><dt>Preset</dt><dd className="font-medium text-text">{preset}</dd></>}
        </dl>
        <div className="flex items-center justify-between">
          Switch transformer
          <kbd className="rounded border border-border px-1.5 py-0.5 font-sans text-[11px]">⌘K</kbd>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
