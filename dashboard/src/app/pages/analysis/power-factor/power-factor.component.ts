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
  selector: 'app-power-factor',
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./power-factor.component.html",
})
export class PowerFactorComponent {
  readonly fetchPowerFactor: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private telemetryService: TelemetryDataService) {
    this.fetchPowerFactor = (query) => this.telemetryService.fetchPowerFactor(query);
  }

  readonly pfExtractor = (entry: RangeBucket) => pickNumericValue(entry, ['powerFactor']);
}

