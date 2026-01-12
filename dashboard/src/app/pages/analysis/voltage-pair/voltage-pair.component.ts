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
  selector: 'app-voltage-pair',
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./voltage-pair.component.html",
})
export class VoltagePairComponent {
  readonly fetchVoltagePair: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private telemetryService: TelemetryDataService) {
    this.fetchVoltagePair = (query) => this.telemetryService.fetchVoltagePair(query);
  }

  readonly voltageExtractor = (entry: RangeBucket) =>
    pickNumericValue(entry, ['average', 'phase1', 'phase2', 'phase3']);

  readonly voltagePhaseSeries = (entry: RangeBucket) => ({
    'Phase 1': pickNumericValue(entry, ['phase1', 'phase1Voltage']),
    'Phase 2': pickNumericValue(entry, ['phase2', 'phase2Voltage']),
    'Phase 3': pickNumericValue(entry, ['phase3', 'phase3Voltage']),
    Average: computeAverageValue(entry, ['average', 'phase1', 'phase2', 'phase3']),
  });
}

