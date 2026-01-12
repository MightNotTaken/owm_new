import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

import { buildApiUrl } from "../../shared/config/backend.config";

export type TelemetryRectangleEntity = {
  id: string;
  deviceId: number;
  start: string;
  end: string;
  className?: string;
  color?: string;
  label?: string;
};

export type TelemetryRectanglePayload = {
  deviceId: number;
  start: string;
  end: string;
  className?: string;
  color?: string;
  label?: string;
};

@Injectable({ providedIn: "root" })
export class TelemetryRectangleService {
  constructor(private readonly http: HttpClient) {}

  list(deviceId?: number): Observable<{ data: TelemetryRectangleEntity[] }> {
    let params = new HttpParams();
    if (deviceId !== undefined) {
      params = params.set("deviceId", String(deviceId));
    }
    return this.http.get<{ data: TelemetryRectangleEntity[] }>(
      buildApiUrl("telemetry-rectangles"),
      { params }
    );
  }

  create(payload: TelemetryRectanglePayload) {
    return this.http.post<{ data: TelemetryRectangleEntity }>(
      buildApiUrl("telemetry-rectangles"),
      payload
    );
  }

  update(id: string, payload: Partial<TelemetryRectanglePayload>) {
    return this.http.put<{ data: TelemetryRectangleEntity }>(
      buildApiUrl(`telemetry-rectangles/${id}`),
      payload
    );
  }

  delete(id: string) {
    return this.http.delete<void>(buildApiUrl(`telemetry-rectangles/${id}`));
  }
}

