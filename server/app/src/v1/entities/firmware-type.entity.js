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
exports.FirmwareType = void 0;
var typeorm_1 = require("typeorm");
var firmware_entity_1 = require("./firmware.entity");
var FirmwareType = /** @class */ (function () {
    function FirmwareType() {
    }
    __decorate([
        (0, typeorm_1.PrimaryGeneratedColumn)(),
        __metadata("design:type", Number)
    ], FirmwareType.prototype, "id", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'varchar', length: 50, unique: true }),
        __metadata("design:type", String)
    ], FirmwareType.prototype, "name", void 0);
    __decorate([
        (0, typeorm_1.Column)({ type: 'text', nullable: true }),
        __metadata("design:type", String)
    ], FirmwareType.prototype, "description", void 0);
    __decorate([
        (0, typeorm_1.OneToMany)(function () { return firmware_entity_1.Firmware; }, function (firmware) { return firmware.firmwareType; }),
        __metadata("design:type", Array)
    ], FirmwareType.prototype, "firmwares", void 0);
    __decorate([
        (0, typeorm_1.CreateDateColumn)(),
        __metadata("design:type", Date)
    ], FirmwareType.prototype, "createdAt", void 0);
    __decorate([
        (0, typeorm_1.UpdateDateColumn)(),
        __metadata("design:type", Date)
    ], FirmwareType.prototype, "updatedAt", void 0);
    FirmwareType = __decorate([
        (0, typeorm_1.Entity)('firmware_types')
    ], FirmwareType);
    return FirmwareType;
}());
exports.FirmwareType = FirmwareType;
//# sourceMappingURL=firmware-type.entity.js.map