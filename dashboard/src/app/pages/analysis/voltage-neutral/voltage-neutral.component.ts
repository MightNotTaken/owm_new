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
import { pickNumericValue, computeAverageValue } from '../shared/telemetry-chart/utils';

@Component({
  selector: 'app-voltage-neutral',
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./voltage-neutral.component.html",
})
export class VoltageNeutralComponent {
  readonly fetchVoltageNeutral: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private telemetryService: TelemetryDataService) {
    this.fetchVoltageNeutral = (query) => this.telemetryService.fetchVoltageNeutral(query);
  }

  readonly voltageExtractor = (entry: RangeBucket) =>
    pickNumericValue(entry, ['average', 'voltage']);

  readonly voltageSeries = (entry: RangeBucket) => ({
    'Phase 1': pickNumericValue(entry, ['phase1']),
    'Phase 2': pickNumericValue(entry, ['phase2']),
    'Phase 3': pickNumericValue(entry, ['phase3']),
    Average: computeAverageValue(entry, ['average', 'phase1', 'phase2', 'phase3']),
  });
}

