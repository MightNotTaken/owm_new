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
  selector: 'app-water-live-flow',
  standalone: true,
  imports: [CommonModule, TelemetryChartComponent],
  templateUrl: "./water-live-flow.component.html",
})
export class WaterLiveFlowComponent {
  readonly fetchLiveFlow: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;

  constructor(private readonly telemetryService: TelemetryDataService) {
    this.fetchLiveFlow = (query) => this.telemetryService.fetchWaterLiveFlow(query);
  }

  readonly liveFlowExtractor = (entry: RangeBucket) =>
    pickNumericValue(entry, ['liveFlow', 'averageFlow']);
}

