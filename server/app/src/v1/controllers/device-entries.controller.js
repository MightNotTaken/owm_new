"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listDeviceEntries = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listDeviceEntries = (0, range_helpers_1.createRangeController)(entities_1.DeviceEntry, range_helpers_1.deviceIdFilter, 'createdAt');
//# sourceMappingURL=device-entries.controller.js.map