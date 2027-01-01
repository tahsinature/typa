import { useEffect, useRef, useState } from "react";
import { viewDescriptions } from "./descriptions";

interface Cycle {
  index: number;
  modifier?: "Meta" | "Control";
  query: string;
}

interface Options {
  enabled: boolean;
  current: number;
  views: readonly { id: string; name: string }[];
  accepts: (target: EventTarget | null) => boolean;
  commit: (index: number) => void;
}

export function useViewCycle({ enabled, current, views, accepts, commit }: Options) {
  const [cycle, setCycle] = useState<Cycle | null>(null);
  // Command can be released before React renders the next selection.
  const pending = useRef<Cycle | null>(null);
  function update(next: Cycle | null) {
    pending.current = next;
    setCycle(next);
  }

  function matches(query: string) {
    const words = query.trim().toLowerCase().split(/\s+/);
    return views.flatMap(({ id, name }, i) => {
      const text = (name + " " + (viewDescriptions[id] ?? "")).toLowerCase();
      return words.every(word => text.includes(word)) ? [i] : [];
    });
  }

  function search(query: string) {
    const results = matches(query);
    const index = pending.current?.index ?? current;
    update({ query, index: results.includes(index) ? index : results[0] ?? -1 });
  }

  function select(index: number) {
    if (!views[index]) return;
    update(null);
    commit(index);
  }

  useEffect(() => {
    if (!enabled) {
      update(null);
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.isComposing || event.defaultPrevented) return;
      const open = pending.current;
      const bracket = (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey &&
        (event.code === "BracketLeft" || event.code === "BracketRight");
      if (!open) {
        if (!bracket || !accepts(event.target)) return;
        if (document.querySelector('[role="dialog"], [role="menu"], [role="alertdialog"]')) return;
      }
      if (open?.modifier && event.key === "Shift") {
        update({ ...open, modifier: undefined });
        return;
      }
      const arrow = event.key === "ArrowUp" || event.key === "ArrowDown" ||
        (!open?.query && (event.key === "ArrowLeft" || event.key === "ArrowRight"));
      if (!bracket && !arrow && event.key !== "Escape" && event.key !== "Enter") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.key === "Escape") return update(null);
      if (event.key === "Enter" && open) return select(open.index);
      const step = ["BracketLeft", "ArrowLeft", "ArrowUp"].includes(event.code) ? -1 : 1;
      const query = open?.query ?? "";
      const results = matches(query);
      if (!results.length) return;
      const pos = results.indexOf(open?.index ?? current);
      update({
        index: results[(pos + step + results.length) % results.length],
        modifier: open ? open.modifier : event.metaKey ? "Meta" : "Control",
        query,
      });
    }

    function onKeyUp(event: KeyboardEvent) {
      const open = pending.current;
      if (open && open.modifier === event.key) select(open.index);
    }

    function cancel() {
      if (pending.current) update(null);
    }

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", cancel);
    };
  }, [enabled, views, current, accepts, commit]);

  return { cycle, results: cycle ? matches(cycle.query) : [], update, select, search };
}
