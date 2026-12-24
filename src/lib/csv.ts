// Quote fields and prevent untrusted exports from being evaluated as formulas.
export function csvCell(value: unknown): string {
  const text = value == null ? "" : String(value);
  const safe = /^[\s\uFEFF]*[=+\-@]/u.test(text) || /^[\t\r\n]/u.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}