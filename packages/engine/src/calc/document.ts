import { SheetStats, isSheetName } from './sheet';
import { CurrencyTable } from './currencies';
import { evaluate, type EvalScope } from './evaluator';
import { CONSTANTS, FUNCTIONS } from './functions';
import { formatValue } from './format';
import { lineNumber } from './lexer';
import { isKeyword, parse, type ParseContext } from './parser';
import { resolveUnit, findUnit } from './units';
import {
  CalcError, type UnitTerm, type Value, num, date, setTimeUnitLookup, fromDisplay,
} from './values';

setTimeUnitLookup((symbol) => findUnit(symbol)!);

export interface LineOutcome {
  line: number;
  input: string;
  value: Value | null;
  result: string | null;
  error: string | null;
  item?: string;
  calculation?: string;
  derived?: boolean;
  excluded?: boolean;
}

const DAY_MS = 86400000;

/** A line that splits "sum"/"avg" blocks: blank lines and headings. */
function isBlockBreak(trimmed: string): boolean {
  return !trimmed || trimmed.startsWith('#');
}

const LABEL_WORD = /\p{L}[\p{L}\p{M}\p{N}\p{Join_Control}_'’]*/u;
const LEADING_WORD = new RegExp(`^(${LABEL_WORD.source})\\s+(.+)$`, 'u');

// A single name followed by = is a variable. Multiple words form a label.
export const calculatorLabels = {
  colon: /^\s*\p{L}[\p{L}\p{M}\p{N}\p{Join_Control}_'’\s]*:/u,
  equals: new RegExp(`^\\s*${LABEL_WORD.source}(?:\\s+${LABEL_WORD.source})+\\s*=`, 'u'),
};

/** Separates explicit labels from expressions and removes notes and comments. */
function lineParts(raw: string): { item: string; expression: string } | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) return null;
  const label = trimmed.match(calculatorLabels.colon) ?? trimmed.match(calculatorLabels.equals);
  const item = label ? label[0].slice(0, -1).trim() : '';
  let expr = label ? trimmed.slice(label[0].length) : trimmed;
  expr = expr.replace(/"[^"]*"/g, ' ').replace(/\s\/\/.*$/, '').trim();
  return expr ? { item, expression: expr } : null;
}

function lineRange(scope: EvalScope, previous: LineOutcome[], start: number, end: number): Value[] {
  if (start < 1 || end < start) throw new CalcError('Use ascending line numbers starting at 1');
  if (end > previous.length) throw new CalcError('Ranges can only reference earlier lines');

  const values: Value[] = [];
  for (let line = start; line <= end; line++) {
    const outcome = previous[line - 1];
    if (outcome.derived) scope.derived = true;
    if (outcome.error) throw new CalcError(`Line ${line} has an error`);
    if (outcome.value) values.push(outcome.value);
  }
  if (!values.length) throw new CalcError('No results in this range');
  return values;
}

export class Calculator {
  readonly currencies = new CurrencyTable();
  private variables = new Map<string, { value: Value; derived: boolean }>();
  private sheet = new SheetStats();
  private now: () => number;

  constructor(options: { now?: () => number } = {}) {
    this.now = options.now ?? Date.now;
  }

  evaluate(text: string): LineOutcome[] {
    this.variables.clear();
    this.sheet = new SheetStats(this.findUnit('USD'));
    const outcomes: LineOutcome[] = [];
    let blockStart = 0;

    text.split('\n').forEach((raw, index) => {
      if (isBlockBreak(raw.trim())) blockStart = index + 1;
      const trimmed = raw.trimStart();
      const excluded = trimmed.startsWith('~');
      const parts = lineParts(excluded ? trimmed.slice(1) : raw);
      const base = { line: index + 1, input: raw };
      if (parts === null) {
        outcomes.push({ ...base, value: null, result: null, error: null });
        return;
      }
      const expr = parts.expression;
      const block = outcomes.slice(blockStart);
      try {
        const { value, calculation, derived } = this.evaluateExpression(expr, outcomes, block);
        const leadingLabel = expr.slice(0, expr.length - calculation.length).trim();
        const item = [parts.item, leadingLabel].filter(Boolean).join(' ');
        const row = { ...base, item, calculation, derived, excluded, value, result: formatValue(value), error: null };
        this.sheet.include(row);
        outcomes.push(row);
      } catch (e) {
        const error = e instanceof Error ? e.message : String(e);
        outcomes.push({ ...base, item: parts.item, calculation: expr, value: null, result: null, error });
      }
    });
    return outcomes;
  }

