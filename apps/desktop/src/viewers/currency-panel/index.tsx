import { useState } from "react";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { convertCurrency, exchangeRate, numberCurrencies, type Currency } from "@typa/engine";
import { PlusIcon } from "@/components/Icons";
import { NumberPicker } from "@/components/NumberPicker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCopy } from "@/lib/useCopy";
import { useEngineStore } from "@/stores/engineStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { ConversionRow, displayAmount } from "./ConversionRow";
import { RateStatus } from "./RateStatus";

interface Source {
  currency: Currency;
  amount: string;
}

function AddCurrency({ exclude, add }: { exclude: Currency[]; add: (code: Currency) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="flex cursor-pointer items-center gap-1 rounded-md px-2 py-1.5 text-xs text-accent hover:bg-bg-hover">
        <PlusIcon /> Add currency
      </PopoverTrigger>
      <PopoverContent aria-label="Add currency" collisionPadding={10} className="w-72 max-h-[var(--radix-popover-content-available-height)] overflow-auto text-xs">
        <NumberPicker picker="target" selected={exclude} choose={id => {
          const item = numberCurrencies.find(option => option.code === id);
          if (item) add(item.code);
          setOpen(false);
        }} />
      </PopoverContent>
    </Popover>
  );
}

export function CurrencyPanel({ original }: { original: Source }) {
  const favorites = useSettingsStore(s => s.favoriteCurrencies);
  const save = useSettingsStore(s => s.setFavoriteCurrencies);
  const { snapshot, status } = useEngineStore();
  const [override, setOverride] = useState<Source | null>(null);
  const { copied, copy } = useCopy();
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const { currency, amount } = override ?? original;
  const targets = favorites.filter(code => code !== currency);
  // Always offer the reverse quote without changing the user's favorites.
  if (currency !== original.currency && !targets.includes(original.currency)) targets.unshift(original.currency);

  const quotes = targets.map(code => ({
    code,
    amount: snapshot && convertCurrency(amount, currency, code, snapshot.rates),
    rate: snapshot && exchangeRate(snapshot.rates, currency, code),
  }));
  const available = quotes.filter(q => q.amount !== null);
  const invalid = override && quotes.some(q => q.rate !== null && q.amount === null);
  const copyAll = () => copy([currency + " " + amount, ...available.map(q => q.code + " " + q.amount)].join("\n"));

  function switchTo(code: Currency, value: string) {
    setOverride({ currency: code, amount: value });
  }

  return (
    <section aria-label="Currency conversion" className="@container mt-5 rounded-xl border border-border-subtle bg-bg-surface/50 px-4">
      <div className="flex flex-wrap items-center justify-between gap-2 py-3">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold">
          <span aria-hidden className="text-base text-accent">⇄</span> Currency conversion
        </h2>
        <div className="flex items-center gap-1">
          <button type="button" disabled={!available.length} onClick={copyAll}
            className="cursor-pointer rounded-md px-2 py-1.5 text-xs text-text-secondary hover:bg-bg-hover disabled:opacity-40">
            {copied ? "Copied" : "Copy all"}
          </button>
          <AddCurrency exclude={[currency, ...targets]} add={code => save([...favorites, code])} />
        </div>
      </div>
      {override && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-bg-input px-3 py-2 text-xs">
          <label className="flex min-w-0 flex-1 items-center gap-2">
            <span className="text-text-secondary">From</span>
            <span className="font-mono text-accent">{currency}</span>
            <input aria-invalid={!!invalid} aria-label={"Source amount in " + currency} value={amount} inputMode="decimal"
              className="min-w-0 flex-1 border-b border-border bg-transparent py-1 font-mono text-sm outline-none focus:border-accent"
              onChange={e => setOverride({ currency, amount: e.target.value })} />
          </label>
          <button type="button" className="max-w-full cursor-pointer text-accent hover:underline [overflow-wrap:anywhere]" onClick={() => setOverride(null)}>
            Restore {displayAmount(original.amount)} {original.currency}
          </button>
        </div>
      )}
      {invalid && <p role="alert" className="pb-2 text-xs text-danger">Enter a number such as 1,234.56.</p>}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const from = favorites.findIndex(code => code === active.id);
        const to = favorites.findIndex(code => code === over.id);
        if (from >= 0 && to >= 0) save(arrayMove(favorites, from, to));
      }}>
        <SortableContext items={targets} strategy={verticalListSortingStrategy}>
          {quotes.map(quote => (
            <ConversionRow key={quote.code} quote={quote} source={currency} loading={status === "loading"}
              switchTo={switchTo} remove={favorites.includes(quote.code) ? () => save(favorites.filter(code => code !== quote.code)) : undefined} />
          ))}
        </SortableContext>
      </DndContext>
      {!targets.length && <p className="pb-4 text-xs text-text-muted">Add a currency to compare with {currency}.</p>}
      <RateStatus />
    </section>
  );
}
