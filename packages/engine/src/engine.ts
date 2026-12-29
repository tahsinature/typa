import { Calculator, type LineOutcome } from './calc/document';
import { formatValue } from './calc/format';
import { calculatorVocabulary, completionItems, type CalculatorVocabulary, type CompletionItem } from './calc/completions';
import { SheetStats, sheetNames, type SheetName } from './calc/sheet';
import type { LineResult } from './types';

export interface SelectionSummary {
  sum: string | null;
  average: string | null;
  count: number;
}

export class TypaEngine {
  private calculator: Calculator;
  private lastOutcomes: LineOutcome[] = [];

  constructor(options: { now?: () => number } = {}) {
    this.calculator = new Calculator(options);
  }

  evaluateDocument(text: string): LineResult[] {
    this.lastOutcomes = this.calculator.evaluate(text);
    return this.lastOutcomes.map(({ line, input, result, error, item, calculation, excluded }) => ({
      line, input, result, error, item, calculation, excluded,
    }));
  }

  /**
   * Load exchange rates for currency conversion.
   * @param rates — { EUR: 0.92, GBP: 0.79, … } where 1 USD = rates[X]
   */
  setCurrencyRates(rates: Record<string, number>): void {
    this.calculator.currencies.setRates(rates);
  }

  private statsBefore(beforeLine: number): SheetStats {
    const stats = new SheetStats(this.calculator.findUnit('USD'));
    for (const row of this.lastOutcomes) {
      if (row.line >= beforeLine) break;
      stats.include(row);
    }
    return stats;
  }

  /** Explicit selections include derived rows. The sheet skips them to avoid double counting. */
  summarize(lines?: number[]): SelectionSummary {
    const stats = lines ? new SheetStats(this.calculator.findUnit('USD')) : this.calculator.sheetStats;
    if (lines) {
      for (const line of lines) {
        const row = this.lastOutcomes[line - 1];
        if (row) stats.include({ value: row.value, excluded: row.excluded });
      }
    }
    const sum = stats.total;
    if (!sum) return { sum: null, average: null, count: 0 };
    return { sum: formatValue(sum), average: formatValue(stats.get('$avg')!, 2), count: stats.count };
  }

  getSheetCompletions(beforeLine: number): CompletionItem[] {
    const stats = this.statsBefore(beforeLine);
    return (Object.keys(sheetNames) as SheetName[]).map((label) => {
      const value = stats.get(label);
      const preview = value ? formatValue(value, label === '$avg' ? 2 : undefined) : '…';
      return { label, kind: 'variable', detail: preview + '  ·  ' + sheetNames[label] };
    });
  }

  /** Units, currencies, functions, keywords and the variables of the last evaluated document. */
  getCompletions(): CompletionItem[] {
    return completionItems(this.calculator.currencies.codes(), this.calculator.variableNames());
  }

  getLineCompletions(beforeLine: number): CompletionItem[] {
    const items: CompletionItem[] = [];
    for (const { line, item, result } of this.lastOutcomes) {
      if (line >= beforeLine) break;
      if (result === null) continue;
      items.push({ label: `@${line}`, kind: 'variable', detail: item ? `${item}  ${result}` : result });
    }
    return items;
  }

  /** Word lists for syntax highlighting. */
  getVocabulary(): CalculatorVocabulary {
    return calculatorVocabulary(this.calculator.currencies.codes());
  }
}
