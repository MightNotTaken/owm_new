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
exports.Device = void 0;
var typeorm_1 = require("typeorm");
var device_entry_entity_1 = require("./device-entry.entity");
var voltage_pair_entity_1 = require("./voltage-pair.entity");
var current_entity_1 = require("./current.entity");
var voltage_neutral_entity_1 = require("./voltage-neutral.entity");
var power_entity_1 = require("./power.entity");
var energy_entity_1 = require("./energy.entity");
var water_entity_1 = require("./water.entity");
var power_factor_entity_1 = require("./power-factor.entity");
var Device = /** @class */ (function () {
    function Device() {
    }
    __decorate([
        (0, typeorm_1.PrimaryGeneratedColumn)(),
        __metadata("design:type", Number)
    ], Device.prototype, "id", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 12, unique: true }),
        __metadata("design:type", String)
    ], Device.prototype, "mac", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
        __metadata("design:type", String)
    ], Device.prototype, "currentVersion", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
        __metadata("design:type", String)
    ], Device.prototype, "newVersion", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'datetime', default: function () { return "'2025-01-01 00:00:00'"; } }),
        __metadata("design:type", Date)
    ], Device.prototype, "lastAggregatedAt", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return device_entry_entity_1.DeviceEntry; }, function (entry) { return entry.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "entries", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return voltage_pair_entity_1.VoltagePair; }, function (voltagePair) { return voltagePair.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "voltagePairData", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return current_entity_1.Current; }, function (current) { return current.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "currentData", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return voltage_neutral_entity_1.VoltageNeutral; }, function (voltageNeutral) { return voltageNeutral.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "voltageNeutralData", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return power_entity_1.Power; }, function (power) { return power.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "powerData", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return energy_entity_1.Energy; }, function (energy) { return energy.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "energyData", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return water_entity_1.Water; }, function (water) { return water.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "waterData", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return power_factor_entity_1.PowerFactor; }, function (powerFactor) { return powerFactor.device; }, { cascade: true }),
        __metadata("design:type", Array)
    ], Device.prototype, "powerFactorData", void 0);
    __decorate([
        (0, typeorm_1.CreateDateColumn)(),
        __metadata("design:type", Date)
    ], Device.prototype, "createdAt", void 0);
    __decorate([
        (0, typeorm_1.UpdateDateColumn)(),
        __metadata("design:type", Date)
    ], Device.prototype, "updatedAt", void 0);
    Device = __decorate([
        (0, typeorm_1.Entity)('devices')
    ], Device);
    return Device;
}());
exports.Device = Device;
//# sourceMappingURL=device.entity.js.map