import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

import { buildApiUrl } from "../../shared/config/backend.config";

export type TelemetryRectangleTypeEntity = {
  id: string;
  name: string;
  color: string;
};

@Injectable({ providedIn: "root" })
export class TelemetryRectangleTypeService {
  constructor(private readonly http: HttpClient) {}

  list() {
    return this.http.get<{ data: TelemetryRectangleTypeEntity[] }>(
      buildApiUrl("telemetry-rectangle-types")
    );
  }

  create(payload: { name: string; color: string }) {
    return this.http.post<{ data: TelemetryRectangleTypeEntity }>(
      buildApiUrl("telemetry-rectangle-types"),
      payload
    );
  }

  update(id: string, payload: { name: string; color: string }) {
    return this.http.put<{ data: TelemetryRectangleTypeEntity }>(
      buildApiUrl(`telemetry-rectangle-types/${encodeURIComponent(id)}`),
      payload
    );
  }

  delete(name: string) {
    return this.http.delete<void>(
      buildApiUrl(`telemetry-rectangle-types/${encodeURIComponent(name)}`)
    );
  }
}


