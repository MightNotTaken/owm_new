import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import {
  RangeBucket,
  RangeResponse,
  TelemetryDataService,
  TelemetryQuery,
} from '../../../core/services/telemetry-data.service';
import { TelemetryChartComponent } from '../shared/telemetry-chart/telemetry-chart.component';
import { pickNumericValue } from '../shared/telemetry-chart/utils';

@Component({
  selector: 'app-water-totalizer',
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./water-totalizer.component.html",
})
export class WaterTotalizerComponent {
  readonly fetchWaterDifference: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private telemetryService: TelemetryDataService) {
    this.fetchWaterDifference = (query) => this.telemetryService.fetchWaterDifference(query);
  }

  readonly differenceExtractor = (entry: RangeBucket) =>
    pickNumericValue(entry, ['totalFlow', 'total', 'value']);
}

