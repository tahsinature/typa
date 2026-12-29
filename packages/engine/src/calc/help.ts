import { functionSignature } from './completions';

export interface HelpTopic {
  title: string;
  description: string;
  examples?: string[];
}

export interface HelpSection {
  title: string;
  topics: HelpTopic[];
}

const guide: HelpTopic[] = [
  {
    title: 'Getting started',
    description: 'Write one calculation per line. Use parentheses to control the order of operations, ^ for powers and mod for a remainder.',
    examples: ['(180 + 280) / 2', '2^8', '17 mod 5'],
  },
  {
    title: 'Sheet variables',
    description: 'Type $ to preview earlier results across blank lines and headings. Use $total / 2 to split the total, $avg for the average, $count for the number of values and $max - $min for the spread. These calculations stay out of the sheet total. $prev uses the last successful result, including calculations with $ variables.',
    examples: ['180 + 280\n$prev / 2'],
  },
  {
    title: 'Exclude a calculation from totals',
    description: 'Start a line with ~ to see its result without changing the footer, block totals or $ variables. You can still copy the muted result or use its line number in another calculation.',
    examples: ['Rent 1000\nFood 500\n~ 1000 / 2\ntotal', '~ 500 * 10%\n@1 + 20'],
  },
  {
    title: 'Line references',
    description: 'Use @1 or line1 for the result on line 1. Type @ to see earlier results. A colon includes both ends of a range. Inserting rows can change what a number refers to.',
    examples: ['Skirt: 3325\n@1 / 2', '180\n460\n300\nsum(@1:@3)', '12\n20\n16\navg(line1, line3)'],
  },
  {
    title: 'Variables',
    description: 'Assign a name with = and reuse it below. Use += to increase its value. A label like Rent: 500 describes a row without creating a variable.',
    examples: ['price = 500\nprice += 50\nprice * 2'],
  },
  {
    title: 'Percentages',
    description: 'Use of to find a portion, off for a discount and on for a markup. Find a percentage by comparing a part to its total.',
    examples: ['15% of 200', '20% off 500', '5% on 80', '50 as a % of 100'],
  },
  {
    title: 'Units and currencies',
    description: 'Use to or in between compatible units. Currency results depend on the rates loaded by Typa. Approximate rates are used when live data is unavailable.',
    examples: ['5 km to miles', '2 hours in minutes', '100 USD to BDT'],
  },
  {
    title: 'Dates and time',
    description: 'Use today for local midnight or now for the current time. Add a duration or convert a date to a Unix timestamp in seconds.',
    examples: ['today + 7 days', 'now to unix'],
  },
  {
    title: 'Constants and angles',
    description: 'Use pi (π), tau (τ), e and phi directly. Trigonometric functions take radians unless you specify an angle unit.',
    examples: ['pi * 3^2', 'sin(90 deg)'],
  },
  {
    title: 'Number formats',
    description: 'Convert to hex, binary, octal or scientific notation. The prefixes 0x, 0b and 0o specify the input base.',
    examples: ['255 to hex', '0b1010 to decimal', '1500000 to sci'],
  },
];

const tips: HelpTopic[] = [
  {
    title: 'Subtotal a block',
    description: 'Write sum or avg alone to summarize the rows above. Start another block with a blank line or a # heading. Earlier subtotal rows also count, so separate them from the next block.',
    examples: ['# Shopping\nLace: 180\nTops: 300\nsum'],
  },
  {
    title: 'Reuse the previous result',
    description: 'Use prev for the last successful calculation, even across a blank line.',
    examples: ['180 + 280\nprev / 2'],
  },
  {
    title: 'Add notes and labels',
    description: 'Start a heading with #. Use // for a comment or enclose a note in double quotes. Labels appear in Table and Image. You can mix Bengali and Western digits.',
    examples: ['Lunch: 12 * 3 // three people', '250 "delivery fee"', 'ডাল: ২০০ + ৩০০'],
  },
  {
    title: 'Use shorthand',
    description: 'Try half, dozen, k, million, lakh or crore. Use ! for a factorial.',
    examples: ['half of 120', '2 lakh + 5k', '5!'],
  },
  {
    title: 'Select rows for a quick total',
    description: 'Select lines in Sheet to see their total, average and count in the footer. Switch to Table or Image to show only those rows. Clear the selection to include the whole sheet again.',
  },
  {
    title: 'Copy a result',
    description: 'Click an inline result to copy it. You can also click the total in the footer. In Help, Copy copies the example and Try it appends it as one undoable edit.',
  },
];

