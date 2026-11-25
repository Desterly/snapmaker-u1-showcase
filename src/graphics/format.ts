export const safeColor = (color: string | null): string => color && /^#[0-9a-f]{6}$/i.test(color) ? color : '#79828e';
export const temperature = (n: number | null): string => n === null ? '—' : `${Math.round(n)}°`;
export const temperatures = (bed: { current: number | null; target: number | null }): string => `${temperature(bed.current)} / ${temperature(bed.target)}`;
export function toolForeground(color: string): string {
  const c = safeColor(color);
  const [r, g, b] = [1, 3, 5].map(offset => parseInt(c.slice(offset, offset + 2), 16) / 255);
  return .2126 * r + .7152 * g + .0722 * b > .52 ? '#18212b' : '#ffffff';
}
export const reading = (n: number | null, digits = 0): string => n === null ? '—' : n.toLocaleString(undefined, { maximumFractionDigits: digits });
