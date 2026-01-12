import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { BaseChartDirective } from "ng2-charts";
import { Chart, ChartDataset, ChartOptions, registerables } from "chart.js";
import {
  TelemetryDataService,
  TelemetryMetric,
  TelemetryQuery,
  RangeBucket,
  RangeResponse,
  CurrentTelemetryEntry,
  VoltagePairTelemetryEntry,
  VoltageNeutralTelemetryEntry,
  PowerTelemetryEntry,
  PowerFactorTelemetryEntry,
  EnergyTelemetryEntry,
  WaterLiveFlowTelemetryEntry,
  WaterTotalizerTelemetryEntry,
} from "../../../core/services/telemetry-data.service";
import { Observable } from "rxjs";
import { formatMetricValue } from "../../../shared/utils/number-format.util";

Chart.register(...registerables);

type FieldOption = {
  key: string;
  label: string;
};

type MetricConfig<T extends RangeBucket> = {
  id: TelemetryMetric;
  label: string;
  fetch: (query?: TelemetryQuery) => Observable<RangeResponse<T>>;
  color: string;
  fields: FieldOption[];
  unit: string;
};

type MetricState<T extends RangeBucket> = {
  loading: boolean;
  entries: T[];
  error?: string | null;
  latestValue: number | null;
  stats: {
    min?: number;
    max?: number;
    avg?: number;
  };
  selectedField: FieldOption;
  chartData: ChartDataset<"line">[];
  chartLabels: string[];
};

@Component({
  selector: "app-home",
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: "./home.component.html",
})
export class HomeComponent implements OnInit {
  readonly query = {
    limit: 60,
    start: '2025-12-22T06:55:00Z',
  } as TelemetryQuery;

  readonly metricConfigs: MetricConfig<RangeBucket>[] = [
    {
      id: "current",
      label: "Current",
      fetch: (query) =>
        this.telemetryDataService.fetchCurrent(query) as Observable<
          RangeResponse<CurrentTelemetryEntry>
        >,
      color: "#0ea5e9",
      fields: [
        { key: "average", label: "Average" },
        { key: "phase1", label: "Phase 1" },
        { key: "phase2", label: "Phase 2" },
        { key: "phase3", label: "Phase 3" },
      ],
      unit: "A",
    },
    {
      id: "voltage-pair",
      label: "Voltage Pair",
      fetch: (query) =>
        this.telemetryDataService.fetchVoltagePair(query) as Observable<
          RangeResponse<VoltagePairTelemetryEntry>
        >,
      color: "#a855f7",
      fields: [
        { key: "average", label: "Average" },
        { key: "phase1", label: "Phase 1" },
        { key: "phase2", label: "Phase 2" },
        { key: "phase3", label: "Phase 3" },
      ],
      unit: "V",
    },
    {
      id: "voltage-neutral",
      label: "Voltage Neutral",
      fetch: (query) =>
        this.telemetryDataService.fetchVoltageNeutral(query) as Observable<
          RangeResponse<VoltageNeutralTelemetryEntry>
        >,
      color: "#ec4899",
      fields: [{ key: "average", label: "Average" }],
      unit: "V",
    },
    {
      id: "power",
      label: "Power",
      fetch: (query) =>
        this.telemetryDataService.fetchPower(query) as Observable<
          RangeResponse<PowerTelemetryEntry>
        >,
      color: "#f97316",
      fields: [
        { key: "total", label: "Total" },
        { key: "average", label: "Average" },
        { key: "max", label: "Max" },
        { key: "min", label: "Min" },
      ],
      unit: "W",
    },
    {
      id: "power-factor",
      label: "Power Factor",
      fetch: (query) =>
        this.telemetryDataService.fetchPowerFactor(query) as Observable<
          RangeResponse<PowerFactorTelemetryEntry>
        >,
      color: "#22c55e",
      fields: [{ key: "powerFactor", label: "Power Factor" }],
      unit: "",
    },
    {
      id: "energy",
      label: "Energy",
      fetch: (query) =>
        this.telemetryDataService.fetchEnergy(query) as Observable<
          RangeResponse<EnergyTelemetryEntry>
        >,
      color: "#6366f1",
      fields: [{ key: "totalEnergy", label: "Total Energy" }],
      unit: "Wh",
    },
    {
      id: "water",
      label: "Water Live Flow",
      fetch: (query) =>
        this.telemetryDataService.fetchWaterLiveFlow(query) as Observable<
          RangeResponse<WaterLiveFlowTelemetryEntry>
        >,
      color: "#06b6d4",
      fields: [
        { key: "liveFlow", label: "Live Flow" },
        { key: "averageFlow", label: "Average Flow" },
        { key: "maxFlow", label: "Max Flow" },
      ],
      unit: "L/min",
    },
    {
      id: "water",
      label: "Water Totalizer",
      fetch: (query) =>
        this.telemetryDataService.fetchWaterTotalizer(query) as Observable<
          RangeResponse<WaterTotalizerTelemetryEntry>
        >,
      color: "#f97316",
      fields: [
        { key: "totalFlow", label: "Total Flow" },
        { key: "firstTotalizer", label: "Totalizer 1" },
        { key: "secondTotalizer", label: "Totalizer 2" },
      ],
      unit: "L",
    },
  ];