const functions: Record<string, [description: string, example: string]> = {
  abs: ['Return the absolute value, keeping the unit.', 'abs(-12)'],
  acos: ['Find the inverse cosine in radians for a value from −1 to 1.', 'acos(0)'],
  asin: ['Find the inverse sine in radians for a value from −1 to 1.', 'asin(0.5)'],
  atan: ['Find the inverse tangent in radians.', 'atan(1)'],
  avg: ['Find the arithmetic mean of compatible values or a range.', 'avg(8, 12, 16)'],
  cbrt: ['Take the cube root.', 'cbrt(27)'],
  ceil: ['Round toward positive infinity. Omit digits for a whole number.', 'ceil(2.31, 1)'],
  cos: ['Find the cosine of an angle. Plain numbers use radians.', 'cos(pi)'],
  cosh: ['Find the hyperbolic cosine.', 'cosh(1)'],
  exp: ['Raise e to the given power.', 'exp(2)'],
  floor: ['Round toward negative infinity. Omit digits for a whole number.', 'floor(-2.3)'],
  fromunix: ['Convert Unix seconds to a local date and time.', 'fromunix(1700000000)'],
  ln: ['Find the natural logarithm, base e.', 'ln(e)'],
  log: ['Find a logarithm with an optional base. The default is 10.', 'log(81, 3)'],
  log10: ['Find the base 10 logarithm.', 'log10(1000)'],
  log2: ['Find the base 2 logarithm.', 'log2(256)'],
  max: ['Return the largest compatible value.', 'max(2 km, 800 m)'],
  min: ['Return the smallest compatible value.', 'min(12, 5, 8)'],
  round: ['Round to the nearest value at the given decimal precision. Omit digits for a whole number.', 'round(3.14159, 2)'],
  sin: ['Find the sine of an angle. Plain numbers use radians.', 'sin(pi / 2)'],
  sinh: ['Find the hyperbolic sine.', 'sinh(1)'],
  sqrt: ['Take the square root of a nonnegative value.', 'sqrt(144)'],
  sum: ['Add compatible values or an inclusive range of lines.', 'sum(180, 460, 300)'],
  tan: ['Find the tangent of an angle. Plain numbers use radians.', 'tan(45 deg)'],
  tanh: ['Find the hyperbolic tangent.', 'tanh(1)'],
  trunc: ['Drop digits toward zero. Omit digits to remove the fractional part.', 'trunc(-3.89, 1)'],
};

export const calculatorHelp: HelpSection[] = [
  { title: 'Guide', topics: guide },
  {
    title: 'Functions',
    topics: Object.entries(functions).map(([name, [description, example]]) => ({
      title: functionSignature(name), description, examples: [example],
    })),
  },
  { title: 'Tips', topics: tips },
];

/** Examples use local line numbers. Shift them past the sheet and a separating blank line. */
export function appendCalculatorExample(input: string, example: string): string {
  if (!input) return example;
  const separator = input.endsWith('\n\n') ? '' : input.endsWith('\n') ? '\n' : '\n\n';
  const offset = input.split('\n').length - 1 + separator.length;
  return separator + example.replace(/(@|\bline)(\d+)\b/g, (_, prefix, n) => prefix + (Number(n) + offset));
}
