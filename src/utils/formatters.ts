export function formatINR(value: number, decimals = 0): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return value < 0 ? `−₹${formatted}` : `₹${formatted}`;
}

export function formatINRSigned(value: number, decimals = 2): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (value > 0) return `+₹${formatted}`;
  if (value < 0) return `−₹${formatted}`;
  return `₹${formatted}`;
}

export function formatLakhs(value: number, decimals = 2): string {
  const lakhs = value / 100000;
  const abs = Math.abs(lakhs).toFixed(decimals);
  if (lakhs < 0) return `−₹${abs}L`;
  return `₹${abs}L`;
}

export function formatLakhsSigned(value: number, decimals = 2): string {
  const lakhs = value / 100000;
  const abs = Math.abs(lakhs).toFixed(decimals);
  if (lakhs > 0) return `+₹${abs}L`;
  if (lakhs < 0) return `−₹${abs}L`;
  return `₹${abs}L`;
}

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPct(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatPctSigned(value: number, decimals = 2): string {
  if (value > 0) return `+${value.toFixed(decimals)}%`;
  if (value < 0) return `−${Math.abs(value).toFixed(decimals)}%`;
  return `${value.toFixed(decimals)}%`;
}

export function marginTone(value: number): 'gain' | 'loss' | 'neutral' {
  if (value > 0.01) return 'gain';
  if (value < -0.01) return 'loss';
  return 'neutral';
}

export function exportRowsToCsv<T extends Record<string, string | number | boolean>>(
  rows: T[],
  fileName: string
): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) => {
          const val = row[key];
          const str = String(val ?? '');
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