  states: Record<string, MetricState<RangeBucket>> = {};

  constructor(private readonly telemetryDataService: TelemetryDataService) {}

  ngOnInit() {
    this.metricConfigs.forEach((metric) => {
      const initialField = metric.fields[0];
      this.updateState(metric.label, this.buildStateTemplate(metric, initialField));

      metric.fetch(this.query).subscribe({
        next: (response) => {
          const entries = response.data ?? [];
          const state = this.states[metric.label];
          const selectedField = state?.selectedField ?? initialField;
          this.updateState(
            metric.label,
            this.buildStateFromEntries(
              metric,
              entries,
              selectedField,
              state,
              false,
              null,
            ),
          );
        },
        error: (error) => {
          const state = this.states[metric.label];
          this.updateState(metric.label, {
            ...state,
            loading: false,
            entries: [],
            error: error?.message ?? "Failed to load data",
            latestValue: null,
            stats: {},
          });
        },
      });
    });
  }

  onFieldChange(metric: MetricConfig<RangeBucket>, field: FieldOption) {
    const state = this.states[metric.label];
    if (!state) {
      return;
    }
    this.updateState(
      metric.label,
      this.buildStateFromEntries(
        metric,
        state.entries,
        field,
        state,
        state.loading,
        state.error ?? null,
      ),
    );
  }

  private buildStateTemplate(metric: MetricConfig<RangeBucket>, field: FieldOption): MetricState<RangeBucket> {
    return {
      loading: true,
      entries: [],
      error: null,
      latestValue: null,
      stats: {},
      selectedField: field,
      chartData: [],
      chartLabels: [],
    };
  }

  private getGradientFill(color: string): string {
    if (color.startsWith("#") && (color.length === 7 || color.length === 4)) {
      return color + "33";
    }
    return color;
  }

  getChartOptions(color: string): ChartOptions<"line"> {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 600,
        easing: "easeOutQuart",
      },
      scales: {
        x: {
          display: false,
        },
        y: {
          display: false,
        },
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          enabled: true,
          backgroundColor: "#101010",
          titleColor: "#fff",
          bodyColor: "#fff",
          displayColors: false,
          yAlign: "bottom",
        },
      },
    };
  }

  getCardGradient(color: string): string {
    const dark = this.isDarkTheme();
    const overlayLight = dark ? "#020617" : "#f8fafc";
    const overlayDark = dark ? "#020617" : "#ffffff";
    return (
      `radial-gradient(circle at 100% 0%, ${color}22, transparent 45%), ` +
      `linear-gradient(180deg, ${overlayLight} 0%, ${overlayDark} 100%)`
    );
  }

  private isDarkTheme(): boolean {
    return document.documentElement.classList.contains("dark");
  }

  private buildStateFromEntries(
    metric: MetricConfig<RangeBucket>,
    entries: RangeBucket[],
    field: FieldOption,
    previousState: MetricState<RangeBucket> | undefined,
    loading = false,
    error: string | null = null,
  ): MetricState<RangeBucket> {
    const latestEntries = entries.slice(-60);
    if (!latestEntries.length && previousState) {
      return {
        ...previousState,
        loading,
        error,
        selectedField: field,
      };
    }

    const values = this.extractValues(latestEntries, field.key);
    const categories = latestEntries.map((entry) => entry.timestamp);
    const chartData: ChartDataset<"line">[] = [
      {
        label: `${metric.label} (${field.label})`,
        data: values.map((value) => (value ?? 0)),
        borderColor: metric.color,
        backgroundColor: this.getGradientFill(metric.color),
        fill: "start",
        tension: 0.48,
        pointRadius: 0,
        borderWidth: 2,
      },
    ];

    return {
      loading,
      entries: latestEntries,
      error,
      latestValue: this.findLatestNonNull(values),
      stats: this.computeStats(values),
      selectedField: field,
      chartData,
      chartLabels: categories,
    };
  }

  private updateState(metricLabel: string, newState: MetricState<RangeBucket>) {
    this.states = {
      ...this.states,
      [metricLabel]: newState,
    };
  }

  private extractValues(entries: RangeBucket[], fieldKey: string): (number | null)[] {
    return entries.map((entry) => {
      const value = entry[fieldKey];
      if (typeof value === "number") {
        return value;
      }
      if (typeof value === "string") {
        const parsed = Number(value);
        return Number.isNaN(parsed) ? null : parsed;
      }
      return null;
    });
  }

  private computeStats(values: (number | null)[]) {
    const filtered = values.filter((value): value is number => value !== null);
    if (!filtered.length) {
      return {};
    }
    const min = Math.min(...filtered);
    const max = Math.max(...filtered);
    const avg = filtered.reduce((sum, val) => sum + val, 0) / filtered.length;
    return { min, max, avg };
  }

  private findLatestNonNull(values: (number | null)[]): number | null {
    for (let i = values.length - 1; i >= 0; i -= 1) {
      if (values[i] !== null) {
        return values[i];
      }
    }
    return null;
  }

  formatMetricValue(value: number | undefined | null): string {
    return formatMetricValue(value);
  }
}