  get sheetStats(): SheetStats {
    return this.sheet;
  }

  /** Variables defined by the last evaluate() call, for autocomplete. */
  variableNames(): string[] {
    return [...this.variables.keys()];
  }

  private evaluateExpression(expr: string, previous: LineOutcome[], block: LineOutcome[]): { value: Value; calculation: string; derived: boolean } {
    const scope = this.scopeFor(previous, block);
    const context = this.parseContext();
    try {
      const value = evaluate(parse(expr, context), scope);
      return { value, calculation: expr, derived: scope.derived };
    } catch (error) {
      // "Rent 1200": ignore leading words that mean nothing to the calculator.
      const rest = this.withoutLeadingWord(expr);
      if (!rest) throw error;
      try {
        return this.evaluateExpression(rest, previous, block);
      } catch {
        throw error;
      }
    }
  }

  private withoutLeadingWord(expr: string): string | null {
    const match = expr.match(LEADING_WORD);
    if (!match || this.isKnownWord(match[1])) return null;
    return match[2];
  }

  private isKnownWord(word: string): boolean {
    const lower = word.toLowerCase();
    return isKeyword(word) || this.variables.has(word) || lower in CONSTANTS || lower in FUNCTIONS
      || this.findUnit(word) !== undefined || DOCUMENT_NAMES.has(lower) || lineNumber(lower) !== undefined
      || ['double', 'triple', 'half', 'quarter', 'third', 'sq', 'square', 'cubic'].includes(lower);
  }

  findUnit(text: string): UnitTerm | undefined {
    const unit = resolveUnit(text);
    if (unit) return unit;
    const currency = this.currencies.find(text);
    return currency ? { unit: currency, power: 1 } : undefined;
  }

  private parseContext(): ParseContext {
    return {
      isVariable: (name) => this.variables.has(name),
      isFunction: (name) => name in FUNCTIONS,
      findUnit: (text) => this.findUnit(text),
    };
  }

  private scopeFor(previous: LineOutcome[], block: LineOutcome[]): EvalScope {
    const scope: EvalScope = {
      derived: false,
      getVariable: (name) => {
        const variable = this.variables.get(name);
        if (variable?.derived) scope.derived = true;
        return variable?.value;
      },
      setVariable: (name, value) => {
        this.variables.set(name, { value, derived: scope.derived });
      },
      resolveRange: (start, end) => lineRange(scope, previous, start, end),
      resolveName: (name) => this.documentName(scope, name.toLowerCase(), previous, block),
      resolveUnit: (name) => {
        const term = this.findUnit(name);
        return term ? fromDisplay(1, [term]) : undefined;
      },
    };
    return scope;
  }

  private documentName(scope: EvalScope, name: string, previous: LineOutcome[], block: LineOutcome[]): Value | undefined {
    if (isSheetName(name)) {
      scope.derived = true;
      const value = this.sheet.get(name);
      if (!value) throw new CalcError('No earlier results for ' + name);
      return value;
    }
    const lineRef = lineNumber(name);
    if (lineRef !== undefined) {
      const outcome = previous[lineRef - 1];
      if (!outcome?.value) throw new CalcError(`Line ${lineRef} has no result`);
      if (outcome.derived) scope.derived = true;
      return outcome.value;
    }
    switch (name) {
      case 'prev': {
        const last = [...previous].reverse().find((o) => o.value && !o.excluded);
        if (!last) throw new CalcError('There is no previous result');
        if (last.derived) scope.derived = true;
        return last.value!;
      }
      case 'sum':
      case 'total':
      case 'avg':
      case 'average': {
        scope.derived = true;
        const stats = new SheetStats();
        for (const { value, excluded } of block) stats.include({ value, excluded });
        return stats.get(name === 'avg' || name === 'average' ? '$avg' : '$total') ?? num(0);
      }
      case 'now': return date(this.now(), false);
      case 'today': return date(this.midnight(), true);
      case 'tomorrow': return date(this.midnight() + DAY_MS, true);
      case 'yesterday': return date(this.midnight() - DAY_MS, true);
    }
    return undefined;
  }

  private midnight(): number {
    const d = new Date(this.now());
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
}

const DOCUMENT_NAMES = new Set(['prev', 'sum', 'total', 'avg', 'average', 'now', 'today', 'tomorrow', 'yesterday']);
