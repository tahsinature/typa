import { useId, useRef } from "react";
import type { NumberReport, NumberSection } from "@typa/engine";
import { CheckIcon, CopyIcon } from "@/components/CopyIcons";
import { CounterIcon } from "@/components/Icons";
import { useCopy } from "@/lib/useCopy";
import { CurrencyPanel } from "./currency-panel";
import { AmountControls } from "./amount-controls";
import { registerOutputView } from "./registry";

function ResultRow({ label, value, words }: { label: string; value: string; words: boolean }) {
  const { copy, copied } = useCopy();
  return (
    <div className="group flex items-center gap-2 border-t border-border-subtle/60 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-1 @[290px]:flex-row @[290px]:items-baseline @[290px]:gap-4">
        <dt className="w-24 shrink-0 text-xs text-text-secondary">{label}</dt>
        <dd lang={label === "Bengali" ? "bn" : "en"}
          className={`min-w-0 flex-1 select-text [overflow-wrap:anywhere] ${words ? "text-sm leading-relaxed" : "font-mono text-[13px] @[290px]:text-right"}`}>
          {value}
        </dd>
      </div>
      <button type="button" title={copied ? "Copied" : "Copy " + label}
        aria-label={copied ? "Copied" : "Copy " + label} onClick={() => copy(value)}
        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-muted transition-colors group-hover:text-text-secondary hover:bg-bg-hover hover:text-accent [&>svg]:size-3.5">
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
    </div>
  );
}

const symbols: Record<string, string> = {
  "In words": "Aa", Formatting: "#", "Number bases": "01", Properties: "±",
};

function ResultSection({ section }: { section: NumberSection }) {
  const words = section.title === "In words";
  return (
    <details open className={`@container rounded-xl border border-border-subtle bg-bg-surface/50 px-4 ${words ? "col-span-full" : ""}`}>
      <summary className="flex cursor-pointer list-none items-center gap-2.5 py-3.5 text-[13px] font-semibold [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="font-mono text-[14px] font-medium text-accent">{symbols[section.title]}</span>
        {section.title}
        <svg className="ml-auto size-3.5 text-text-muted transition-transform [details:not([open])_&]:-rotate-90" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="m3 6 5 5 5-5" />
        </svg>
      </summary>
      <dl>
        {Object.entries(section.rows).map(([label, value]) => (
          <ResultRow key={label} label={label} value={value} words={words} />
        ))}
      </dl>
      {section.note && <p className="pb-4 text-xs text-text-secondary">{section.note}</p>}
    </details>
  );
}

interface Props {
  data: NumberReport;
  input?: string;
  onInputChange?: (value: string) => void;
}

function NumberTools({ data, input = "", onInputChange }: Props) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  function replace(value: string) {
    onInputChange?.(value);
    field.current?.focus();
  }
  return (
    <div className="@container h-full overflow-auto bg-bg text-text">
      <div className="mx-auto max-w-[940px] px-4 py-6 @lg:px-8">
        <label htmlFor={id} className="text-[11px] font-semibold uppercase tracking-[0.15em] text-text-secondary">
          Number
        </label>
        <div className="mt-1 flex items-center gap-2 border-b border-border pb-2 transition-colors focus-within:border-accent">
          <textarea ref={field} id={id} autoFocus rows={Math.min(4, input.split("\n").length)} wrap="off" autoComplete="off" spellCheck={false}
            value={input} placeholder="Enter a number" onChange={e => onInputChange?.(e.target.value)}
            aria-invalid={!!data.error}
            className={`min-w-0 flex-1 resize-none bg-transparent font-mono leading-tight tracking-tight text-text outline-none placeholder:text-text-faint ${input.length > 28 || input.includes("\n") ? "text-base" : "text-[clamp(22px,5cqw,38px)]"}`} />
          {input && <button type="button" onClick={() => replace("")} className="cursor-pointer rounded-md px-2 py-1 text-xs text-text-muted hover:bg-bg-hover hover:text-text">Clear</button>}
        </div>
        {data.amounts && <AmountControls amounts={data.amounts} />}
        {data.source && <CurrencyPanel key={data.source.currency + data.source.amount} original={data.source} />}
        {data.error && <p role="alert" className="mt-3 text-[13px] text-danger">{data.error}</p>}
        {!input.trim() || data.error ? (
          <div className="mt-6">
            <p className="mb-4 text-sm leading-relaxed text-text-secondary">Spell a number, write a currency amount, or compare number formats.</p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
              Try
              {["1,234,567.89", "2026", "-0.005"].map(value => (
                <button type="button" key={value} onClick={() => replace(value)}
                  className="cursor-pointer rounded-md border border-border-subtle px-3 py-2 font-mono text-text-secondary hover:border-accent/50 hover:text-accent">{value}</button>
              ))}
            </div>
          </div>
        ) : !data.sections.length && data.amounts?.length === 1 && (
          <p className="mt-6 text-sm text-text-secondary">No formats are available for this number. Choose more in Customize.</p>
        )}
        <div className="mt-5 grid grid-cols-1 items-start gap-4 @2xl:grid-cols-2">
          {data.sections.map(section => <ResultSection key={section.title} section={section} />)}
        </div>
      </div>
    </div>
  );
}

registerOutputView<NumberReport>({
  id: "number-tools",
  name: "Dashboard",
  icon: CounterIcon,
  parse: (_, data) => {
    const report = data as NumberReport | undefined;
    return Array.isArray(report?.sections) ? report : { sections: [] };
  },
  component: NumberTools,
});
