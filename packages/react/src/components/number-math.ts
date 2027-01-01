/** A bounded arithmetic grammar for numeric fields. No identifiers, calls or code execution. */
export function calculateNumber(text: string, current = 0, decimal = ".", group = ","): number | null {
  let source = text.trim();
  if (!source || source.length > 80) return null;
  if (group && group !== decimal) source = source.split(group).join("");
  if (decimal !== ".") source = source.split(decimal).join(".");
  // A leading binary operator is relative to the committed value (Figma-style entry).
  if (/^[+*/]/.test(source)) source = `${current}${source}`;
  if (!/^[\d\s.+*/()\-]+$/.test(source)) return null;
  let index = 0;
  let operations = 0;
  const skip = () => { while (source[index] === " ") index++; };
  const factor = (depth: number): number => {
    if (depth > 8 || ++operations > 64) return NaN;
    skip();
    const sign = source[index] === "-" ? -1 : 1;
    if (source[index] === "-" || source[index] === "+") index++;
    skip();
    if (source[index] === "(") {
      index++;
      const value = sum(depth + 1);
      skip();
      if (source[index++] !== ")") return NaN;
      return sign * value;
    }
    const match = /^(?:\d+(?:\.\d*)?|\.\d+)/.exec(source.slice(index));
    if (!match) return NaN;
    index += match[0].length;
    return sign * Number(match[0]);
  };
  const product = (depth: number): number => {
    let value = factor(depth);
    for (;;) {
      skip();
      const operator = source[index];
      if (operator !== "*" && operator !== "/") return value;
      index++;
      const operand = factor(depth);
      value = operator === "*" ? value * operand : value / operand;
    }
  };
  const sum = (depth: number): number => {
    let value = product(depth);
    for (;;) {
      skip();
      const operator = source[index];
      if (operator !== "+" && operator !== "-") return value;
      index++;
      const operand = product(depth);
      value = operator === "+" ? value + operand : value - operand;
    }
  };
  const result = sum(0);
  skip();
  return index === source.length && Number.isFinite(result) ? result : null;
}

export function clampNumber(value: number, min?: number, max?: number): number {
  return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));
}

/**
 * How far `value` is from `min` to `max`, 0 to 1. The one ratio every bar, ring and rail draws (SF-52): held to the range,
 * and 0 where there is no range (`max` 0, or not above `min`) or no number, never NaN, which a bar drew as full.
 */
export function ratioOf(value: number, max: number, min = 0): number {
  const range = max - min;
  return range > 0 && Number.isFinite(value) ? Math.min(1, Math.max(0, (value - min) / range)) : 0;
}

export function steppedNumber(value: number, delta: number, step: number, min?: number, max?: number): number {
  const precision = Math.min(10, Math.max(...[value, step, min ?? 0].map(number => (String(number).split(".")[1] ?? "").length)));
  return clampNumber(Number((value + delta * step).toFixed(precision)), min, max);
}

/**
 * The value on the step grid nearest to `value`, as a native range input holds it: steps count from `min`, the last one is
 * the highest that fits under `max`, and no floating-point tail is left (0.3, never 0.30000000000000004) (fields/F-02).
 */
export function snapToStep(value: number, min: number, max: number, step: number): number {
  const held = clampNumber(value, min, max);
  if (!(step > 0) || max <= min) return held;
  const last = Math.floor((max - min) / step + 1e-9);
  return steppedNumber(min, Math.min(last, Math.round((held - min) / step)), step, min, max);
}
