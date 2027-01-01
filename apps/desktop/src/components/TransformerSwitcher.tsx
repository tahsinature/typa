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
          className="flex h-7 items-center gap-2 rounded-md px-2 text-xs font-medium text-text-secondary hover:text-text hover:bg-bg-hover/50 focus-visible:ring-2 focus-visible:ring-accent cursor-pointer transition-colors max-[780px]:px-1.5"
        >
          <TransformerIcon color={color} iconPath={iconPath} />
          <span className="truncate max-w-[16vw] max-[780px]:hidden">{transformName}</span>
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-text-muted max-[780px]:hidden" aria-hidden>
            <path d="m2 4 4 4 4-4" />
          </svg>
        </button>
      </TooltipTrigger>
      <TooltipContent side="left" align="start" collisionPadding={8} sideOffset={10} className="max-w-[260px] !rounded-lg !px-3 !py-2 [body:has(#transformer-help-trigger_[aria-expanded=true])_&>p]:hidden">
        <div className="flex items-center justify-between gap-5">
          <span className="text-xs font-medium text-text">{transformName}{preset && ` · ${preset}`}</span>
          <kbd className="font-sans text-text-muted">Switch ⌘K</kbd>
        </div>
        {description && <p className="mt-1 leading-relaxed">{description}</p>}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2">
          <span>{inputPanel === "None" ? "No separate panel" : inputPanel}</span>
          <span aria-hidden className="text-text-muted">→</span>
          <span>{outputPanel === "None" ? "No separate panel" : outputPanel}</span>
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
