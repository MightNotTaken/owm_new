"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listDevices = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listDevices = (0, range_helpers_1.createRangeController)(entities_1.Device, undefined, 'createdAt');
//# sourceMappingURL=devices.controller.js.map