import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { buildApiUrl } from '../../shared/config/backend.config';

export interface Device {
  id: number;
  mac: string;
  currentVersion?: string;
  newVersion?: string;
  lastAggregatedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceRangeParams extends Record<string, unknown> {
  start?: Date | string;
  end?: Date | string;
  interval?: number;
  deviceId?: number;
}

export interface DeviceDataQuery extends Record<string, unknown> {
  start?: Date | string;
  end?: Date | string;
  interval?: number;
  deviceId?: number;
}

export interface DeviceDataResponse {
  data: {
    device: Device;
    records: Record<string, any[]>;
  };
}

const toHttpParams = (params?: Record<string, unknown>) => {
  let httpParams = new HttpParams();
  if (!params) {
    return httpParams;
  }

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    const normalized =
      value instanceof Date ? value.toISOString() : String(value);
    httpParams = httpParams.set(key, normalized);
  });

  return httpParams;
};

@Injectable({
  providedIn: 'root',
})
export class DevicesService {
  private readonly baseUrl = buildApiUrl('devices');

  constructor(private readonly http: HttpClient) {}

  getDevices(params?: DeviceRangeParams) {
    const httpParams = toHttpParams(params);
    return this.http.get<{ data: Device[] }>(this.baseUrl, { params: httpParams });
  }

  getDeviceData(mac: string, query?: DeviceDataQuery) {
    const safeMac = encodeURIComponent(mac);
    const httpParams = toHttpParams(query);
    return this.http.get<DeviceDataResponse>(`${this.baseUrl}/${safeMac}/data`, {
      params: httpParams,
    });
  }
}

