import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { HelpSection } from "@typa/engine";
import { useTabId } from "@/lib/tab-context";
import { useTabStore } from "@/stores/tabStore";
import { IconButton } from "../ui/icon-button";
import { HelpPanel, type ExampleActions } from "./HelpPanel";

interface HelpWorkspaceProps extends ExampleActions {
  name: string;
  sections: HelpSection[];
  children: ReactNode;
}

/** A transformer opts in by wrapping its editor and supplying its own sections. */
export function HelpWorkspace({ name, sections, children, ...actions }: HelpWorkspaceProps) {
  const tabId = useTabId();
  const active = useTabStore((s) => s.activeTabId === tabId);
  const [open, setOpen] = useState(false);
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const title = name + " help";

  useEffect(() => {
    setToolbar(document.getElementById("transformer-help-trigger"));
  }, []);

  useEffect(() => {
    if (!active || !open) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.isComposing || event.defaultPrevented) return;
      // Let transient UI and inline rename fields handle their own Escape first.
      if (document.querySelector('[role="dialog"], [role="menu"], .monaco-editor .suggest-widget.visible')) return;
      const target = event.target;
      const inHelp = target instanceof Node && document.getElementById(id)?.contains(target);
      if (!inHelp && target instanceof Element && target.closest("input, .find-widget")) return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      if (inHelp) trigger.current?.focus();
    }
    window.addEventListener("keydown", handleEscape, true);
    return () => window.removeEventListener("keydown", handleEscape, true);
  }, [active, open, id]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div className="@container relative flex h-full min-w-0">
      <div className="min-w-0 flex-1 overflow-hidden">{children}</div>
      {active && toolbar && sections.length > 0 && createPortal(
        <IconButton size="toolbar" ref={trigger} tooltip={title} aria-label={title} active={open}
          aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
            <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
          </svg>
        </IconButton>,
        toolbar,
      )}
      {open && (
        <HelpPanel id={id} title={title} sections={sections} onClose={close} {...actions} />
      )}
    </div>
  );
}
