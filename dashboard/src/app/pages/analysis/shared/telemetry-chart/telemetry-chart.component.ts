import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { CommonModule, NgClass, NgFor, NgIf, NgStyle } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { finalize, Observable, Subscription } from "rxjs";
import {
  Chart,
  ChartConfiguration,
  ChartDataset,
  ChartOptions,
  Point,
  Plugin,
  TooltipItem,
  registerables,
} from "chart.js";
import "chartjs-adapter-date-fns";
import zoomPlugin from "chartjs-plugin-zoom";
import { SelectedDeviceService } from "../../../../core/services/selected-device.service";
import {
  RangeBucket,
  RangeResponse,
  TelemetryQuery,
} from "../../../../core/services/telemetry-data.service";
import { ThemeService } from "../../../../shared/services/theme.service";
import {
  TelemetryRangeService,
  TelemetryTimeRange,
} from "../../../../shared/services/telemetry-range.service";
import {
  TelemetryRectangleEntity,
  TelemetryRectangleService,
} from "../../../../core/services/telemetry-rectangle.service";
import {
  TelemetryRectangleTypeEntity,
  TelemetryRectangleTypeService,
} from "../../../../core/services/telemetry-rectangle-type.service";

Chart.register(...registerables);
Chart.register(zoomPlugin);

type ChartRectangle = {
  id: string;
  start: number;
  end: number;
  className?: string;
  color?: string;
  deviceId?: number;
};

type ChartRectangleClass = {
  id?: string;
  name: string;
  color: string;
};

