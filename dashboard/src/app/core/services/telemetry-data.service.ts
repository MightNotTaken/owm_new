import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SelectedDeviceService } from './selected-device.service';
import { buildApiUrl } from '../../shared/config/backend.config';

export type TelemetryMetric =
  | 'current'
  | 'voltage-pair'
  | 'voltage-neutral'
  | 'power'
  | 'power-factor'
  | 'energy'
  | 'water'
  | 'water/difference';

export interface TelemetryQuery {
  deviceId?: number;
  start?: string;
  end?: string;
  limit?: number;
  interval?: number;
}

export interface RangeBucket {
  timestamp: string;
  intervalStart: string;
  [key: string]: number | string | null | undefined;
}

export interface RangeResponse<T extends RangeBucket = RangeBucket> {
  data?: T[];
  total?: number;
  meta?: Record<string, unknown>;
}

export interface CurrentTelemetryEntry extends RangeBucket {
  average: number;
  phase1?: number;
  phase2?: number;
  phase3?: number;
  max?: number;
  min?: number;
}

export interface VoltagePairTelemetryEntry extends RangeBucket {
  average: number;
  phase1?: number;
  phase2?: number;
  phase3?: number;
}

export interface VoltageNeutralTelemetryEntry extends RangeBucket {
  average: number;
  voltage?: number;
}

export interface PowerTelemetryEntry extends RangeBucket {
  total?: number;
  average?: number;
  max?: number;
  min?: number;
}

export interface PowerFactorTelemetryEntry extends RangeBucket {
  powerFactor: number;
}

export interface EnergyTelemetryEntry extends RangeBucket {
  totalEnergy: number;
}

export interface WaterLiveFlowTelemetryEntry extends RangeBucket {
  liveFlow: number;
  averageFlow?: number;
  maxFlow?: number;
}

export interface WaterTotalizerTelemetryEntry extends RangeBucket {
  totalFlow: number;
  firstTotalizer?: number;
  secondTotalizer?: number;
}

@Injectable({
  providedIn: 'root',
})
export class TelemetryDataService {
  private currentDeviceId?: number;

  constructor(
    private readonly http: HttpClient,
    private readonly selectedDeviceService: SelectedDeviceService
  ) {
    this.selectedDeviceService.deviceId$.subscribe((id) => {
      this.currentDeviceId = id;
    });
  }

  private buildUrl(endpoint: TelemetryMetric): string {
    return buildApiUrl(endpoint);
  }

  private toHttpParams(query?: TelemetryQuery): HttpParams {
    let params = new HttpParams();
    if (!query) {
      return params;
    }
    const normalizedQuery = {
      ...(query ?? {}),
      deviceId:
        query?.deviceId === undefined ? this.currentDeviceId : query.deviceId,
    };
    Object.entries(normalizedQuery).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        return;
      }
      params = params.set(key, typeof value === 'string' ? value : String(value));
    });
    return params;
  }

  fetchCurrent(query?: TelemetryQuery): Observable<RangeResponse<CurrentTelemetryEntry>> {
    return this.http.get<RangeResponse<CurrentTelemetryEntry>>(this.buildUrl('current'), {
      params: this.toHttpParams(query),
    });
  }

  fetchVoltagePair(query?: TelemetryQuery): Observable<RangeResponse<VoltagePairTelemetryEntry>> {
    return this.http.get<RangeResponse<VoltagePairTelemetryEntry>>(this.buildUrl('voltage-pair'), {
      params: this.toHttpParams(query),
    });
  }

  fetchVoltageNeutral(query?: TelemetryQuery): Observable<RangeResponse<VoltageNeutralTelemetryEntry>> {
    return this.http.get<RangeResponse<VoltageNeutralTelemetryEntry>>(this.buildUrl('voltage-neutral'), {
      params: this.toHttpParams(query),
    });
  }

  fetchPower(query?: TelemetryQuery): Observable<RangeResponse<PowerTelemetryEntry>> {
    return this.http.get<RangeResponse<PowerTelemetryEntry>>(this.buildUrl('power'), {
      params: this.toHttpParams(query),
    });
  }

  fetchPowerFactor(query?: TelemetryQuery): Observable<RangeResponse<PowerFactorTelemetryEntry>> {
    return this.http.get<RangeResponse<PowerFactorTelemetryEntry>>(this.buildUrl('power-factor'), {
      params: this.toHttpParams(query),
    });
  }

  fetchEnergy(query?: TelemetryQuery): Observable<RangeResponse<EnergyTelemetryEntry>> {
    return this.http.get<RangeResponse<EnergyTelemetryEntry>>(this.buildUrl('energy'), {
      params: this.toHttpParams(query),
    });
  }

  fetchWaterLiveFlow(query?: TelemetryQuery): Observable<RangeResponse<WaterLiveFlowTelemetryEntry>> {
    return this.http.get<RangeResponse<WaterLiveFlowTelemetryEntry>>(this.buildUrl('water'), {
      params: this.toHttpParams(query),
    });
  }

  fetchWaterTotalizer(query?: TelemetryQuery): Observable<RangeResponse<WaterTotalizerTelemetryEntry>> {
    // Avoid spreading arbitrary keys into TelemetryQuery type, which causes TS lint error.
    // Instead, add measure as an explicit parameter
    const params = this.toHttpParams(query).set('measure', 'totalizer');
    return this.http.get<RangeResponse<WaterTotalizerTelemetryEntry>>(this.buildUrl('water'), {
      params,
    });
  }

  fetchWaterDifference(query?: TelemetryQuery): Observable<RangeResponse<RangeBucket>> {
    return this.http.get<RangeResponse<RangeBucket>>(this.buildUrl('water/difference'), {
      params: this.toHttpParams(query),
    });
  }

  fetchMetric(
    metricId: TelemetryMetric,
    query?: TelemetryQuery,
  ): Observable<RangeResponse<RangeBucket>> {
    return this.http.get<RangeResponse<RangeBucket>>(this.buildUrl(metricId), {
      params: this.toHttpParams(query),
    });
  }
}

