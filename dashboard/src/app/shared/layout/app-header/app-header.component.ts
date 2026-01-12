import { Component, OnDestroy, OnInit } from '@angular/core';
import { SidebarService } from '../../services/sidebar.service';
import { AccentColor, AccentColorService } from '../../services/accent-color.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeToggleButtonComponent } from '../../components/common/theme-toggle/theme-toggle-button.component';
import { DevicesService, Device } from '../../../core/services/devices.service';
import { SelectedDeviceService } from '../../../core/services/selected-device.service';
import { first } from 'rxjs';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule, ThemeToggleButtonComponent],
  templateUrl: './app-header.component.html',
})
export class AppHeaderComponent implements OnInit {
  isApplicationMenuOpen = false;
  readonly isMobileOpen$;
  devices: Device[] = [];
  selectedDeviceId?: number;
  isAccentPickerOpen = false;
  private deviceSelectionSub?: Subscription;

  constructor(
    public sidebarService: SidebarService,
    private readonly devicesService: DevicesService,
    private readonly accentColorService: AccentColorService,
    private readonly selectedDeviceService: SelectedDeviceService,
  ) {
    this.isMobileOpen$ = this.sidebarService.isMobileOpen$;
  }

  handleToggle() {
    if (window.innerWidth >= 1280) {
      this.sidebarService.toggleExpanded();
    } else {
      this.sidebarService.toggleMobileOpen();
    }
  }

  toggleApplicationMenu() {
    this.isApplicationMenuOpen = !this.isApplicationMenuOpen;
  }

  ngOnInit() {
    this.deviceSelectionSub = this.selectedDeviceService.deviceId$.subscribe((id) => {
      this.selectedDeviceId = id;
    });

    this.devicesService
      .getDevices()
      .pipe(first())
      .subscribe((response) => {
        this.devices = response.data ?? [];
        if (!this.selectedDeviceId && this.devices.length) {
          this.selectedDeviceId = this.devices[0].id;
          this.selectedDeviceService.setDeviceId(this.selectedDeviceId);
        }
      });
  }

  onDeviceSelected(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    const parsedValue = value ? Number(value) : undefined;
    this.selectedDeviceService.setDeviceId(parsedValue);
  }

  toggleAccentPicker() {
    this.isAccentPickerOpen = !this.isAccentPickerOpen;
  }

  selectAccent(accent: AccentColor) {
    this.accentColorService.setAccent(accent);
    this.isAccentPickerOpen = false;
  }

  getAccentPreview(accent: AccentColor): string {
    return this.accentOptions.find((option) => option.id === accent)?.preview ?? '#ffffff';
  }

  get accentOptions() {
    return this.accentColorService.availableAccents;
  }

  get selectedAccent$() {
    return this.accentColorService.accent$;
  }

  ngOnDestroy() {
    this.deviceSelectionSub?.unsubscribe();
  }
}
