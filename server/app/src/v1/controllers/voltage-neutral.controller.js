"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listVoltageNeutralDifference = exports.listVoltageNeutral = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listVoltageNeutral = (0, range_helpers_1.createRangeController)(entities_1.VoltageNeutral, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'], 'timestamp');
exports.listVoltageNeutralDifference = (0, range_helpers_1.createRangeController)(entities_1.VoltageNeutral, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'], 'timestamp', 'difference');
//# sourceMappingURL=voltage-neutral.controller.js.map