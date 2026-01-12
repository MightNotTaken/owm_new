import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AccentColor = keyof typeof ACCENT_PALETTES;

export type AccentColorOption = {
  id: AccentColor;
  label: string;
  preview: string;
};

const ACCENT_COLOR_OPTIONS: AccentColorOption[] = [
  { id: 'brand', label: 'Blue', preview: '#465fff' },
  { id: 'purple', label: 'Purple', preview: '#8b5cf6' },
  { id: 'red', label: 'Red', preview: '#e11d48' },
  { id: 'orange', label: 'Orange', preview: '#f97316' },
];

const ACCENT_PALETTES = {
  brand: {
    '--color-brand-25': '#f2f7ff',
    '--color-brand-50': '#ecf3ff',
    '--color-brand-100': '#dde9ff',
    '--color-brand-200': '#c2d6ff',
    '--color-brand-300': '#9cb9ff',
    '--color-brand-400': '#7592ff',
    '--color-brand-500': '#465fff',
    '--color-brand-600': '#3641f5',
    '--color-brand-700': '#2a31d8',
    '--color-brand-800': '#252dae',
    '--color-brand-900': '#262e89',
    '--color-brand-950': '#161950',
  },
  purple: {
    '--color-brand-25': '#faf5ff',
    '--color-brand-50': '#f5f3ff',
    '--color-brand-100': '#ede9fe',
    '--color-brand-200': '#ddd6fe',
    '--color-brand-300': '#c4b5fd',
    '--color-brand-400': '#a78bfa',
    '--color-brand-500': '#8b5cf6',
    '--color-brand-600': '#7c3aed',
    '--color-brand-700': '#6d28d9',
    '--color-brand-800': '#5b21b6',
    '--color-brand-900': '#4c1d95',
    '--color-brand-950': '#2d0761',
  },
  red: {
    '--color-brand-25': '#fff1f2',
    '--color-brand-50': '#ffe4e6',
    '--color-brand-100': '#fecdd3',
    '--color-brand-200': '#fda4af',
    '--color-brand-300': '#fb7185',
    '--color-brand-400': '#f43f5e',
    '--color-brand-500': '#e11d48',
    '--color-brand-600': '#be123c',
    '--color-brand-700': '#9f1239',
    '--color-brand-800': '#881337',
    '--color-brand-900': '#701a2b',
    '--color-brand-950': '#4c0519',
  },
  orange: {
    '--color-brand-25': '#fff7ed',
    '--color-brand-50': '#fff1e0',
    '--color-brand-100': '#ffe7cd',
    '--color-brand-200': '#fddcab',
    '--color-brand-300': '#fdba74',
    '--color-brand-400': '#fb923c',
    '--color-brand-500': '#f97316',
    '--color-brand-600': '#ea580c',
    '--color-brand-700': '#c2410c',
    '--color-brand-800': '#9a3412',
    '--color-brand-900': '#7c2d12',
    '--color-brand-950': '#4c1d0f',
  },
} as const;

@Injectable({ providedIn: 'root' })
export class AccentColorService {
  private accentSubject = new BehaviorSubject<AccentColor>('red');
  accent$ = this.accentSubject.asObservable();

  readonly availableAccents = ACCENT_COLOR_OPTIONS;

  constructor() {
    const savedAccent = (localStorage.getItem('accentColor') as AccentColor) ?? 'red';
    this.accentSubject.next(savedAccent);
    this.applyAccent(savedAccent);
  }

  setAccent(accent: AccentColor) {
    if (this.accentSubject.value === accent) {
      return;
    }

    this.accentSubject.next(accent);
    localStorage.setItem('accentColor', accent);
    this.applyAccent(accent);
  }

  private applyAccent(accent: AccentColor) {
    const palette = ACCENT_PALETTES[accent];
    if (!palette) {
      return;
    }

    Object.entries(palette).forEach(([variable, value]) => {
      document.documentElement.style.setProperty(variable, value);
    });
  }
}

export { ACCENT_COLOR_OPTIONS };

