export function formatMetricValue(value: number | undefined | null): string {
  if (value === undefined || value === null) {
    return "—";
  }

  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }
  if (abs >= 1_000) {
    return `${(value / 1_000).toFixed(2)}k`;
  }

  return value.toFixed(2);
}

