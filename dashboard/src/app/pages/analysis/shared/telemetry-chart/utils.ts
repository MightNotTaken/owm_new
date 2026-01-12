import { RangeBucket } from "../../../../core/services/telemetry-data.service";

export function pickNumericValue(entry: RangeBucket, keys: string[]): number {
  for (const key of keys) {
    const candidate = entry[key];
    if (typeof candidate === "number") {
      return candidate;
    }
    if (typeof candidate === "string") {
      const parsed = Number(candidate);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }
  }
  return 0;
}

export function computeAverageValue(entry: RangeBucket, keys: string[]): number {
  const numericValues = keys
    .map((key) => {
      const candidate = entry[key];
      if (typeof candidate === "number") {
        return candidate;
      }
      if (typeof candidate === "string") {
        const parsed = Number(candidate);
        if (!Number.isNaN(parsed)) {
          return parsed;
        }
      }
      return null;
    })
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value));

  if (!numericValues.length) {
    return 0;
  }

  const total = numericValues.reduce((sum, value) => sum + value, 0);
  return Number((total / numericValues.length).toFixed(2));
}

