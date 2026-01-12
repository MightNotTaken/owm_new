import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import {
  AccentColor,
  AccentColorService,
  ACCENT_COLOR_OPTIONS,
} from '../../../services/accent-color.service';

@Component({
  selector: 'app-accent-color-picker',
  imports: [CommonModule],
  templateUrl: './accent-color-picker.component.html',
})
export class AccentColorPickerComponent {
  accentOptions = ACCENT_COLOR_OPTIONS;
  accent$: Observable<AccentColor>;

  constructor(private accentColorService: AccentColorService) {
    this.accent$ = this.accentColorService.accent$;
  }

  setAccent(option: AccentColor) {
    this.accentColorService.setAccent(option);
  }
}

