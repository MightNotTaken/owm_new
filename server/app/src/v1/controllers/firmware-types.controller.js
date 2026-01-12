"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listFirmwareTypes = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listFirmwareTypes = (0, range_helpers_1.createRangeController)(entities_1.FirmwareType, undefined, 'createdAt');
//# sourceMappingURL=firmware-types.controller.js.map