import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { Observable } from "rxjs";
import {
  RangeBucket,
  RangeResponse,
  TelemetryDataService,
  TelemetryQuery,
} from "../../../core/services/telemetry-data.service";
import { TelemetryChartComponent } from "../shared/telemetry-chart/telemetry-chart.component";
import { pickNumericValue, computeAverageValue } from "../shared/telemetry-chart/utils";

@Component({
  selector: "app-current",
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./current.component.html",
})
export class CurrentComponent {
  readonly fetchCurrent: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private telemetryService: TelemetryDataService) {
    this.fetchCurrent = (query) => this.telemetryService.fetchCurrent(query);
  }

  readonly currentExtractor = (entry: RangeBucket) =>
    pickNumericValue(entry, ["average", "phase1", "phase2", "phase3"]);

  readonly phaseSeriesExtractor = (entry: RangeBucket) => ({
    "Phase 1": pickNumericValue(entry, ["phase1"]),
    "Phase 2": pickNumericValue(entry, ["phase2"]),
    "Phase 3": pickNumericValue(entry, ["phase3"]),
    Average: computeAverageValue(entry, ["average", "phase1", "phase2", "phase3"]),
  });
}
