import { CounterIcon, ImageIcon, TableIcon } from "../Icons";
import { ViewSwitcher } from "../view-switcher/ViewSwitcher";
import { useTabId } from "@/lib/tab-context";

const VIEWS = [
  { id: "sheet", name: "Sheet", icon: CounterIcon },
  { id: "table", name: "Table", icon: TableIcon },
  { id: "image", name: "Image", icon: ImageIcon },
] as const;

export type CalculatorView = typeof VIEWS[number]["id"];

interface CalculatorViewTabsProps {
  view: CalculatorView;
  onChange: (view: CalculatorView) => void;
  selectionCount: number;
}

export function CalculatorViewTabs({ view, onChange, selectionCount }: CalculatorViewTabsProps) {
  return (
    <div className="flex items-center gap-3 h-[32px] px-3 shrink-0 border-b border-border-subtle/50 bg-bg-surface/60 select-none">
      <ViewSwitcher tabId={useTabId()} pane="Calculator" views={VIEWS} value={view} onChange={onChange} />
      {view !== "sheet" && selectionCount > 0 && (
        <span className="text-[11px] text-text-faint">Showing {selectionCount} selected {selectionCount === 1 ? "line" : "lines"}</span>
      )}
    </div>
  );
}
