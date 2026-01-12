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
exports.Firmware = void 0;
var typeorm_1 = require("typeorm");
var firmware_type_entity_1 = require("./firmware-type.entity");
var Firmware = /** @class */ (function () {
    function Firmware() {
        this.isActive = true;
    }
    __decorate([
        (0, typeorm_1.PrimaryGeneratedColumn)(),
        __metadata("design:type", Number)
    ], Firmware.prototype, "id", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 20 }),
        __metadata("design:type", String)
    ], Firmware.prototype, "version", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
        __metadata("design:type", String)
    ], Firmware.prototype, "fileName", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
        __metadata("design:type", String)
    ], Firmware.prototype, "filePath", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'bigint' }),
        __metadata("design:type", Number)
    ], Firmware.prototype, "fileSize", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
        __metadata("design:type", String)
    ], Firmware.prototype, "mimeType", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'text', nullable: true }),
        __metadata("design:type", String)
    ], Firmware.prototype, "description", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'boolean', default: true }),
        __metadata("design:type", Boolean)
    ], Firmware.prototype, "isActive", void 0);
    __decorate([
        (0, typeorm_1.ManyToOne)(function () { return firmware_type_entity_1.FirmwareType; }, function (firmwareType) { return firmwareType.firmwares; }, { onDelete: 'CASCADE' }),
        (0, typeorm_1.JoinColumn)({ name: 'firmwareTypeId' }),
        __metadata("design:type", firmware_type_entity_1.FirmwareType)
    ], Firmware.prototype, "firmwareType", void 0);
    __decorate([
        (0, typeorm_1.Column)(),
        __metadata("design:type", Number)
    ], Firmware.prototype, "firmwareTypeId", void 0);
    __decorate([
        (0, typeorm_1.CreateDateColumn)(),
        __metadata("design:type", Date)
    ], Firmware.prototype, "createdAt", void 0);
    __decorate([
        (0, typeorm_1.UpdateDateColumn)(),
        __metadata("design:type", Date)
    ], Firmware.prototype, "updatedAt", void 0);
    Firmware = __decorate([
        (0, typeorm_1.Entity)('firmwares')
    ], Firmware);
    return Firmware;
}());
exports.Firmware = Firmware;
//# sourceMappingURL=firmware.entity.js.map