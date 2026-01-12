"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listEnergyDifference = exports.listEnergy = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listEnergy = (0, range_helpers_1.createRangeController)(entities_1.Energy, range_helpers_1.deviceIdFilter, 'timestamp', ['totalEnergy'], 'timestamp', 'difference');
exports.listEnergyDifference = (0, range_helpers_1.createRangeController)(entities_1.Energy, range_helpers_1.deviceIdFilter, 'timestamp', ['totalEnergy'], 'timestamp', 'difference');
//# sourceMappingURL=energy.controller.js.map