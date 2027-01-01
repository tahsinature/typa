import { Command } from "cmdk";
import { numberCurrencies, numberLocales } from "@typa/engine";

export const currencyOptions = [{ code: "off", name: "Off", keywords: "none" } as const, ...numberCurrencies];
export type Picker = "languages" | "currency" | "target";

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

interface Props {
  picker: Picker;
  selected: string[];
  back?: () => void;
  choose: (code: string) => void;
}

export function NumberPicker({ picker, selected, back, choose }: Props) {
  const languages = picker === "languages";
  const items = picker === "target"
    ? numberCurrencies.filter(item => !selected.includes(item.code))
    : languages ? numberLocales : currencyOptions;
  const placeholder = languages ? "Search languages or regions" : "Search code, currency or country";

  return (
    <Command label={placeholder} loop filter={(code, query, keywords) => {
      const search = normalize(query.trim());
      if (code.toLowerCase() === search) return 3;
      const name = normalize(keywords?.[0] ?? "");
      if (name.startsWith(search)) return 2;
      return normalize([code, ...(keywords ?? [])].join(" ")).includes(search) ? 1 : 0;
    }}>
      {back && <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={back} className="cursor-pointer rounded px-1 py-1 text-accent hover:bg-bg-hover">‹ Customize</button>
        <span className="text-text-muted">{languages ? selected.length + " selected" : "Currency"}</span>
      </div>}
      <Command.Input autoFocus placeholder={placeholder} className="mb-2 w-full rounded-md border border-border bg-bg-input px-2.5 py-2 text-text outline-none focus:border-accent" />
      <Command.List className="max-h-64 overflow-y-auto">
        <Command.Empty className="py-5 text-center text-text-muted">No matches</Command.Empty>
        {items.map(({ code, name, keywords }) => {
          const checked = selected.includes(code);
          return (
            <Command.Item key={code} value={code} keywords={[name, keywords]} onSelect={choose}
              aria-label={name + (checked ? ", selected" : "")}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 data-[selected=true]:bg-bg-hover">
              <span aria-hidden className="w-3 shrink-0 text-accent">{checked && "✓"}</span>
              {!languages && code !== "off" && <span className="font-mono text-text-muted">{code}</span>}
              <span className={checked ? "text-accent" : "text-text"}>{name}</span>
            </Command.Item>
          );
        })}
      </Command.List>
    </Command>
  );
}
