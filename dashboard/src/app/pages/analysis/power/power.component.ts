import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import {
  RangeBucket,
  RangeResponse,
  TelemetryDataService,
  TelemetryQuery,
} from '../../../core/services/telemetry-data.service';
import { TelemetryChartComponent } from '../shared/telemetry-chart/telemetry-chart.component';
import { pickNumericValue, computeAverageValue } from '../shared/telemetry-chart/utils';

@Component({
  selector: 'app-power',
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./power.component.html",
})
export class PowerComponent {
  readonly fetchPower: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private telemetryService: TelemetryDataService) {
    this.fetchPower = (query) => this.telemetryService.fetchPower(query);
  }
  readonly powerExtractor = (entry: RangeBucket) =>
    pickNumericValue(entry, ['average', 'total']);

  readonly powerPhaseSeries = (entry: RangeBucket) => ({
    'Phase 1': pickNumericValue(entry, ['phase1', 'phase1Power', 'p1']),
    'Phase 2': pickNumericValue(entry, ['phase2', 'phase2Power', 'p2']),
    'Phase 3': pickNumericValue(entry, ['phase3', 'phase3Power', 'p3']),
    Average: computeAverageValue(entry, ['average', 'phase1', 'phase2', 'phase3']),
  });
}

