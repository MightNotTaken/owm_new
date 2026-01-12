"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listPowerFactorDifference = exports.listPowerFactor = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listPowerFactor = (0, range_helpers_1.createRangeController)(entities_1.PowerFactor, range_helpers_1.deviceIdFilter, 'timestamp', ['powerFactor'], 'timestamp');
exports.listPowerFactorDifference = (0, range_helpers_1.createRangeController)(entities_1.PowerFactor, range_helpers_1.deviceIdFilter, 'timestamp', ['powerFactor'], 'timestamp', 'difference');
//# sourceMappingURL=power-factor.controller.js.map