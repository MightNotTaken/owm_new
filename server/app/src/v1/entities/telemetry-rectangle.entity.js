"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryRectangle = void 0;
var typeorm_1 = require("typeorm");
var TelemetryRectangle = /** @class */ (function () {
    function TelemetryRectangle() {
    }
    __decorate([
        (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
        __metadata("design:type", String)
    ], TelemetryRectangle.prototype, "id", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'int' }),
        __metadata("design:type", Number)
    ], TelemetryRectangle.prototype, "deviceId", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'datetime' }),
        __metadata("design:type", Date)
    ], TelemetryRectangle.prototype, "start", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'datetime' }),
        __metadata("design:type", Date)
    ], TelemetryRectangle.prototype, "end", void 0);
    __decorate([
        (0, typeorm_1.Column)({ length: 64, nullable: true }),
        __metadata("design:type", String)
    ], TelemetryRectangle.prototype, "className", void 0);
    __decorate([
        (0, typeorm_1.Column)({ length: 32, nullable: true }),
        __metadata("design:type", String)
    ], TelemetryRectangle.prototype, "color", void 0);
    __decorate([
        (0, typeorm_1.Column)({ length: 128, nullable: true }),
        __metadata("design:type", String)
    ], TelemetryRectangle.prototype, "label", void 0);
    __decorate([
        (0, typeorm_1.CreateDateColumn)(),
        __metadata("design:type", Date)
    ], TelemetryRectangle.prototype, "createdAt", void 0);
    __decorate([
        (0, typeorm_1.UpdateDateColumn)(),
        __metadata("design:type", Date)
    ], TelemetryRectangle.prototype, "updatedAt", void 0);
    TelemetryRectangle = __decorate([
        (0, typeorm_1.Entity)({ name: 'telemetry_rectangles' })
    ], TelemetryRectangle);
    return TelemetryRectangle;
}());
exports.TelemetryRectangle = TelemetryRectangle;
//# sourceMappingURL=telemetry-rectangle.entity.js.map