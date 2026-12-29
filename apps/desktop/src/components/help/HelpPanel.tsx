import { useMemo, useRef, useState, type ReactNode } from "react";
import type { HelpSection, HelpTopic } from "@typa/engine";
import { CloseIcon, ChevronIcon, SearchIcon } from "../Icons";
import { IconButton } from "../ui/icon-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { CheckIcon, CopyIcon } from "../CopyIcons";
import { useCopy } from "@/lib/useCopy";
import { HelpResize, useHelpWidth } from "./HelpResize";

export interface ExampleActions {
  highlight?: (example: string) => ReactNode;
  preview?: (example: string) => string | null;
  onTry?: (example: string) => void;
}

interface PanelProps extends ExampleActions {
  title: string;
  id: string;
  sections: HelpSection[];
  onClose: () => void;
}

function matches(topic: HelpTopic, query: string) {
  return [topic.title, topic.description, ...(topic.examples ?? [])]
    .some((text) => text.toLowerCase().includes(query));
}

export function HelpPanel({ id, title, sections, onClose, onTry, preview, highlight }: PanelProps) {
  const [width, setWidth] = useHelpWidth();
  const panel = useRef<HTMLElement>(null);
  const [search, setSearch] = useState("");
  const [section, setSection] = useState(sections[0].title);
  const query = search.trim().toLowerCase();
  const results = query ? sections.flatMap((s) => s.topics.filter((t) => matches(t, query))) : [];

  function tryExample(example: string) {
    if (panel.current && getComputedStyle(panel.current).position === "absolute") onClose();
    onTry?.(example);
  }

  function topics(items: HelpTopic[]) {
    return items.map(({ title, description, examples }, index) => (
      <details key={title} name={query ? undefined : id} open={!!query || index === 0} className="group/topic border-b border-border-subtle">
        <summary className="flex items-center gap-2 py-3 cursor-pointer list-none text-[13px] font-medium hover:text-accent [&::-webkit-details-marker]:hidden">
          <ChevronIcon className="text-text-muted transition-transform group-open/topic:rotate-90" />
          {title}
        </summary>
        <div className="pl-[18px] pb-4 space-y-3">
          <p className="text-xs leading-5 text-text-secondary">{description}</p>
          {examples?.map((text) => (
            <Example key={text} text={text} highlight={highlight} preview={preview} onTry={onTry && tryExample} />
          ))}
        </div>
      </details>
    ));
  }

  return (
    <aside id={id} ref={panel} aria-label={title} style={{ width }}
      className="relative flex flex-col shrink-0 max-w-[calc(100%-340px)] bg-bg-surface border-l border-border-subtle @max-[640px]:absolute @max-[640px]:inset-y-0 @max-[640px]:right-0 @max-[640px]:z-30 @max-[640px]:max-w-full @max-[640px]:shadow-xl">
      <HelpResize width={width} onChange={setWidth} />
      <div className="flex items-center justify-between px-4 pt-3">
        <h2 className="font-semibold text-[16px]">{title}</h2>
        <IconButton aria-label="Close help" onClick={onClose}><CloseIcon /></IconButton>
      </div>
      <div className="relative mx-4 mt-3 mb-2">
        <SearchIcon />
        <input autoFocus type="search" aria-label="Search help" placeholder="Search functions and tips"
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-bg rounded-md border border-border pl-8 pr-2 h-8 text-xs placeholder:text-text-muted outline-none focus:border-accent/70" />
      </div>
      {query ? (
        <div key={query} className="overflow-auto px-4 pb-4">
          {results.length ? topics(results) : (
            <p className="mt-5 text-xs text-text-secondary">No matches. Try a function name or an example.</p>
          )}
        </div>
      ) : (
        <Tabs value={section} onValueChange={setSection} className="flex flex-col min-h-0">
          <TabsList aria-label="Help sections" className="mx-4 border-b border-border-subtle">
            {sections.map(({ title }) => (
              <TabsTrigger key={title} value={title}
                className="!rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:!bg-transparent data-[state=active]:!shadow-none cursor-pointer">
                {title}
              </TabsTrigger>
            ))}
          </TabsList>
          {sections.map(({ title, topics: items }) => (
            <TabsContent key={title} value={title} className="min-h-0 overflow-auto px-4 pb-4">{topics(items)}</TabsContent>
          ))}
        </Tabs>
      )}
    </aside>
  );
}

function Example({ text, preview, onTry, highlight }: ExampleActions & { text: string }) {
  const { copied, copy } = useCopy();
  const result = useMemo(() => preview?.(text), [preview, text]);
  return (
    <div>
      <div className="flex items-end flex-wrap justify-between gap-x-2 rounded-md border border-border bg-bg p-2 font-mono text-xs leading-5">
        <code className="whitespace-pre-wrap break-words text-text">{highlight ? highlight(text) : text}</code>
        {result && <span className="ml-auto text-result">{result}</span>}
      </div>
      <div className="mt-1 flex items-center justify-between">
        {onTry && <button onClick={() => onTry(text)} className="text-xs text-accent hover:underline cursor-pointer">Try it</button>}
        <IconButton aria-label="Copy example" tooltip={copied ? "Copied" : "Copy example"} onClick={() => copy(text)}
          className="ml-auto [&_svg]:size-3.5">{copied ? <CheckIcon /> : <CopyIcon />}</IconButton>
      </div>
    </div>
  );
}
