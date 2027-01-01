import { useId, useRef, type ComponentType } from "react";
import { SearchIcon } from "../Icons";
import { ViewPreview } from "./ViewPreview";
import { Dialog } from "radix-ui";
import { useTabStore } from "@/stores/tabStore";
import { viewDescriptions } from "./descriptions";
import { useViewCycle } from "./useViewCycle";

function revealOption(option: HTMLDivElement | null) {
  option?.scrollIntoView({ block: "nearest" });
}

interface View<Id extends string> {
  id: Id;
  name: string;
  icon: ComponentType;
}

interface Props<Id extends string> {
  tabId: string | null;
  pane: "Input" | "Output" | "Calculator";
  views: readonly View<Id>[];
  value: Id;
  onChange: (id: Id) => void;
  disabled?: boolean;
  inputOnly?: boolean;
}

export function ViewSwitcher<Id extends string>({ tabId, pane, views, value, onChange, disabled, inputOnly }: Props<Id>) {
  const active = useTabStore(s => s.activeTabId === tabId);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const previous = useRef<HTMLElement | null>(null);
  const current = views.findIndex(view => view.id === value);
  const { cycle, results, update, select, search } = useViewCycle({
    enabled: active && !disabled && current >= 0 && views.length > 1,
    views,
    current,
    accepts(target) {
      const input = target instanceof Element && target.closest("[data-view-input]");
      if (pane === "Input") return input ? input.contains(trigger.current) : !!inputOnly;
      return !input;
    },
    commit: index => onChange(views[index].id),
  });

  if (current < 0 || views.length < 2) return null;
  const { name, icon: Icon } = views[current];
  const selected = cycle && views[cycle.index];
  const title = pane + " views";
  return (
    <Dialog.Root open={!!cycle && active} onOpenChange={open => update(open ? { index: current, query: "" } : null)}>
      <Dialog.Trigger asChild>
        <button type="button" ref={trigger} disabled={disabled}
          aria-label={`${title}, current view: ${name}`} aria-keyshortcuts="Meta+[ Meta+] Control+[ Control+]"
          title={disabled ? "Output unavailable" : "Switch view (⌘[ / ⌘])"}
          className="flex h-6 min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[11px] font-medium text-text-secondary transition-colors hover:bg-bg-hover hover:text-text focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:opacity-40">
          <Icon />
          <span className="truncate">{name}</span>
          <svg className="shrink-0 text-text-muted" width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <path d="m2 4 4 4 4-4" />
          </svg>
        </button>
      </Dialog.Trigger>
      {cycle && (
        <Dialog.Portal>
          <Dialog.Overlay className="palette-overlay fixed inset-0 z-[92] bg-black/30 backdrop-blur-[3px]" />
          <Dialog.Content
            onOpenAutoFocus={event => {
              event.preventDefault();
              previous.current = document.activeElement as HTMLElement;
              input.current?.focus();
            }}
            onCloseAutoFocus={event => {
              event.preventDefault();
              const last = previous.current;
              if (last && last !== document.body && last.getClientRects().length) last.focus();
              else trigger.current?.focus();
            }}
            className="palette-content fixed left-1/2 top-1/2 z-[93] flex w-[440px] max-w-[calc(100vw-24px)] max-h-[calc(100vh-24px)] flex-col rounded-[22px] border border-border bg-bg-elevated/95 text-text shadow-2xl outline-none backdrop-blur-xl">
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <div className="relative mx-4 mt-4 flex h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-bg pl-8 pr-3 text-text-secondary focus-within:border-accent/70">
              <SearchIcon />
              <input ref={input} role="combobox" aria-label="Search views" aria-expanded="true"
                aria-controls={listId} aria-activedescendant={selected ? listId + cycle.index : undefined}
                placeholder="Search views" autoComplete="off" spellCheck={false} value={cycle.query}
                onPointerDown={() => search(cycle.query)} onChange={event => search(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-secondary" />
              <button type="button" disabled={!cycle.modifier}
                onClick={() => { search(cycle.query); input.current?.focus(); }}
                className="rounded-md bg-bg-elevated px-2 py-1 text-[11px] font-medium enabled:cursor-pointer enabled:hover:text-text disabled:bg-result/10 disabled:text-result">
                {cycle.modifier ? "Keep open" : "Keep open ✓"}
              </button>
            </div>
            <div className="grid h-[238px] min-h-0 grid-cols-[42%_1fr] gap-3 p-4">
              <div role="listbox" id={listId} aria-label={title} className="col-start-1 row-start-1 space-y-2 overflow-y-auto">
                {results.map(i => {
                  const { id, icon: Glyph, name } = views[i];
                  const tint = ["bg-accent/15 text-accent", "bg-result/15 text-result", "bg-danger/15 text-danger"][i % 3];
                  return (
                    <div role="option" key={id} id={listId + i} aria-selected={cycle.index === i}
                      ref={cycle.index === i ? revealOption : undefined}
                      onMouseDown={event => event.preventDefault()} onClick={() => select(i)}
                      className="flex min-h-[60px] cursor-pointer items-center gap-2 rounded-xl border border-transparent px-2 text-[13px] font-medium text-text-secondary hover:bg-bg-hover aria-selected:border-accent/60 aria-selected:bg-accent/10 aria-selected:text-text">
                      <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-lg [&>svg]:size-5 ${tint}`}><Glyph /></span>
                      <span className="break-words">{name}</span>
                    </div>
                  );
                })}
              </div>
              {selected ? (
                <div className="min-w-0 overflow-y-auto">
                  <div aria-hidden className="flex h-[140px] items-center justify-center overflow-hidden rounded-xl border border-border bg-bg">
                    <ViewPreview id={selected.id} icon={selected.icon} />
                  </div>
                  <Dialog.Description className="mt-2 text-center text-[13px] leading-[18px] text-text-secondary">
                    {viewDescriptions[selected.id] ?? selected.name}
                  </Dialog.Description>
                </div>
              ) : (
                <Dialog.Description role="status" className="col-span-2 col-start-1 row-start-1 place-self-center text-sm text-text-secondary">
                  No matching views
                </Dialog.Description>
              )}
            </div>
            <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border px-4 text-xs text-text-secondary [&_kbd]:mr-1 [&_kbd]:rounded [&_kbd]:bg-bg [&_kbd]:px-1.5 [&_kbd]:py-1 [&_kbd]:font-sans [&_kbd]:text-[11px] [&_kbd]:text-text">
              {cycle.modifier ? (
                <>
                  <span><kbd>Shift</kbd> Keep open &amp; search</span>
                  <span>Release {cycle.modifier === "Meta" ? "⌘" : "Ctrl"} to select</span>
                </>
              ) : (
                <>
                  <span><kbd>↑ ↓</kbd> Navigate</span>
                  <span><kbd>Enter</kbd> Select</span>
                  <span><kbd>Esc</kbd> Cancel</span>
                </>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}
