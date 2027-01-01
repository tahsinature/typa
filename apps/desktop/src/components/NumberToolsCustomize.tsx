import { useState } from "react";
import { NumberPicker, currencyOptions, type Picker } from "./NumberPicker";
import { defaultNumberSettings, numberCurrencies, numberLocales } from "@typa/engine";
import { useSettingsStore } from "@/stores/settingsStore";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

const options = [
  ["compact", "Compact notation"],
  ["scientific", "Scientific notation"],
  ["bases", "Number bases"],
  ["properties", "Properties"],
] as const;

export function NumberToolsCustomize() {
  const settings = useSettingsStore(s => s.numberTools);
  const save = useSettingsStore(s => s.setNumberTools);
  const [picker, setPicker] = useState<Picker | null>(null);
  const locales = settings.locales.map(id => numberLocales.find(item => item.code === id)?.name).join(", ");
  const currency = numberCurrencies.find(item => item.code === settings.currency);
  const languages = picker === "languages";
  const selected = languages ? settings.locales : [settings.currency];
  function choose(code: string) {
    if (languages) {
      const locales = selected.includes(code) ? selected.filter(id => id !== code) : [...selected, code];
      save({ ...settings, locales });
    } else {
      const currency = currencyOptions.find(item => item.code === code);
      if (currency) save({ ...settings, currency: currency.code });
      setPicker(null);
    }
  }

  const row = "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-bg-hover";

  return (
    <Popover onOpenChange={() => setPicker(null)}>
      <PopoverTrigger className="flex h-6 items-center gap-1.5 rounded-md px-2 text-[11px] font-medium text-text-secondary hover:bg-bg-hover data-[state=open]:bg-bg-hover cursor-pointer">
        Customize
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="m2 4 4 4 4-4" />
        </svg>
      </PopoverTrigger>
      <PopoverContent aria-label="Customize Number Tools" collisionPadding={10}
        onEscapeKeyDown={event => {
          if (picker) {
            event.preventDefault();
            setPicker(null);
          }
        }}
        className="w-72 max-h-[var(--radix-popover-content-available-height)] overflow-y-auto text-xs">
        {picker ? <NumberPicker picker={picker} selected={selected} choose={choose} back={() => setPicker(null)} /> : (
          <>
            <button type="button" className={row} onClick={() => setPicker("languages")}>
              <span className="min-w-0 flex-1">
                <span className="font-medium text-text">Languages &amp; regions</span>
                <span className="mt-1 block truncate" title={locales}>{locales || "Off"}</span>
              </span>
              <span aria-hidden>›</span>
            </button>
            <button type="button" className={row} onClick={() => setPicker("currency")}>
              <span className="min-w-0 flex-1">
                <span className="font-medium text-text">Currency</span>
                <span className="mt-1 block truncate">{currency ? currency.code + " · " + currency.name : "Off"}</span>
              </span>
              <span aria-hidden>›</span>
            </button>
            <div className="my-2 border-y border-border py-2">
              {options.map(([key, label]) => (
                <label key={key} className={row}>
                  <input type="checkbox" className="size-3.5 accent-accent" checked={settings[key]}
                    onChange={e => save({ ...settings, [key]: e.target.checked })} />
                  {label}
                </label>
              ))}
            </div>
            <button type="button" className="cursor-pointer px-2 py-1 text-accent hover:underline" onClick={() => save(defaultNumberSettings)}>
              Restore defaults
            </button>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
