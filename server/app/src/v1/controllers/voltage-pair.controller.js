"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listVoltagePairDifference = exports.listVoltagePair = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listVoltagePair = (0, range_helpers_1.createRangeController)(entities_1.VoltagePair, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'], 'timestamp');
exports.listVoltagePairDifference = (0, range_helpers_1.createRangeController)(entities_1.VoltagePair, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'average', 'max', 'min'], 'timestamp', 'difference');
//# sourceMappingURL=voltage-pair.controller.js.map