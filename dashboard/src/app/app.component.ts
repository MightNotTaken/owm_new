import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AccentColorService } from './shared/services/accent-color.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'OWM Dying Monitor';

  constructor(_accentColorService: AccentColorService) {}
}
