import { numberCurrencies } from "@typa/engine";

const currencyNames = new Intl.DisplayNames("en", { type: "currency", fallback: "none" });

export function currencyName(code: string) {
  return currencyNames.of(code) ?? numberCurrencies.find(item => item.code === code)?.name ?? code;
}

export function currencyLabel(code: string) {
  return code === "off" ? "Off" : code + " · " + currencyName(code);
}
