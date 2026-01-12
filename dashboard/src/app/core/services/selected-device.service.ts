import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class SelectedDeviceService {
  private readonly deviceIdSubject = new BehaviorSubject<number | undefined>(undefined);

  readonly deviceId$ = this.deviceIdSubject.asObservable();

  setDeviceId(value?: number | null) {
    this.deviceIdSubject.next(value ?? undefined);
  }

  get currentDeviceId(): number | undefined {
    return this.deviceIdSubject.getValue();
  }
}

