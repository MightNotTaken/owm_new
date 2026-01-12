import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { forkJoin, map, Observable, of } from "rxjs";
import { TelemetryChartComponent } from "../shared/telemetry-chart/telemetry-chart.component";
import { RangeBucket, RangeResponse, TelemetryDataService, TelemetryMetric, TelemetryQuery } from "../../../core/services/telemetry-data.service";

type ComparativeMetricOption = {
  id: TelemetryMetric;
  label: string;
  unit: string;
  keys: string[];
  fetcher?: (service: TelemetryDataService, query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;
};

const METRIC_OPTIONS: ComparativeMetricOption[] = [
  { id: "energy", label: "Energy", unit: "Wh", keys: ["totalEnergy", "total"] },
  {
    id: "water",
    label: "Water Totalizer",
    unit: "L",
    keys: ["totalFlow", "firstTotalizer", "secondTotalizer"],
    fetcher: (service, query) => service.fetchWaterTotalizer(query),
  },
  { id: "power", label: "Power", unit: "W", keys: ["average", "total"] },
  { id: "current", label: "Current", unit: "A", keys: ["average", "value"] },
  { id: "voltage-pair", label: "Voltage Pair", unit: "V", keys: ["average", "value"] },
  { id: "voltage-neutral", label: "Voltage Neutral", unit: "V", keys: ["average", "value"] },
  { id: "power-factor", label: "Power Factor", unit: "", keys: ["powerFactor"] },
  {
    id: "water",
    label: "Water Flow",
    unit: "L/min",
    keys: ["liveFlow", "averageFlow"],
    fetcher: (service, query) => service.fetchWaterLiveFlow(query),
  },
];

const METRIC_COLORS = [
  "#2563eb",
  "#7c3aed",
  "#14b8a6",
  "#f43f5e",
  "#fb923c",
  "#0ea5e9",
  "#22c55e",
  "#f97316",
  "#0f766e",
  "#c026d3",
  "#db2777",
];

@Component({
  selector: "app-comparative-analysis",
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./comparative-analysis.component.html",
})
export class ComparativeAnalysisComponent implements OnInit {
  metricOptions = METRIC_OPTIONS;
  selectedMetricKeys = new Set<string>(["Energy", "Water Totalizer"]);
  private scaleSelection = new Map<string, number>();
  private colorSelection = new Map<string, string>();
  private static readonly COLOR_STORAGE_KEY = "comparativeMetricColors";
  selectionKey = this.buildSelectionKey();
  readonly scalingOptions = (() => {
    let options: number[] = [];
    for (let i = 1; i <= 500; i++) {
      options.push(i);
    }
    return options;
  })();

  constructor(private telemetryService: TelemetryDataService) {}

  ngOnInit() {
    this.colorSelection = this.loadSavedColors();
    this.selectionKey = this.buildSelectionKey();
  }

  readonly fetchComparativeMetrics = (query?: TelemetryQuery): Observable<RangeResponse<RangeBucket>> => {
    const selectedMetrics = this.selectedMetrics;
    if (!selectedMetrics.length) {
      return of({ data: [] });
    }

    const requests = selectedMetrics.map((metric) => {
      const fetcher = metric.fetcher
        ? metric.fetcher(this.telemetryService, query)
        : this.telemetryService.fetchMetric(metric.id, query);
      return fetcher.pipe(
        map((response) => ({
          metric,
          data: response.data ?? [],
        }))
      );
    });

    return forkJoin(requests).pipe(
      map((responses) => ({
        data: this.aggregateMetricData(responses),
      }))
    );
  };

  get selectedMetrics(): ComparativeMetricOption[] {
    return this.metricOptions.filter((metric) => this.selectedMetricKeys.has(metric.label));
  }

  get seriesColorMap(): Record<string, string> {
    return this.selectedMetrics.reduce<Record<string, string>>((acc, metric) => {
      acc[metric.label] = this.getMetricColor(metric);
      return acc;
    }, {});
  }

  get isSelectionSparse(): boolean {
    return this.selectedMetrics.length < 2;
  }

  multiSeriesExtractor = (entry: RangeBucket): Record<string, number | null> => {
    const result: Record<string, number | null> = {};
    for (const metric of this.selectedMetrics) {
      const value = entry[metric.label];
      if (typeof value === "number") {
        result[metric.label] = value;
      } else {
        result[metric.label] = null;
      }
    }
    return result;
  };

  toggleMetric(metric: ComparativeMetricOption) {
    const key = metric.label;
    if (this.selectedMetricKeys.has(key)) {
      this.selectedMetricKeys.delete(key);
    } else {
      this.selectedMetricKeys.add(key);
    }
    this.selectionKey = this.buildSelectionKey();
  }

  setScale(metricLabel: string, factor: number) {
    this.scaleSelection.set(metricLabel, factor);
    this.selectionKey = this.buildSelectionKey();
  }

  handleScaleChange(metricLabel: string, rawValue: string) {
    const factor = Number(rawValue);
    if (!Number.isNaN(factor)) {
      this.setScale(metricLabel, factor);
    }
  }

  getMetricColor(metric: ComparativeMetricOption): string {
    const override = this.colorSelection.get(metric.label);
    if (override) {
      return override;
    }
    const index = this.metricOptions.indexOf(metric);
    return METRIC_COLORS[index % METRIC_COLORS.length];
  }

  setMetricColor(metricLabel: string, color: string) {
    if (!color) {
      this.colorSelection.delete(metricLabel);
    } else {
      this.colorSelection.set(metricLabel, color);
    }
    this.persistSelectedColors();
    this.selectionKey = this.buildSelectionKey();
  }

  private buildSelectionKey(): string {
    const selected = Array.from(this.selectedMetricKeys).sort();
    const scaleSegments = selected
      .map((label) => `${label}:${this.getMetricScale(label)}`)
      .join(",");
    const colorSegments = selected
      .map((label) => `${label}:${this.colorSelection.get(label) ?? ""}`)
      .join(",");
    return `${selected.join(",")}|${scaleSegments}|${colorSegments}`;
  }

  private loadSavedColors(): Map<string, string> {
    const stored = localStorage.getItem(ComparativeAnalysisComponent.COLOR_STORAGE_KEY);
    if (!stored) {
      return new Map();
    }
    try {
      const parsed: Record<string, string> = JSON.parse(stored);
      return new Map(Object.entries(parsed));
    } catch {
      return new Map();
    }
  }

  private persistSelectedColors() {
    const payload = Object.fromEntries(this.colorSelection.entries());
    localStorage.setItem(ComparativeAnalysisComponent.COLOR_STORAGE_KEY, JSON.stringify(payload));
  }

  private aggregateMetricData(
    responses: { metric: ComparativeMetricOption; data: RangeBucket[] }[]
  ): RangeBucket[] {
    const bucketMap = new Map<string, RangeBucket & Record<string, number | null>>();

    for (const { metric, data } of responses) {
      for (const entry of data) {
        const key = entry.intervalStart ?? entry.timestamp;
        if (!key) {
          continue;
        }

        const existing = bucketMap.get(key) ?? {
          intervalStart: entry.intervalStart ?? key,
          timestamp: entry.timestamp ?? entry.intervalStart ?? key,
        };

        const scaled = this.applyScale(this.extractMetricValue(entry, metric), metric);
        (existing as any)[metric.label] = scaled;
        bucketMap.set(key, existing as RangeBucket & Record<string, number | null>);
      }
    }

    return Array.from(bucketMap.values()).sort((a, b) => this.parseTimestamp(a.intervalStart ?? a.timestamp) - this.parseTimestamp(b.intervalStart ?? b.timestamp));
  }

  private extractMetricValue(entry: RangeBucket, metric: ComparativeMetricOption): number | null {
    for (const key of metric.keys) {
      const candidate = entry[key];
      if (candidate === undefined || candidate === null) {
        continue;
      }
      const numeric = typeof candidate === "number" ? candidate : Number(candidate);
      if (!Number.isNaN(numeric)) {
        return numeric;
      }
    }
    return null;
  }

  private applyScale(value: number | null, metric: ComparativeMetricOption): number | null {
    if (value == null) {
      return null;
    }
    const scale = this.getMetricScale(metric.label);
    return scale === 1 ? value : value * scale;
  }

  getMetricScale(metricLabel: string): number {
    return this.scaleSelection.get(metricLabel) ?? 1;
  }

  private parseTimestamp(value?: string): number {
    if (!value) {
      return 0;
    }
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? 0 : time;
  }
}

