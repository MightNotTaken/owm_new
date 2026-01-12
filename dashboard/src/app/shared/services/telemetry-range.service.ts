import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

export type TelemetryTimeRange = {
  start: string;
  end: string;
};

@Injectable({ providedIn: "root" })
export class TelemetryRangeService {
  private readonly defaultEndDate = new Date("2025-12-21T09:20:00");
  private readonly defaultStartDate = new Date(
    this.defaultEndDate.getTime() - 24 * 60 * 60 * 1000
  );

  private readonly rangeSubject = new BehaviorSubject<TelemetryTimeRange>({
    start: this.defaultStartDate.toISOString(),
    end: this.defaultEndDate.toISOString(),
  });

  readonly range$ = this.rangeSubject.asObservable();

  updateStart(start: string) {
    if (!start) {
      return;
    }
    const current = this.rangeSubject.value;
    if (current.start === start) {
      return;
    }
    this.rangeSubject.next({ ...current, start });
  }

  updateEnd(end: string) {
    if (!end) {
      return;
    }
    const current = this.rangeSubject.value;
    if (current.end === end) {
      return;
    }
    this.rangeSubject.next({ ...current, end });
  }

  setRange(start: string, end: string) {
    if (!start || !end) {
      return;
    }
    const current = this.rangeSubject.value;
    if (current.start === start && current.end === end) {
      return;
    }
    this.rangeSubject.next({ start, end });
  }

  getDefaultRange(): TelemetryTimeRange {
    return this.rangeSubject.value;
  }
}

