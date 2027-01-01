import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Currency } from "@typa/engine";
import { CloseIcon, DragHandleIcon } from "@/components/Icons";
import { CheckIcon, CopyIcon } from "@/components/CopyIcons";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCopy } from "@/lib/useCopy";
import { currencyName } from "@/lib/currency-label";

export interface Quote {
  code: Currency;
  amount: string | null;
  rate: number | null;
}

interface Props {
  quote: Quote;
  source: Currency;
  switchTo: (code: Currency, value: string) => void;
  remove?: () => void;
  loading: boolean;
}

export function displayAmount(amount: string) {
  const [integer, fraction] = amount.split(".");
  return integer.replace(/\B(?=(\d{3})+$)/g, ",") + (fraction ? "." + fraction : "");
}

export function ConversionRow({ quote, source, switchTo, remove, loading }: Props) {
  const { code, amount, rate } = quote;
  const { copied, copy } = useCopy();
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: code, disabled: !remove });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group relative flex items-center gap-2 border-t border-border-subtle/60 py-2.5 text-xs ${isDragging ? "z-10 bg-bg-elevated shadow-lg" : ""}`}>
      {remove ? (
        <button {...attributes} {...listeners} aria-label={"Reorder " + code}
          className="flex size-5 shrink-0 touch-none cursor-grab items-center justify-center text-text-faint hover:text-text active:cursor-grabbing">
          <DragHandleIcon />
        </button>
      ) : <span className="size-5" />}
      <span className="font-mono font-medium text-text">{code}</span>
      <span className="hidden truncate text-text-muted @sm:block">{currencyName(code)}</span>
      <div className="ml-auto min-w-0 text-right">
        {amount !== null && rate !== null ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="cursor-pointer rounded px-1 py-1 font-mono text-[13px] tabular-nums text-result hover:bg-bg-hover [overflow-wrap:anywhere]"
                aria-label={`Use ${amount} ${code} as source`} onClick={() => switchTo(code, amount)}>
                {displayAmount(amount)}
              </button>
            </TooltipTrigger>
            <TooltipContent>
              1 {source} = {rate.toLocaleString("en-US", { maximumSignificantDigits: 8 })} {code} · Click to use as source
            </TooltipContent>
          </Tooltip>
        ) : <span className="text-text-muted">{loading ? "Loading…" : "Unavailable"}</span>}
      </div>
      <IconButton aria-label={"Copy " + code + " amount"} tooltip={copied ? "Copied" : "Copy amount"}
        disabled={amount === null} onClick={() => amount !== null && copy(amount)} className="[&>svg]:size-3.5">
        {copied ? <CheckIcon /> : <CopyIcon />}
      </IconButton>
      {remove ? (
        <IconButton aria-label={"Remove " + code} tooltip={"Remove " + code} onClick={remove}
          className="opacity-50 group-hover:opacity-100 focus-visible:opacity-100">
          <CloseIcon />
        </IconButton>
      ) : <span className="size-6" />}
    </div>
  );
}
