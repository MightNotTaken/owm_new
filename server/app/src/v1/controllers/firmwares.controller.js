"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listFirmwares = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listFirmwares = (0, range_helpers_1.createRangeController)(entities_1.Firmware, undefined, 'createdAt');
//# sourceMappingURL=firmwares.controller.js.map