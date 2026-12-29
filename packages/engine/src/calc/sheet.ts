import { CURRENCY, sameDims } from './dimensions';
import { add, convert, divide, fromDisplay, num, type Quantity, type UnitTerm, type Value } from './values';

export const sheetNames = {
  $total: 'Total',
  $avg: 'Average',
  $count: 'Number of values',
  $min: 'Minimum',
  $max: 'Maximum',
  $prev: 'Previous result',
};

export type SheetName = keyof typeof sheetNames;

export function isSheetName(name: string): name is SheetName {
  return Object.prototype.hasOwnProperty.call(sheetNames, name);
}

// As in addition, a bare number adopts the unit of the other operand.
function withUnits(value: Quantity, total: Quantity): Quantity {
  return !value.units.length && total.units.length ? fromDisplay(value.value, total.units) : value;
}

export class SheetStats {
  private sum: Quantity | null = null;
  private min: Quantity | null = null;
  private max: Quantity | null = null;
  private previous: Value | null = null;
  private currencies = new Set<string>();
  count = 0;

  constructor(private usd?: UnitTerm) {}

  include({ value, derived, excluded }: { value: Value | null; derived?: boolean; excluded?: boolean }) {
    if (!value || excluded) return;
    this.previous = value;
    if (derived || value.kind !== 'quantity') return;
    const current = this.sum;
    let total: Value;
    try {
      total = current ? add(current, value) : value;
    } catch {
      // Skip incompatible rows, e.g. kilograms in a list of distances.
      return;
    }
    if (total.kind !== 'quantity') return;
    this.sum = total;
    this.count++;
    if (sameDims(value.dims, CURRENCY)) {
      for (const term of value.units) this.currencies.add(term.unit.symbol);
    }
    const candidate = withUnits(value, current ?? total);
    const min = this.min && withUnits(this.min, total);
    const max = this.max && withUnits(this.max, total);
    this.min = !min || candidate.value < min.value ? candidate : min;
    this.max = !max || candidate.value > max.value ? candidate : max;
  }

  get total() {
    return this.sum && this.usd && this.currencies.size > 1 ? convert(this.sum, [this.usd]) : this.sum;
  }

  get(name: SheetName): Value | null {
    switch (name) {
      case '$total': return this.total ?? num(0);
      case '$avg': {
        const total = this.total;
        return total ? divide(total, num(this.count)) : null;
      }
      case '$count': return num(this.count);
      case '$min': return this.min;
      case '$max': return this.max;
      case '$prev': return this.previous;
    }
  }
}
