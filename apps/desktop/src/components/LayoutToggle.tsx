import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSettingsStore } from "@/stores/settingsStore";
import { useTabStore } from "@/stores/tabStore";
import { LayoutHorizontalIcon, LayoutVerticalIcon } from "./Icons";
import { IconButton } from "./ui/icon-button";

/** Mounted alongside the split view so the shortcut and button share its lifetime. */
export function LayoutToggle({ tabId }: { tabId: string }) {
  const active = useTabStore((s) => s.activeTabId === tabId);
  const layout = useSettingsStore((s) => s.layout);
  const toggle = useSettingsStore((s) => s.toggleLayout);
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;
    setToolbar(document.getElementById("layout-trigger"));
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key === "l") {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [active, toggle]);

  if (!active || !toolbar) return null;
  const label = layout === "vertical" ? "Side-by-side" : "Stacked";
  return createPortal(
    <IconButton size="toolbar" onClick={toggle} aria-label={label} tooltip={label} shortcut="⌘L">
      {layout === "vertical" ? <LayoutHorizontalIcon /> : <LayoutVerticalIcon />}
    </IconButton>,
    toolbar,
  );
}