@Component({
  selector: "app-telemetry-chart",
  standalone: true,
  imports: [CommonModule, FormsModule, NgClass, NgFor, NgIf, NgStyle],
  templateUrl: "./telemetry-chart.component.html",
  styles: [
    `
      :host .telemetry-chart-select {
        background-color: var(--card-bg, #f8fafc);
        color: var(--text-default, #1f2937);
      }

      :host-context(.dark) .telemetry-chart-select {
        background-color: var(--card-bg-dark, #0f172a);
        color: var(--text-dark, #e2e8f0);
      }

      :host .telemetry-chart-select option {
        background-color: var(--card-bg, #f8fafc);
        color: var(--text-default, #1f2937);
      }

      :host-context(.dark) .telemetry-chart-select option {
        background-color: var(--card-bg-dark, #0f172a);
        color: var(--text-dark, #e2e8f0);
      }
    `,
  ],
})
export class TelemetryChartComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Input() title = "";
  @Input() unit = "";
  @Input() accentColor = "var(--color-brand-500)";
  @Input() fetcher?: (query?: TelemetryQuery) => Observable<RangeResponse<RangeBucket>>;
  @Input() valueExtractor?: (entry: RangeBucket) => number;
  @Input() multiSeriesExtractor?: (entry: RangeBucket) => Record<string, number | null | undefined>;
  @Input() seriesColors?: Record<string, string>;
  @Input() reloadToken?: string;
  @Input() showInteractionLock = false;
  @Input() showDateSelector = true;

  @ViewChild("lineChartCanvas", { static: false }) lineChartCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild("barChartCanvas", { static: false }) barChartCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild("chartWrapper", { static: true }) chartWrapper?: ElementRef<HTMLDivElement>;

  readonly intervalOptions = [1, 5, 10, 15, 30, 60];
  selectedInterval = 30;
  chartLabels: string[] = [];
  selectedChartMode: "line" | "bar" = "bar";
  seriesOrder: string[] = [];
  seriesData: Record<string, number[]> = {};
  seriesTimestamps: number[] = [];
  seriesVisibility: Record<string, boolean> = {};
  isLoading = true;
  isInteractionLocked = false;
  rectangles: ChartRectangle[] = [];
  activeRectangleId?: string;
  availableClasses: ChartRectangleClass[] = [];
  classFormName = "";
  classFormColor = "#2563eb";
  classFormError: string | null = null;
  editingClassId?: string;
  isSavingRectangleClassAssignment = false;
  isSavingClassForm = false;
  deletingClassName?: string;
  autoDeletingClassName?: string;
  private autoClearPending = 0;
  private activeResizeSide: "start" | "end" | null = null;
  private isResizingRectangle = false;
  private readonly resizeEdgeThreshold = 9;
  private readonly minRectangleWidth = 1;
  editOverlayPosition = { left: 16, top: 16 };
  private readonly editOverlayWidth = 240;
  private readonly editOverlayHeight = 180;
  private readonly editOverlayMargin = 12;
  private editOverlayAnchor?: { x: number; y: number };
  showEditOverlay = false;
  selectedOverlayClassName = "";
  private handleContextMenu = (event: MouseEvent) => {
    if (!this.isEditModeActive()) {
      return;
    }
    event.preventDefault();
    const chart = this.activeChartInstance;
    if (!chart) {
      return;
    }
    const rectangleHit = this.hitTestRectangle(chart, event.offsetX);
    if (!rectangleHit) {
      this.clearActiveSelection();
      return;
    }
    const anchor = { x: event.offsetX, y: event.offsetY };
    this.editOverlayAnchor = anchor;
    this.setActiveRectangle(rectangleHit.id, anchor, true);
  };

  handleChartWrapperContextMenu(event: MouseEvent) {
    if (this.isEditModeActive()) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  handleEditDialogContextMenu(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
  }
  errorMessage: string | null = null;
  latestValue: number | null = null;

  private lineChartInstance?: Chart<"line" | "bar", Point[], string>;
  private barChartInstance?: Chart<"line" | "bar", Point[], string>;
  private resizeObserver?: ResizeObserver;
  private mounted = false;
  startControlValue = "";
  endControlValue = "";
  startDate?: string;
  endDate?: string;
  jumpDate = new Date().toISOString().slice(0, 10);
  private readonly hoverLinePlugin: Plugin<"line" | "bar"> = this.createHoverLinePlugin();
  private panStartValue?: number;
  private isPanDragging = false;
  private panRange?: { start: number; end: number };
  private readonly panRectanglePlugin: Plugin<"line" | "bar"> = this.createPanRectanglePlugin();
  private activeChartInstance?: Chart<"line" | "bar">;
  private pointerBoundCanvas?: HTMLCanvasElement;
  private aggregatedEntries: RangeBucket[] = [];
  private isFetchingOlder = false;
  private isFetchingNewer = false;
  private maintainedXBounds?: { min?: number; max?: number };
  private themeSubscription?: Subscription;
  private rangeSubscription?: Subscription;
  private selectedDeviceSubscription?: Subscription;
  private selectedDeviceId?: number;
  get isBusy(): boolean {
    return this.isLoading || this.isFetchingOlder || this.isFetchingNewer;
  }

  get activeRectangle(): ChartRectangle | undefined {
    return this.rectangles.find((rect) => rect.id === this.activeRectangleId);
  }

  private toChartRectangle(entity: TelemetryRectangleEntity): ChartRectangle {
    return {
      id: entity.id,
      start: new Date(entity.start).getTime(),
      end: new Date(entity.end).getTime(),
      className: entity.className ?? undefined,
      color: entity.color ?? undefined,
      deviceId: entity.deviceId,
    };
  }

  private loadPersistedRectangles() {
    const deviceId = this.selectedDeviceId;
    if (!deviceId) {
      this.rectangles = [];
      this.availableClasses = [];
      return;
    }
    this.rectangleService.list(deviceId).subscribe({
      next: (response) => {
    this.rectangles = response.data.map((entry) =>
          this.toChartRectangle(entry)
        );
        this.syncAvailableClassesFromRectangles();
        this.redrawActiveChart();
      },
      error: () => {
        this.rectangles = [];
        this.availableClasses = [];
      },
    });
  }

  private syncAvailableClassesFromRectangles() {
    this.availableClasses = this.buildClassMap(this.availableClasses);
  }

  private buildClassMap(baseClasses: ChartRectangleClass[]): ChartRectangleClass[] {
    const map = new Map<string, ChartRectangleClass>();
    for (const cls of baseClasses) {
      const normalizedName = cls.name.trim();
      if (!normalizedName) {
        continue;
      }
      map.set(normalizedName.toLowerCase(), {
        ...cls,
        name: normalizedName,
      });
    }
    for (const rectangle of this.rectangles) {
      if (!rectangle.className || !rectangle.color) {
        continue;
      }
      const normalizedName = rectangle.className.trim();
      if (!normalizedName) {
        continue;
      }
      const key = normalizedName.toLowerCase();
      if (map.has(key)) {
        continue;
      }
      map.set(key, {
        name: normalizedName,
        color: rectangle.color,
      });
    }
    return Array.from(map.values());
  }

  private normalizeClassName(name?: string): string | undefined {
    const trimmed = name?.trim();
    return trimmed ? trimmed : undefined;
  }

  getRectangleCountForClass(cls: ChartRectangleClass): number {
    const normalized = this.normalizeClassName(cls.name);
    if (!normalized) {
      return 0;
    }
    const key = normalized.toLowerCase();
    return this.rectangles.filter(
      (rect) => this.normalizeClassName(rect.className)?.toLowerCase() === key
    ).length;
  }

  private applyServerRectangle(entity: TelemetryRectangleEntity) {
    const chartRect = this.toChartRectangle(entity);
    this.rectangles = this.rectangles.map((rect) =>
      rect.id === chartRect.id ? chartRect : rect
    );
    this.syncAvailableClassesFromRectangles();
    if (this.activeRectangleId === chartRect.id) {
      this.selectedOverlayClassName = chartRect.className ?? "";
    }
  }

  private redrawActiveChart() {
    const chart = this.activeChartInstance;
    if (!chart) {
      return;
    }
    const canvas = chart.canvas;
    if (!canvas || !canvas.ownerDocument) {
      return;
    }
    chart.draw();
  }

  private syncRectangleWithServer(rectangle: ChartRectangle) {
    if (!rectangle.id || !this.selectedDeviceId) {
      return null;
    }
    const payload = {
      start: new Date(rectangle.start).toISOString(),
      end: new Date(rectangle.end).toISOString(),
      className: rectangle.className,
      color: rectangle.color,
    };
    return this.rectangleService.update(rectangle.id, payload);
  }

  private loadLabelTypes() {
    this.rectangleTypeService.list().subscribe({
      next: (response) => {
        const types = response.data ?? [];
        const classes = types.map((type) => ({
          id: type.id,
          name: type.name,
          color: type.color,
        }));
        this.availableClasses = this.buildClassMap(classes);
      },
      error: () => {
        this.availableClasses = this.buildClassMap(this.availableClasses);
      },
    });
  }

  startEditingClass(cls: ChartRectangleClass) {
    if (!cls.id) {
      return;
    }
    this.editingClassId = cls.id;
    this.classFormName = cls.name;
    this.classFormColor = cls.color;
    this.classFormError = null;
  }

  cancelClassEdit() {
    this.editingClassId = undefined;
    this.resetClassFormFields();
  }

  saveClassForm() {
    const trimmedName = this.classFormName.trim();
    const normalizedColor = this.classFormColor.trim();
    this.classFormError = null;
    if (!trimmedName) {
      this.classFormError = "Name is required";
      return;
    }
    if (!normalizedColor) {
      this.classFormError = "Color is required";
      return;
    }
    const conflicts = this.availableClasses.find(
      (entry) =>
        entry.name.toLowerCase() === trimmedName.toLowerCase() &&
        entry.id !== this.editingClassId
    );
    if (conflicts) {
      this.classFormError = "A class with this name already exists";
      return;
    }
    const request = this.editingClassId
      ? this.rectangleTypeService.update(this.editingClassId, {
          name: trimmedName,
          color: normalizedColor,
        })
      : this.rectangleTypeService.create({
          name: trimmedName,
          color: normalizedColor,
        });
    this.isSavingClassForm = true;
    request
      .pipe(finalize(() => (this.isSavingClassForm = false)))
      .subscribe({
        next: () => {
          this.loadLabelTypes();
          this.resetClassFormFields();
          this.editingClassId = undefined;
        },
        error: (error) => {
          console.error("Unable to save class", error);
          this.classFormError =
            error?.error?.error ?? "Unable to save class";
        },
      });
  }

  deleteClass(cls: ChartRectangleClass) {
    if (!cls.name) {
      return;
    }
    this.deletingClassName = cls.name;
    this.rectangleTypeService
      .delete(cls.name)
      .pipe(
        finalize(() => {
          if (this.deletingClassName === cls.name) {
            this.deletingClassName = undefined;
          }
        })
      )
      .subscribe({
        next: () => {
          this.loadLabelTypes();
          this.loadPersistedRectangles();
          if (this.editingClassId === cls.id) {
            this.cancelClassEdit();
          }
        },
        error: (error) => {
          console.error("Unable to delete class", error);
          this.classFormError =
            error?.error?.error ?? "Unable to delete class";
        },
      });
  }

  private resetClassFormFields() {
    this.classFormName = "";
    this.classFormColor = "#2563eb";
    this.classFormError = null;
  }

  private createPanRectanglePlugin(): Plugin<"line" | "bar"> {
    return {
      id: "panRectangle",
      afterDraw: (chart) => {
        if (!this.showInteractionLock) {
          return;
        }
        const ctx = chart.ctx;
        const chartArea = chart.chartArea;
        if (!ctx || !chartArea) {
          return;
        }

        const baseColor = this.getCssColor("--color-brand-500", this.accentColor);

        ctx.save();
        ctx.strokeStyle = baseColor;
        ctx.setLineDash([]);

        for (const rectangle of this.rectangles) {
          const rectRange = this.getRectangleFromRange(chart, rectangle);
          if (!rectRange) {
            continue;
          }
          const isActive = rectangle.id === this.activeRectangleId;
          const color = this.getRectangleColor(rectangle);
          ctx.fillStyle = this.withAlpha(color, isActive ? 0.28 : 0.14);
          ctx.lineWidth = isActive ? 2 : 1;
          ctx.strokeStyle = color;
          ctx.fillRect(rectRange.left, rectRange.top, rectRange.width, rectRange.height);
          ctx.strokeRect(rectRange.left, rectRange.top, rectRange.width, rectRange.height);
          if (isActive) {
            const handleHeight = 14;
            const handleWidth = 2;
            const handleTop = rectRange.top + 6;
            ctx.fillStyle = color;
            ctx.fillRect(rectRange.left - handleWidth, handleTop, handleWidth, handleHeight);
            ctx.fillRect(rectRange.left + rectRange.width, handleTop, handleWidth, handleHeight);
          }
        }
        ctx.restore();

        if (this.isEditModeActive() && this.panRange) {
          const dynamicRectangle = this.getRectangleFromRange(chart, this.panRange);
          if (dynamicRectangle) {
            ctx.save();
            ctx.fillStyle = "rgba(59, 130, 246, 0.18)";
            ctx.strokeStyle = baseColor;
            ctx.lineWidth = 1;
            ctx.setLineDash([6, 4]);
            ctx.fillRect(
              dynamicRectangle.left,
              dynamicRectangle.top,
              dynamicRectangle.width,
              dynamicRectangle.height
            );
            ctx.strokeRect(
              dynamicRectangle.left,
              dynamicRectangle.top,
              dynamicRectangle.width,
              dynamicRectangle.height
            );
            ctx.setLineDash([]);
            ctx.restore();
          }
        }
      },
    };
  }

  private resetPanIndicatorState() {
    this.panStartValue = undefined;
    this.isPanDragging = false;
    this.panRange = undefined;
  }

  private getXValueForPixel(
    chart: Chart<"line" | "bar">,
    pixel?: number
  ): number | undefined {
    if (pixel === undefined) {
      return undefined;
    }
    const xScale = chart.scales?.["x"] as {
      getValueForPixel?: (pixel: number) => number;
    } | undefined;
    if (!xScale || typeof xScale.getValueForPixel !== "function") {
      return undefined;
    }
    const value = xScale.getValueForPixel(pixel);
    if (typeof value !== "number" || Number.isNaN(value)) {
      return undefined;
    }
    return value;
  }

  private getRectangleFromRange(
    chart: Chart<"line" | "bar">,
    range?: { start: number; end: number }
  ): { left: number; width: number; top: number; height: number } | undefined {
    if (!range) {
      return undefined;
    }
    const chartArea = chart.chartArea;
    if (!chartArea) {
      return undefined;
    }
    const xScale = chart.scales?.["x"] as {
      getPixelForValue?: (value: number) => number;
    } | undefined;
    if (!xScale || typeof xScale.getPixelForValue !== "function") {
      return undefined;
    }
    const leftPx = xScale.getPixelForValue(range.start);
    const rightPx = xScale.getPixelForValue(range.end);
    if (!Number.isFinite(leftPx) || !Number.isFinite(rightPx)) {
      return undefined;
    }
    const boundedLeft = Math.max(chartArea.left, Math.min(leftPx, chartArea.right));
    const boundedRight = Math.max(chartArea.left, Math.min(rightPx, chartArea.right));
    const width = boundedRight - boundedLeft;
    if (width <= 0) {
      return undefined;
    }
    return {
      left: boundedLeft,
      width,
      top: chartArea.top,
      height: chartArea.bottom - chartArea.top,
    };
  }

  private getClassColor(className?: string): string | undefined {
    if (!className) {
      return undefined;
    }
    const match = this.availableClasses.find(
      (entry) => entry.name.toLowerCase() === className.toLowerCase()
    );
    return match?.color;
  }

  private withAlpha(color: string, alpha: number): string {
    const normalized = color.trim();
    if (normalized.startsWith("#")) {
      const hex = normalized.slice(1);
      const parsed = Number.parseInt(hex.length === 3 ? hex.replace(/./g, "$&$&") : hex, 16);
      const r = (parsed >> 16) & 255;
      const g = (parsed >> 8) & 255;
      const b = parsed & 255;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    const rgbMatch = normalized.match(/rgba?\(([^)]+)\)/);
    if (rgbMatch) {
      const parts = rgbMatch[1]
        .split(",")
        .map((part) => part.trim())
        .slice(0, 3)
        .map((value) => Number.parseInt(value, 10));
      if (parts.some((value) => Number.isNaN(value))) {
        return color;
      }
      const [r, g, b] = parts;
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return color;
  }

  private getRectangleColor(rectangle: ChartRectangle): string {
    return this.getClassColor(rectangle.className) ?? this.getCssColor("--color-brand-500", this.accentColor);
  }

  private hitTestRectangleEdge(
    chart: Chart<"line" | "bar">,
    pixel?: number
  ): { rectangle: ChartRectangle; side: "start" | "end" } | null {
    if (pixel === undefined) {
      return null;
    }
    for (const rectangle of this.rectangles) {
      const rectRange = this.getRectangleFromRange(chart, rectangle);
      if (!rectRange) {
        continue;
      }
      const left = rectRange.left;
      const right = rectRange.left + rectRange.width;
      if (Math.abs(pixel - left) <= this.resizeEdgeThreshold) {
        return { rectangle, side: "start" };
      }
      if (Math.abs(pixel - right) <= this.resizeEdgeThreshold) {
        return { rectangle, side: "end" };
      }
    }
    return null;
  }

  private hitTestRectangle(
    chart: Chart<"line" | "bar">,
    pixel?: number
  ): ChartRectangle | null {
    if (pixel === undefined) {
      return null;
    }
    for (const rectangle of this.rectangles) {
      const rectRange = this.getRectangleFromRange(chart, rectangle);
      if (!rectRange) {
        continue;
      }
      if (pixel >= rectRange.left && pixel <= rectRange.left + rectRange.width) {
        return rectangle;
      }
    }
    return null;
  }

  private updateRectangle(updated: ChartRectangle) {
    this.rectangles = this.rectangles.map((rect) =>
      rect.id === updated.id ? updated : rect
    );
    this.redrawActiveChart();
  }

  private removeRectangleFromList(id: string) {
    this.rectangles = this.rectangles.filter((rect) => rect.id !== id);
    if (this.activeRectangleId === id) {
      this.activeRectangleId = undefined;
    }
    this.clearResizeState();
    this.redrawActiveChart();
    this.updateEditOverlayPosition(this.activeRectangle);
    this.showEditOverlay = false;
  }

  private clearResizeState() {
    this.isResizingRectangle = false;
    this.activeResizeSide = null;
  }

  private updateEditOverlayPosition(
    rectangle?: ChartRectangle,
    anchor?: { x: number; y: number }
  ) {
    const chart = this.activeChartInstance;
    if (!this.showEditOverlay) {
      return;
    }
    if (!rectangle || !chart) {
      this.editOverlayPosition = { left: 16, top: 16 };
      return;
    }
    const rectRange = this.getRectangleFromRange(chart, rectangle);
    const chartArea = chart.chartArea;
    if (!rectRange || !chartArea) {
      this.editOverlayPosition = { left: 16, top: 16 };
      return;
    }
    const finalAnchor = anchor ?? this.editOverlayAnchor;
    const referenceX = finalAnchor?.x ?? rectRange.left + rectRange.width / 2;
    const desiredLeft = referenceX - this.editOverlayWidth / 2;
    const clampedLeft = Math.min(
      Math.max(chartArea.left + this.editOverlayMargin, desiredLeft),
      chartArea.right - this.editOverlayWidth - this.editOverlayMargin
    );
    const aboveTop = rectRange.top - this.editOverlayHeight - this.editOverlayMargin;
    const belowTop = rectRange.top + this.editOverlayMargin;
    const top =
      aboveTop >= chartArea.top + this.editOverlayMargin
        ? aboveTop
        : Math.min(belowTop, chartArea.bottom - this.editOverlayHeight - this.editOverlayMargin);
    this.editOverlayPosition = {
      left: Math.max(
        chartArea.left + this.editOverlayMargin,
        Math.min(clampedLeft, chartArea.right - this.editOverlayMargin)
      ),
      top: Math.max(
        chartArea.top + this.editOverlayMargin,
        Math.min(top, chartArea.bottom - this.editOverlayMargin)
      ),
    };
  }

  clearActiveSelection() {
    this.activeRectangleId = undefined;
    this.clearResizeState();
    this.redrawActiveChart();
    this.editOverlayAnchor = undefined;
    this.updateEditOverlayPosition();
    this.showEditOverlay = false;
    this.selectedOverlayClassName = "";
  }

  setActiveRectangle(id: string, anchor?: { x: number; y: number }, showOverlay = false) {
    if (this.activeRectangleId === id) {
      if (anchor) {
        this.editOverlayAnchor = anchor;
      }
      if (showOverlay) {
        this.showEditOverlay = true;
        this.updateEditOverlayPosition(this.activeRectangle, this.editOverlayAnchor);
      } else {
        this.showEditOverlay = false;
      }
      this.selectedOverlayClassName = this.activeRectangle?.className ?? "";
      return;
    }
    this.activeRectangleId = id;
    this.redrawActiveChart();
    if (anchor) {
      this.editOverlayAnchor = anchor;
    }
    this.showEditOverlay = showOverlay;
    this.selectedOverlayClassName = this.activeRectangle?.className ?? "";
    if (this.showEditOverlay) {
      this.updateEditOverlayPosition(this.activeRectangle, this.editOverlayAnchor);
    }
  }

  assignActiveRectangleClass(className: string) {
    const active = this.activeRectangle;
    if (!active) {
      return;
    }
    const normalized = className?.trim() || undefined;
    const targetClass = this.availableClasses.find(
      (entry) => entry.name === normalized
    );
    const updatedRect: ChartRectangle = {
      ...active,
      className: normalized,
      color: normalized ? targetClass?.color ?? undefined : undefined,
    };
    this.rectangles = this.rectangles.map((rect) =>
      rect.id === updatedRect.id ? updatedRect : rect
    );
    this.selectedOverlayClassName = normalized ?? "";
    this.redrawActiveChart();
    this.showEditOverlay = true;
    this.updateEditOverlayPosition(this.activeRectangle, this.editOverlayAnchor);
    const request = this.syncRectangleWithServer(updatedRect);
    if (request) {
      this.isSavingRectangleClassAssignment = true;
      request
        .pipe(finalize(() => (this.isSavingRectangleClassAssignment = false)))
        .subscribe({
          next: (response) => this.applyServerRectangle(response.data),
          error: () => {
            // keep local state
          },
        });
    }
  }


  deleteActiveRectangle() {
    const active = this.activeRectangle;
    if (!active) {
      return;
    }
    if (this.selectedDeviceId) {
      this.rectangleService.delete(active.id).subscribe({
        next: () => {
          this.removeRectangleFromList(active.id);
        },
      });
    } else {
      this.removeRectangleFromList(active.id);
    }
  }

  private handlePointerDown = (event: PointerEvent) => {
    if (!this.isEditModeActive()) {
      return;
    }
    const chart = this.activeChartInstance;
    if (!chart) {
      return;
    }
    const isSecondaryClick = event.button === 2;
    if (isSecondaryClick) {
      event.preventDefault();
    }
    const edgeHit = this.hitTestRectangleEdge(chart, event.offsetX);
    if (edgeHit) {
      const anchor = { x: event.offsetX, y: event.offsetY };
      this.editOverlayAnchor = anchor;
      this.setActiveRectangle(edgeHit.rectangle.id, anchor, isSecondaryClick);
      this.clearResizeState();
      this.isResizingRectangle = true;
      this.activeResizeSide = edgeHit.side;
      event.preventDefault();
      return;
    }

    const rectangleHit = this.hitTestRectangle(chart, event.offsetX);
    if (rectangleHit) {
      const anchor = { x: event.offsetX, y: event.offsetY };
      this.editOverlayAnchor = anchor;
      this.setActiveRectangle(rectangleHit.id, anchor, isSecondaryClick);
      event.preventDefault();
      return;
    }

    this.clearActiveSelection();

    if (event.button !== 0) {
      event.preventDefault();
      return;
    }

    const value = this.getXValueForPixel(chart, event.offsetX);
    if (value === undefined) {
      return;
    }
    this.panStartValue = value;
    this.isPanDragging = true;
    this.panRange = undefined;
    chart.draw();
    event.preventDefault();
  };

  private handlePointerMove = (event: PointerEvent) => {
    if (!this.isEditModeActive()) {
      return;
    }
    const chart = this.activeChartInstance;
    if (!chart) {
      return;
    }
    const edgeHit = this.hitTestRectangleEdge(chart, event.offsetX);
    chart.canvas.style.cursor = edgeHit ? "ew-resize" : "default";

    if (this.isResizingRectangle && this.activeResizeSide && this.activeRectangle) {
      const value = this.getXValueForPixel(chart, event.offsetX);
      if (value === undefined) {
        return;
      }
      const active = this.activeRectangle;
      const minWidth = this.minRectangleWidth;
      let newStart = active.start;
      let newEnd = active.end;
      if (this.activeResizeSide === "start") {
        newStart = Math.min(value, active.end - minWidth);
      } else {
        newEnd = Math.max(value, active.start + minWidth);
      }
      if (newEnd - newStart <= 0) {
        return;
      }
      this.updateRectangle({
        ...active,
        start: newStart,
        end: newEnd,
      });
      event.preventDefault();
      return;
    }

    if (!this.isPanDragging) {
      return;
    }
    const value = this.getXValueForPixel(chart, event.offsetX);
    if (
      value === undefined ||
      this.panStartValue === undefined ||
      value === this.panStartValue
    ) {
      return;
    }
    this.panRange = {
      start: Math.min(this.panStartValue, value),
      end: Math.max(this.panStartValue, value),
    };
    chart.draw();
    event.preventDefault();
  };

  private handlePointerEnd = (event: PointerEvent) => {
    if (this.isResizingRectangle) {
      if (this.activeRectangle) {
        const request = this.syncRectangleWithServer(this.activeRectangle);
        if (request) {
          request.subscribe({
            next: (response) => this.applyServerRectangle(response.data),
          });
        }
      }
      this.clearResizeState();
      event.preventDefault();
      return;
    }
    if (!this.isEditModeActive() || !this.isPanDragging) {
      return;
    }
    this.finalizePanRange({ x: event.offsetX, y: event.offsetY });
    this.isPanDragging = false;
    this.panStartValue = undefined;
    event.preventDefault();
  };

  private finalizePanRange(anchor?: { x: number; y: number }) {
    if (!this.panRange) {
      return;
    }
    this.clearResizeState();
    const width = this.panRange.end - this.panRange.start;
    if (width <= 0) {
      this.panRange = undefined;
      return;
    }
    const newRect: ChartRectangle = {
      id: `rect-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      start: this.panRange.start,
      end: this.panRange.end,
    };
    this.rectangles = [...this.rectangles, newRect];
    this.panRange = undefined;
    this.redrawActiveChart();
    if (this.selectedDeviceId) {
      this.rectangleService
        .create({
          deviceId: this.selectedDeviceId,
          start: new Date(newRect.start).toISOString(),
          end: new Date(newRect.end).toISOString(),
        })
        .subscribe({
          next: (response) => {
            const persisted = this.toChartRectangle(response.data);
            this.rectangles = [
              ...this.rectangles.filter((rect) => rect.id !== newRect.id),
              persisted,
            ];
            this.syncAvailableClassesFromRectangles();
            this.setActiveRectangle(persisted.id, anchor, true);
          },
          error: () => {
            this.setActiveRectangle(newRect.id, anchor, false);
          },
        });
      return;
    }
    this.setActiveRectangle(newRect.id, anchor, false);
  }

  isEditModeActive(): boolean {
    return this.showInteractionLock && this.isInteractionLocked;
  }

  private attachPointerHandlers(chart: Chart<"line" | "bar">) {
    if (this.pointerBoundCanvas === chart.canvas) {
      this.activeChartInstance = chart;
      return;
    }
    this.detachPointerHandlers();
    const canvas = chart.canvas;
    if (!canvas) {
      return;
    }
    this.activeChartInstance = chart;
    this.pointerBoundCanvas = canvas;
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", this.handlePointerDown);
    canvas.addEventListener("pointermove", this.handlePointerMove);
    canvas.addEventListener("pointerup", this.handlePointerEnd);
    canvas.addEventListener("pointerleave", this.handlePointerEnd);
    canvas.addEventListener("pointercancel", this.handlePointerEnd);
    canvas.addEventListener("contextmenu", this.handleContextMenu);
  }

  private detachPointerHandlers() {
    if (!this.pointerBoundCanvas) {
      this.activeChartInstance = undefined;
      return;
    }
    const canvas = this.pointerBoundCanvas;
    canvas.removeEventListener("pointerdown", this.handlePointerDown);
    canvas.removeEventListener("pointermove", this.handlePointerMove);
    canvas.removeEventListener("pointerup", this.handlePointerEnd);
    canvas.removeEventListener("pointerleave", this.handlePointerEnd);
    canvas.removeEventListener("pointercancel", this.handlePointerEnd);
    canvas.removeEventListener("contextmenu", this.handleContextMenu);
    this.pointerBoundCanvas = undefined;
    this.activeChartInstance = undefined;
  }

  constructor(
    private readonly themeService: ThemeService,
    private readonly rangeService: TelemetryRangeService,
    private readonly rectangleService: TelemetryRectangleService,
    private readonly rectangleTypeService: TelemetryRectangleTypeService,
    private readonly selectedDeviceService: SelectedDeviceService
  ) {}

  ngOnInit() {
    this.rangeSubscription = this.rangeService.range$.subscribe((range) => {
      this.handleRangeUpdate(range);
    });
    this.themeSubscription = this.themeService.theme$.subscribe(() => {
      if (this.seriesOrder.length) {
        this.renderChart();
      }
    });
    this.selectedDeviceSubscription = this.selectedDeviceService.deviceId$.subscribe((deviceId) => {
      this.selectedDeviceId = deviceId;
      this.loadPersistedRectangles();
    });
    this.loadLabelTypes();
  }

  ngAfterViewInit() {
    this.mounted = true;
    this.initResizeObserver();
  }

  ngOnChanges(changes: SimpleChanges) {
    const fetcherChange = changes["fetcher"];
    if (fetcherChange && !fetcherChange.firstChange) {
      this.loadData();
    }
    const reloadChange = changes["reloadToken"];
    if (reloadChange && !reloadChange.firstChange) {
      this.loadData();
      this.loadPersistedRectangles();
    }
  }

  resetZoom() {
    this.lineChartInstance?.resetZoom();
    this.barChartInstance?.resetZoom();
  }

  ngOnDestroy() {
    this.lineChartInstance?.destroy();
    this.barChartInstance?.destroy();
    this.lineChartInstance = undefined;
    this.barChartInstance = undefined;
    this.resizeObserver?.disconnect();
    this.themeSubscription?.unsubscribe();
    this.rangeSubscription?.unsubscribe();
    this.selectedDeviceSubscription?.unsubscribe();
    this.detachPointerHandlers();
    this.mounted = false;
  }

  onIntervalChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const value = Number(target.value);
    if (Number.isNaN(value)) {
      return;
    }
    this.selectedInterval = value;
    this.loadData();
  }

  setChartMode(mode: "line" | "bar") {
    if (this.selectedChartMode === mode) {
      return;
    }
    this.selectedChartMode = mode;
    setTimeout(() => this.renderChart());
  }

  getChipStyles(mode: "line" | "bar") {
    const isSelected = this.selectedChartMode === mode;
    const accent = "var(--color-brand-500)";
    return {
      backgroundColor: isSelected ? accent : "transparent",
      color: isSelected ? "#fff" : "var(--text-muted, #9ca3af)",
    };
  }

  onStartChange(value: string) {
    const iso = this.convertControlValueToIso(value);
    if (iso) {
      this.rangeService.updateStart(iso);
    }
  }

  onEndChange(value: string) {
    const iso = this.convertControlValueToIso(value);
    if (iso) {
      this.rangeService.updateEnd(iso);
    }
  }

  jumpToDate(dateValue?: string) {
    const candidate = (dateValue ?? this.jumpDate ?? "").trim();
    if (!candidate) {
      return;
    }
    const startOfDay = this.createStartOfDay(candidate);
    if (!startOfDay) {
      return;
    }
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1);
    this.rangeService.setRange(startOfDay.toISOString(), endOfDay.toISOString());
  }

  openJumpDatePicker(input: HTMLInputElement) {
    requestAnimationFrame(() => {
      input?.showPicker?.();
    });
  }

  private handleRangeUpdate(range: TelemetryTimeRange) {
    if (!range.start || !range.end) {
      return;
    }
    this.startControlValue = this.formatControlValue(new Date(range.start));
    this.endControlValue = this.formatControlValue(new Date(range.end));
    this.startDate = range.start;
    this.endDate = range.end;
    this.jumpDate = this.formatDateInput(range.start);
    this.loadData();
  }

  private loadData() {
    if (!this.fetcher) {
      return;
    }
    if (!this.startDate || !this.endDate) {
      return;
    }
    this.maintainedXBounds = undefined;
    const query: TelemetryQuery = {
      interval: this.selectedInterval,
      start: this.startDate,
      end: this.endDate,
    };
    this.isLoading = true;
    this.errorMessage = null;
    this.fetcher(query).subscribe({
      next: (response) => {
        const entries = response.data ?? [];
        this.isLoading = false;
        this.replaceEntries(entries);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.message ?? "Unable to load data";
        this.seriesOrder = [];
        this.seriesData = {};
        this.seriesVisibility = {};
        this.chartLabels = [];
        this.latestValue = null;
        this.lineChartInstance?.destroy();
        this.barChartInstance?.destroy();
        this.aggregatedEntries = [];
      },
    });
  }

  clearAutoClass(cls: ChartRectangleClass) {
    const rawName = cls.name?.trim();
    if (!rawName) {
      return;
    }
    this.autoDeletingClassName = rawName;
    const requests: Observable<{ data: TelemetryRectangleEntity }>[] = [];
    for (const rect of this.rectangles) {
      if (rect.className?.trim().toLowerCase() !== rawName.toLowerCase()) {
        continue;
      }
      const updatedRect: ChartRectangle = {
        ...rect,
        className: undefined,
        color: undefined,
      };
      this.rectangles = this.rectangles.map((entry) =>
        entry.id === updatedRect.id ? updatedRect : entry
      );
      const request = this.syncRectangleWithServer(updatedRect);
      if (request) {
        requests.push(request);
      }
    }
    this.availableClasses = this.availableClasses.filter((entry) => entry !== cls);

    if (!requests.length) {
      this.autoDeletingClassName = undefined;
      return;
    }

    this.autoClearPending = requests.length;
    requests.forEach((request) => {
      request
        .pipe(finalize(() => this.finishAutoClear()))
        .subscribe({
          next: (response) => this.applyServerRectangle(response.data),
          error: () => {
            // best-effort
          },
        });
    });
  }

  private finishAutoClear() {
    this.autoClearPending = Math.max(0, this.autoClearPending - 1);
    if (this.autoClearPending === 0) {
      this.autoDeletingClassName = undefined;
    }
  }

  private updateSeries(entries: RangeBucket[]) {
    const extractor = this.valueExtractor ?? this.defaultExtractor;
    const defaultName = this.title?.trim() ? this.title : "Metric";
    const seriesCollection = entries.map((entry) => {
      const multi = this.multiSeriesExtractor?.(entry);
      if (multi && Object.keys(multi).length) {
        return multi;
      }
      return { [defaultName]: extractor(entry) };
    });

    const names = Array.from(
      new Set(seriesCollection.flatMap((seriesEntry) => Object.keys(seriesEntry)))
    );

    const dataStore: Record<string, number[]> = {};
    names.forEach((name) => {
      const rawValues = seriesCollection.map((seriesEntry) =>
        this.ensureNumeric(seriesEntry[name])
      );
      dataStore[name] = this.normalizeSpikes(rawValues);
    });

    this.chartLabels = entries.map((entry) => this.formatTimestamp(entry.intervalStart));
    this.seriesOrder = names;
    this.seriesData = dataStore;




    console.log(entries[0])
    const timestampValues = entries.map((entry) => this.parseTimestamp(entry.intervalStart));
    this.seriesTimestamps = timestampValues;
    this.seriesVisibility = names.reduce<Record<string, boolean>>((acc, name) => {
      acc[name] = this.seriesVisibility[name] ?? true;
      return acc;
    }, {});

    if (names.length && seriesCollection.length) {
      const latestEntry = seriesCollection[seriesCollection.length - 1];
      this.latestValue = this.ensureNumeric(latestEntry[names[0]]);
    } else {
      this.latestValue = null;
    }

    this.renderChart();
  }

  private replaceEntries(entries: RangeBucket[]) {
    this.aggregatedEntries = this.normalizeEntries(entries);
    this.updateSeries(this.aggregatedEntries);
  }

  private mergeEntries(entries: RangeBucket[]) {
    if (!entries.length) {
      return;
    }
    this.aggregatedEntries = this.normalizeEntries([
      ...this.aggregatedEntries,
      ...entries,
    ]);
    this.updateSeries(this.aggregatedEntries);
  }

  private normalizeEntries(entries: RangeBucket[]): RangeBucket[] {
    const sortedEntries = [...entries].sort((a, b) => {
      const aTime = this.parseTimestamp(a.intervalStart);
      const bTime = this.parseTimestamp(b.intervalStart);
      return aTime - bTime;
    });

    const seenTimestamps = new Set<string>();
    const result: RangeBucket[] = [];
    for (const entry of sortedEntries) {
      const key = entry.intervalStart ?? entry.timestamp ?? "";
      if (key && seenTimestamps.has(key)) {
        continue;
      }
      if (key) {
        seenTimestamps.add(key);
      }
      result.push(entry);
    }
    return result;
  }

  private loadMoreBefore(extraScrolledMs: number, earliestTimestamp: number) {
    if (!this.fetcher || this.isFetchingOlder || extraScrolledMs <= 0) {
      return;
    }

    const fetchDuration = extraScrolledMs * 2;
    const endTimestamp = Math.max(0, earliestTimestamp - 1);
    const startTimestamp = Math.max(0, earliestTimestamp - fetchDuration);
    if (startTimestamp >= endTimestamp) {
      return;
    }

    this.isFetchingOlder = true;
    const query: TelemetryQuery = {
      interval: this.selectedInterval,
      start: new Date(startTimestamp).toISOString(),
      end: new Date(endTimestamp).toISOString(),
    };

    const subscription = this.fetcher(query).subscribe({
      next: (response) => {
        const entries = response.data ?? [];
        this.mergeEntries(entries);
      },
      error: () => {
        // Keep previous data when older page fails
      },
    });
    subscription.add(() => {
      this.isFetchingOlder = false;
    });
  }

  private loadMoreAfter(extraScrolledMs: number, latestTimestamp: number) {
    if (!this.fetcher || this.isFetchingNewer || extraScrolledMs <= 0) {
      return;
    }

    const fetchDuration = extraScrolledMs * 2;
    const startTimestamp = latestTimestamp + 1;
    const endTimestamp = latestTimestamp + fetchDuration;
    if (endTimestamp <= startTimestamp) {
      return;
    }

    this.isFetchingNewer = true;
    const query: TelemetryQuery = {
      interval: this.selectedInterval,
      start: new Date(startTimestamp).toISOString(),
      end: new Date(endTimestamp).toISOString(),
    };

    const subscription = this.fetcher(query).subscribe({
      next: (response) => {
        const entries = response.data ?? [];
        this.mergeEntries(entries);
      },
      error: () => {
        // Keep previous data when newer page fails
      },
    });
    subscription.add(() => {
      this.isFetchingNewer = false;
    });
  }

  private handleChartPan(chart?: Chart<"line" | "bar">) {
    const xScale = chart?.scales?.["x"] as { min?: number; max?: number } | undefined;
    const visibleStart = xScale?.min;
    const visibleEnd = xScale?.max;
    const earliestTimestamp = this.seriesTimestamps[0];
    const latestTimestamp = this.seriesTimestamps[this.seriesTimestamps.length - 1];
    if (visibleStart === undefined || visibleEnd === undefined) {
      return;
    }
    this.maintainedXBounds = { min: visibleStart, max: visibleEnd };

    if (earliestTimestamp !== undefined && earliestTimestamp !== null) {
      const extraScrolledLeft = earliestTimestamp - visibleStart;
      if (extraScrolledLeft > 0) {
        this.loadMoreBefore(extraScrolledLeft, earliestTimestamp);
      }
    }

    if (latestTimestamp !== undefined && latestTimestamp !== null) {
      const extraScrolledRight = visibleEnd - latestTimestamp;
      if (extraScrolledRight > 0) {
        this.loadMoreAfter(extraScrolledRight, latestTimestamp);
      }
    }
  }

  private createHoverLinePlugin(): Plugin<"line" | "bar"> {
    const state = new WeakMap<Chart<"line" | "bar">, { y?: number }>();
    return {
      id: "hoverBinaryLevel",
      afterEvent: (chart, args) => {
        const event = args.event;
        if (!event) {
          return;
        }
        if (event.type === "mouseout") {
          state.set(chart, { y: undefined });
          chart.draw();
          return;
        }
        if (event.type !== "mousemove") {
          return;
        }
        const chartArea = chart.chartArea;
        const yPixel = event.y;
        if (chartArea && typeof yPixel === "number") {
          const boundedY = Math.max(
            chartArea.top,
            Math.min(chartArea.bottom, yPixel)
          );
          state.set(chart, { y: boundedY });
          chart.draw();
        }
      },
      afterDraw: (chart) => {
        const entry = state.get(chart);
        if (!entry?.y) {
          return;
        }
        const ctx = chart.ctx;
        const chartArea = chart.chartArea;
        if (!chartArea) {
          return;
        }
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = this.getAccentColorValue();
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.moveTo(chartArea.left, entry.y);
        ctx.lineTo(chartArea.right, entry.y);
        ctx.stroke();
        ctx.setLineDash([]);

        const yScale = chart.scales?.["y"] as { getValueForPixel?: (pixel: number) => unknown } | undefined;
        const levelValue =
          yScale && typeof yScale.getValueForPixel === "function"
            ? yScale.getValueForPixel(entry.y)
            : undefined;
        const label = this.formatHoverLevelLabel(levelValue);
        if (label) {
          const padding = 6;
          const fontSize = 12;
          ctx.font = `${fontSize}px Inter, sans-serif`;
          ctx.textBaseline = "middle";
          const textWidth = ctx.measureText(label).width;
          const boxWidth = textWidth + padding * 2;
          const boxHeight = fontSize + padding;
          const boxX = chartArea.right - boxWidth - 4;
          const boxY = entry.y - boxHeight / 2;

          ctx.fillStyle = this.getHoverBoxBackground();
          ctx.strokeStyle = this.getCssColor("--text-muted", "#9ca3af");
          ctx.lineWidth = 1;
          ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
          ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

          ctx.fillStyle = this.getHoverTextColor();
          ctx.fillText(label, boxX + padding, entry.y);
        }

        ctx.restore();
      },
    };
  }

  private getHoverBoxBackground(): string {
    if (this.isDarkThemeActive()) {
      return this.getCssColor("--card-bg-dark", "#0f172a");
    }
    return this.getCssColor("--card-bg", "#fff");
  }

  private isDarkThemeActive(): boolean {
    return document.documentElement.classList.contains("dark");
  }

  private getHoverTextColor(): string {
    if (this.isDarkThemeActive()) {
      return this.getCssColor("--text-dark", "#e2e8f0");
    }
    return this.getCssColor("--text-default", "#111");
  }

  private formatHoverLevelLabel(value: unknown): string {
    if (value === undefined || value === null) {
      return "";
    }
    const raw = typeof value === "number" ? value.toFixed(2) : String(value);
    return this.unit ? `${raw} ${this.unit}` : raw;
  }

  private ensureNumeric(value: number | null | undefined): number {
    if (typeof value === "number") {
      return value;
    }
    const parsed = Number(value ?? 0);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
      return timestamp;
    }
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  private parseTimestamp(value?: string): number {
    if (!value) {
      return 0;
    }
    const parsed = new Date(value).getTime();
    if (Number.isNaN(parsed)) {
      return 0;
    }
    return parsed;
  }

  formatTooltipDatetime(timestamp?: number | null): string {
    if (timestamp === undefined || timestamp === null) {
      return "";
    }
    const date = new Date(timestamp);
    return date.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  private formatTooltipLabel(item: TooltipItem<"line" | "bar">): string {
    const labelPrefix = item.dataset.label ? `${item.dataset.label}: ` : "";
    const value = (item.parsed as Point)?.y ?? item.raw ?? 0;
    const formatted = typeof value === "number" ? value.toFixed(2) : String(value);
    const unitSuffix = this.unit ? ` ${this.unit}` : "";
    return `${labelPrefix}${formatted}${unitSuffix}`;
  }

  private formatYAxisLabel(value: string | number): string {
    if (value === undefined || value === null) {
      return "";
    }
    const numericValue = typeof value === "number" ? value : Number(value);
    if (Number.isNaN(numericValue)) {
      return String(value);
    }
    const formatted = numericValue.toFixed(2);
    const suffix = this.unit ? ` ${this.unit}` : "";
    return `${formatted}${suffix}`;
  }

  get latestDisplayLabel(): string {
    if (this.latestValue == null) {
      return "—";
    }
    return this.unit ? `${this.latestValue} ${this.unit}` : `${this.latestValue}`;
  }

  toggleInteractionLock() {
    this.isInteractionLocked = !this.isInteractionLocked;
    this.resetPanIndicatorState();
    this.renderChart();
  }

  toggleSeries(seriesName: string) {
    const currentlyVisible = this.seriesVisibility[seriesName] ?? true;
    this.seriesVisibility = {
      ...this.seriesVisibility,
      [seriesName]: !currentlyVisible,
    };
    this.renderChart();
  }

  private renderChart() {
    if (!this.mounted) {
      return;
    }
    const wrapperElement = this.chartWrapper?.nativeElement;
    if (!wrapperElement?.isConnected) {
      return;
    }
    if (!this.seriesOrder.length) {
      this.lineChartInstance?.destroy();
      this.barChartInstance?.destroy();
      return;
    }

    const palette = this.getPaletteColors();
    const isLine = this.selectedChartMode === "line";
    const lineBorderWidth = 1.6;
    const lineBackgroundOpacity = 0.15;
    const interactionEnabled = !this.isInteractionLocked;
    const datasets: ChartDataset<"line" | "bar", Point[]>[] =
      this.seriesOrder.map((seriesName, index) => {
        const visibility = this.seriesVisibility[seriesName] ?? true;
        const values = this.seriesData[seriesName] ?? [];
        const points: Point[] = values.map((value, idx) => ({
          x: this.seriesTimestamps[idx] ?? 0,
          y: value,
        }));
        const seriesColor = this.getSeriesColor(seriesName, index, palette);
        return {
          label: seriesName,
          data: points,
          borderColor: seriesColor,
          backgroundColor: this.getBackgroundColor(
            seriesColor,
            isLine ? lineBackgroundOpacity : 0.8
          ),
          borderWidth: isLine ? lineBorderWidth : 2,
          tension: 0.4,
          pointRadius: isLine ? 0 : 3,
          fill: isLine,
          hidden: !visibility,
          parsing: false,
        };
      });

    if (!datasets.length) {
      this.lineChartInstance?.destroy();
      this.barChartInstance?.destroy();
      this.lineChartInstance = undefined;
      this.barChartInstance = undefined;
      this.maintainedXBounds = undefined;
      return;
    }
    const baseOptions: ChartOptions<"line" | "bar"> = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 600,
      },
      interaction: {
        mode: "index",
        intersect: false,
        },
      scales: {
        x: {
          type: "time",
          time: {
            tooltipFormat: "HH:mm",
            displayFormats: {
              minute: "HH:mm",
              hour: "HH:mm",
            },
          },
          ticks: {
            color: this.getCssColor("--text-muted", "#9ca3af"),
            maxRotation: 0,
          },
          grid: {
            display: false,
          },
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: this.getCssColor("--text-muted", "#9ca3af"),
            callback: (value: string | number) => this.formatYAxisLabel(value),
          },
          grid: {
            color: "rgba(255,255,255,0.05)",
          },
        },
      },
          plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          enabled: true,
          backgroundColor: this.getCssColor("--card-bg", "#fff"),
          titleColor: this.getCssColor("--text-default", "#111"),
          bodyColor: this.getCssColor("--text-muted", "#9ca3af"),
          mode: "index",
          intersect: false,
          callbacks: {
            title: (items) =>
              this.formatTooltipDatetime(
                (items?.[0]?.parsed as Point)?.["x"]
              ),
            label: (item) => this.formatTooltipLabel(item),
          },
        },
        zoom: {
          pan: {
            enabled: interactionEnabled,
            mode: "x",
            onPanComplete: (context) =>
              this.handleChartPan(context.chart as Chart<"line" | "bar">),
          },
          zoom: {
            wheel: {
              enabled: interactionEnabled,
            },
            pinch: {
              enabled: interactionEnabled,
            },
            drag: {
              enabled: interactionEnabled,
              modifierKey: "ctrl",
              borderColor: this.getCssColor("--color-brand-500", "#2563eb"),
              backgroundColor: this.withAlpha(
                this.getCssColor("--color-brand-500", "#2563eb"),
                0.18
              ),
            },
            mode: "x",
          },
        },
      },
    };
    this.applyBoundsToOptions(baseOptions, this.maintainedXBounds);

    const chartConfig: ChartConfiguration<"line" | "bar", Point[], string> = {
      type: isLine ? "line" : "bar",
      data: {
        datasets,
      },
      options: baseOptions,
      plugins: [this.hoverLinePlugin, this.panRectanglePlugin],
    };

    const targetCanvas = isLine ? this.lineChartCanvas?.nativeElement : this.barChartCanvas?.nativeElement;
    if (!targetCanvas) {
      return;
    }

    const context = targetCanvas.getContext("2d");
    if (!context) {
      return;
    }

    const existingChart = isLine ? this.lineChartInstance : this.barChartInstance;
    const targetType: "line" | "bar" = isLine ? "line" : "bar";

    if (isLine) {
      this.barChartInstance?.destroy();
      this.barChartInstance = undefined;
    } else {
      this.lineChartInstance?.destroy();
      this.lineChartInstance = undefined;
    }

    if (
      existingChart &&
      (existingChart.config as ChartConfiguration<"line" | "bar", Point[], string>).type ===
        targetType
    ) {
      existingChart.data.datasets = datasets;
      existingChart.options = baseOptions;
      existingChart.update();
      if (isLine) {
        this.lineChartInstance = existingChart;
        this.attachPointerHandlers(existingChart);
      } else {
        this.barChartInstance = existingChart;
        this.attachPointerHandlers(existingChart);
      }
      return;
    }

    const chartInstance = new Chart(context, chartConfig);
    if (isLine) {
      this.lineChartInstance = chartInstance;
      this.attachPointerHandlers(chartInstance);
    } else {
      this.barChartInstance = chartInstance;
      this.attachPointerHandlers(chartInstance);
    }
  }

  private getAccentColorValue(): string {
    return this.getCssColor("--color-brand-500", this.accentColor);
  }

  private applyBoundsToOptions(
    options: ChartOptions<"line" | "bar">,
    bounds?: { min?: number; max?: number }
  ) {
    if (!bounds) {
      return;
    }
    options.scales = options.scales ?? {};
    const scales = options.scales as Record<string, any>;
    const xScale = { ...(scales["x"] ?? {}) };
    if (bounds.min !== undefined && bounds.min !== null) {
      xScale.min = bounds.min;
    }
    if (bounds.max !== undefined && bounds.max !== null) {
      xScale.max = bounds.max;
    }
    scales["x"] = xScale;
    options.scales = scales;
  }

  private getPaletteColors(): string[] {
    const paletteVars = [
      "--color-brand-500",
      "--color-brand-600",
      "--color-brand-700",
      "--color-brand-400",
      "--color-brand-300",
    ];
    const colors = paletteVars
      .map((variable) => this.getCssColor(variable, ""))
      .filter((color) => Boolean(color));
    return colors.length ? colors : [this.getAccentColorValue()];
  }

  private getSeriesColor(seriesName: string, index: number, palette: string[]): string {
    const customColor = this.seriesColors?.[seriesName];
    if (customColor) {
      return customColor;
    }
    return palette[index % palette.length];
  }

  private getBackgroundColor(color: string, opacity: number): string {
    if (!color) {
      return "rgba(70, 86, 255, 0.5)";
    }
    const normalized = color.replace(/\s+/g, "");
    if (normalized.startsWith("#")) {
      const hex = normalized.slice(1);
      const parsed = parseInt(hex, 16);
      const r = (parsed >> 16) & 255;
      const g = (parsed >> 8) & 255;
      const b = parsed & 255;
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
    const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (rgbMatch) {
      const [, r, g, b] = rgbMatch.map(Number);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
    return color;
  }

  private initResizeObserver() {
    if (!this.chartWrapper || typeof ResizeObserver === "undefined") {
      return;
    }
    this.resizeObserver = new ResizeObserver(() => {
      this.renderChart();
    });
    this.resizeObserver.observe(this.chartWrapper.nativeElement);
  }

  private getCssColor(variable: string, fallback: string): string {
    const cssColor = String(
      getComputedStyle(document.documentElement).getPropertyValue(variable)
    ).trim();
    return cssColor || fallback;
  }

  private formatControlValue(date: Date): string {
    return date.toISOString().slice(0, 16);
  }

  private convertControlValueToIso(value?: string): string | undefined {
    return value ? new Date(value).toISOString() : undefined;
  }

  private formatDateInput(value?: string): string {
    if (!value) {
      return "";
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return "";
    }
    return parsed.toISOString().slice(0, 10);
  }

  private createStartOfDay(dateValue: string): Date | null {
    const candidate = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(candidate.getTime())) {
      return null;
    }
    return candidate;
  }

  getCardGradient(): string {
    const accent = this.getAccentColorValue() || "#465fff";
    const dark = this.isDarkThemeActive() ? "#0f172a" : "#fff";
    return `radial-gradient(circle at 10% 15%, ${accent}03, transparent 60%), linear-gradient(180deg, ${dark}, ${accent}01 65%)`;
  }

  private defaultExtractor(entry: RangeBucket): number {
    const fallbackKeys = ["average", "value", "total", "totalEnergy", "totalFlow"];
    for (const key of fallbackKeys) {
      const candidate = entry[key];
      if (candidate !== undefined && candidate !== null) {
        const numeric = typeof candidate === "number" ? candidate : Number(candidate);
        if (!Number.isNaN(numeric)) {
          return numeric;
        }
      }
    }
    return 0;
  }

  private normalizeSpikes(values: number[]): number[] {
    if (values.length < 3) {
      return values;
    }
    const result = [...values];
    for (let i = 1; i < values.length - 1; i++) {
      const prev = result[i - 1];
      const next = values[i + 1];
      if (prev === undefined || next === undefined) {
        continue;
      }
      const average = (prev + next) / 2;
      if (average > 0 && result[i] > average * 3) {
        result[i] = Number(average.toFixed(2));
      }
    }
    return result;
  }
}

