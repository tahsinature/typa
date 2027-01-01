import { currencyLabel } from "@/lib/currency-label";
import { useState } from "react";
import type { Amount } from "@typa/engine";
import { NumberPicker, currencyOptions } from "@/components/NumberPicker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTabId } from "@/lib/tab-context";
import { useSettingsStore } from "@/stores/settingsStore";
import { useTabStore } from "@/stores/tabStore";

const chip = "cursor-pointer rounded-md border border-border px-2 py-1 text-text-secondary hover:bg-bg-hover aria-pressed:border-accent/50 aria-pressed:bg-accent/10 aria-pressed:text-accent";

export function AmountControls({ amounts }: { amounts: Amount[] }) {
  const tabId = useTabId();
  const choice = useTabStore(s => s.tabs.find(t => t.id === tabId)?.amountChoice);
  const choose = useTabStore(s => s.chooseAmount);
  const saved = useSettingsStore(s => s.numberTools.currency);
  const [open, setOpen] = useState(false);
  if (!tabId) return null;
  const index = choice?.index ?? (amounts.length === 1 ? 0 : -1);
  const amount = amounts[index];
  if (amounts.length === 1 && !amount.currency && !amount.conflict && !amount.alternate) return null;

  return (
    <div className="mt-3 space-y-2 text-xs text-text-secondary">
      {amounts.length > 1 && (
        <div className="flex max-h-32 flex-wrap items-center gap-2 overflow-auto">
          <span>Choose an amount</span>
          {amounts.map((item, i) => (
            <button key={i} type="button" className={chip + " max-w-full truncate font-mono"}
              aria-pressed={i === index} onClick={() => choose(tabId, { index: i })}>
              {item.source}
            </button>
          ))}
        </div>
      )}
      {amount && (
        <div className="flex flex-wrap items-center gap-2">
          {amount.alternate && (
            <label className="flex items-center gap-2">
              Read as
              <select className="rounded-md border border-border bg-bg px-2 py-1 font-mono"
                value={choice?.alternate ? "alternate" : "default"}
                onChange={e => choose(tabId, { ...choice, alternate: e.target.value === "alternate" })}>
                <option value="default">{amount.normalized}</option>
                <option value="alternate">{amount.alternate}</option>
              </select>
            </label>
          )}
          {(amount.currency || amount.conflict) && (
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger className={chip}>
                {choice?.currency ? currencyLabel(choice.currency) : amount.conflict ? "Conflicting currencies · Choose" :
                  "Detected " + currencyLabel(amount.currency!) + (saved === "off" ? " · Off" : "")} ▾
              </PopoverTrigger>
              <PopoverContent align="start" aria-label="Currency for this amount" collisionPadding={10}
                className="w-72 max-h-[var(--radix-popover-content-available-height)] overflow-auto text-xs">
                <p className="mb-2 text-text">Currency for this amount</p>
                <NumberPicker picker="currency" selected={[choice?.currency ?? (saved === "off" ? saved : amount.currency ?? "off")]}
                  choose={code => {
                    const option = currencyOptions.find(item => item.code === code);
                    if (option) choose(tabId, { ...choice, currency: option.code });
                    setOpen(false);
                  }} />
              </PopoverContent>
            </Popover>
          )}
          {choice?.currency && (
            <button className="cursor-pointer text-accent hover:underline" onClick={() => choose(tabId, { ...choice, currency: undefined })}>
              Reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}
