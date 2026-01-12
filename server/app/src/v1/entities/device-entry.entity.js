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
exports.DeviceEntry = void 0;
var typeorm_1 = require("typeorm");
var device_entity_1 = require("./device.entity");
var DeviceEntry = /** @class */ (function () {
    function DeviceEntry() {
    }
    __decorate([
        (0, typeorm_1.PrimaryGeneratedColumn)(),
        __metadata("design:type", Number)
    ], DeviceEntry.prototype, "id", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'json' }),
        __metadata("design:type", Array)
    ], DeviceEntry.prototype, "current", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'json' }),
        __metadata("design:type", Array)
    ], DeviceEntry.prototype, "voltage_pair", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'json' }),
        __metadata("design:type", Array)
    ], DeviceEntry.prototype, "voltage_neutral", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'json' }),
        __metadata("design:type", Array)
    ], DeviceEntry.prototype, "power", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
        __metadata("design:type", Number)
    ], DeviceEntry.prototype, "energy", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2 }),
        __metadata("design:type", Number)
    ], DeviceEntry.prototype, "power_factor", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
        __metadata("design:type", Number)
    ], DeviceEntry.prototype, "first_totalizer", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
        __metadata("design:type", Number)
    ], DeviceEntry.prototype, "live_flow", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 10, scale: 2 }),
        __metadata("design:type", Number)
    ], DeviceEntry.prototype, "second_totalizer", void 0);
    __decorate([
        (0, typeorm_1.ManyToOne)(function () { return device_entity_1.Device; }, function (device) { return device.entries; }, { onDelete: 'CASCADE' }),
        (0, typeorm_1.JoinColumn)({ name: 'deviceId' }),
        __metadata("design:type", device_entity_1.Device)
    ], DeviceEntry.prototype, "device", void 0);
    __decorate([
        (0, typeorm_1.Column)(),
        __metadata("design:type", Number)
    ], DeviceEntry.prototype, "deviceId", void 0);
    __decorate([
        (0, typeorm_1.CreateDateColumn)(),
        __metadata("design:type", Date)
    ], DeviceEntry.prototype, "createdAt", void 0);
    DeviceEntry = __decorate([
        (0, typeorm_1.Entity)('device_entries')
    ], DeviceEntry);
    return DeviceEntry;
}());
exports.DeviceEntry = DeviceEntry;
//# sourceMappingURL=device-entry.entity.js.map