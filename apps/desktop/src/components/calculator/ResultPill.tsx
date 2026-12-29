import { CheckIcon, CopyIcon } from "../CopyIcons";
import { useCopy } from "@/lib/useCopy";

/** A line result. Hovering shows a pill; clicking copies the value. */
export function ResultPill({ result, excluded }: { result: string; excluded?: boolean }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(result)}
      title={excluded ? "Excluded from totals. Click to copy" : "Click to copy"}
      className="group flex items-center gap-1.5 rounded-md px-2 -mr-2 h-full tabular-nums whitespace-nowrap cursor-pointer transition-colors hover:bg-bg-hover"
    >
      <span className="opacity-0 group-hover:opacity-100 text-text-muted transition-opacity">
        {copied ? <CheckIcon /> : <CopyIcon />}
      </span>
      <span className={excluded ? "text-text-muted" : "text-result"}>{result}</span>
    </button>
  );
}
