import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Observable } from "rxjs";
import {
  RangeBucket,
  RangeResponse,
  TelemetryDataService,
  TelemetryQuery,
} from "../../../core/services/telemetry-data.service";
import { TelemetryChartComponent } from "../shared/telemetry-chart/telemetry-chart.component";
import { pickNumericValue } from "../shared/telemetry-chart/utils";

@Component({
  selector: "app-energy",
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./energy.component.html",
})
export class EnergyComponent {
  private previousTotal?: number;

  readonly fetchEnergy: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private telemetryService: TelemetryDataService) {
    this.fetchEnergy = (query) => {
      this.previousTotal = undefined;
      return this.telemetryService.fetchEnergy(query);
    };
  }

  readonly energyExtractor = (entry: RangeBucket) => {
    return pickNumericValue(entry, ["totalEnergy"]);
  };
}