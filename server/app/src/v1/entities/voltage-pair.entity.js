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
exports.VoltagePair = void 0;
var typeorm_1 = require("typeorm");
var device_entity_1 = require("./device.entity");
var VoltagePair = /** @class */ (function () {
    function VoltagePair() {
    }
    __decorate([
        (0, typeorm_1.PrimaryGeneratedColumn)(),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "id", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2 }),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "phase1", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2 }),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "phase2", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2 }),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "phase3", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2, nullable: true }),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "average", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2, nullable: true }),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "max", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'decimal', precision: 8, scale: 2, nullable: true }),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "min", void 0);
    __decorate([
        (0, typeorm_1.ManyToOne)(function () { return device_entity_1.Device; }, function (device) { return device.voltagePairData; }, { onDelete: 'CASCADE' }),
        (0, typeorm_1.JoinColumn)({ name: 'deviceId' }),
        __metadata("design:type", device_entity_1.Device)
    ], VoltagePair.prototype, "device", void 0);
    __decorate([
        (0, typeorm_1.Column)(),
        __metadata("design:type", Number)
    ], VoltagePair.prototype, "deviceId", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'datetime', default: null }),
        __metadata("design:type", Date)
    ], VoltagePair.prototype, "timestamp", void 0);
    __decorate([
        (0, typeorm_1.CreateDateColumn)(),
        __metadata("design:type", Date)
    ], VoltagePair.prototype, "createdAt", void 0);
    VoltagePair = __decorate([
        (0, typeorm_1.Entity)('voltage_pair_data')
    ], VoltagePair);
    return VoltagePair;
}());
exports.VoltagePair = VoltagePair;
//# sourceMappingURL=voltage-pair.entity.js.map