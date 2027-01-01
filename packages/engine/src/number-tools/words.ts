const small = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const scales = [
  '', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion',
  'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion',
  'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion', 'sexdecillion',
  'septendecillion', 'octodecillion', 'novemdecillion', 'vigintillion',
];
export const maxWholeDigits = scales.length * 3;

const bengali = [
  'শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয়',
  'দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ',
  'বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ',
  'ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ',
  'চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ',
  'পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট',
  'ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর',
  'সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি',
  'আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই',
  'নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই',
].join(' ').split(' ');

function underThousand(n: number, bangla = false): string {
  if (n >= 100) {
    const hundreds = Math.floor(n / 100);
    const first = bangla ? bengali[hundreds] + 'শ' : small[hundreds] + ' hundred';
    return n % 100 ? first + ' ' + underThousand(n % 100, bangla) : first;
  }
  if (bangla) return bengali[n];
  if (n < 20) return small[n];
  return tens[Math.floor(n / 10)] + (n % 10 ? '-' + small[n % 10] : '');
}

function international(digits: string): string {
  const words: string[] = [];
  for (let end = digits.length, i = 0; end > 0; end -= 3, i++) {
    const chunk = Number(digits.slice(Math.max(0, end - 3), end));
    if (chunk) words.unshift((underThousand(chunk) + ' ' + scales[i]).trim());
  }
  return words.join(' ') || small[0];
}

// Group the quotient of a crore recursively, e.g. one lakh crore.
function southAsian(n: bigint, bangla: boolean): string {
  const groups = [
    [10000000n, 'crore', 'কোটি'],
    [100000n, 'lakh', 'লক্ষ'],
    [1000n, 'thousand', 'হাজার'],
  ] as const;
  for (const [size, en, bn] of groups) {
    if (n < size) continue;
    const first = southAsian(n / size, bangla) + ' ' + (bangla ? bn : en);
    return n % size ? first + ' ' + southAsian(n % size, bangla) : first;
  }
  return underThousand(Number(n), bangla);
}

export interface DecimalParts {
  whole: string;
  fraction: string;
  negative: boolean;
}

function capitalize(text: string) {
  return text[0].toUpperCase() + text.slice(1);
}

export function spellNumber({ whole, fraction, negative }: DecimalParts, style: 'international' | 'southAsian' | 'bengali') {
  const bn = style === 'bengali';
  const integer = style === 'international' ? international(whole) : southAsian(BigInt(whole), bn);
  const sign = negative ? (bn ? 'ঋণাত্মক ' : 'minus ') : '';
  const decimal = fraction ? (bn ? ' দশমিক ' : ' point ') + [...fraction].map(d => (bn ? bengali : small)[Number(d)]).join(' ') : '';
  return capitalize(sign + integer + decimal);
}
