"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPowerDifference = exports.listPower = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listPower = (0, range_helpers_1.createRangeController)(entities_1.Power, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'total', 'average', 'max', 'min'], 'timestamp');
exports.listPowerDifference = (0, range_helpers_1.createRangeController)(entities_1.Power, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'total', 'average', 'max', 'min'], 'timestamp', 'difference');
//# sourceMappingURL=power.controller.js.map