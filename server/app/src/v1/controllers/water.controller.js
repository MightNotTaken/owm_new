"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listWaterDifference = exports.listWater = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
var waterColumns = [
    'firstTotalizer',
    'liveFlow',
    'secondTotalizer',
    'totalFlow',
    'averageFlow',
    'maxFlow',
];
var waterColumnModes = {
    firstTotalizer: 'difference',
    secondTotalizer: 'difference',
    totalFlow: 'difference',
    liveFlow: 'average',
    averageFlow: 'average',
    maxFlow: 'average',
};
var nonNegative = function (value) { return Math.max(0, value); };
var waterColumnPostProcessors = {
    liveFlow: nonNegative,
    averageFlow: nonNegative,
    maxFlow: nonNegative,
};
var resolveWaterAggregationMode = function (req) {
    return (0, range_helpers_1.toStringParam)(req.query.measure) === 'totalizer' ? 'difference' : 'average';
};
exports.listWater = (0, range_helpers_1.createRangeController)(entities_1.Water, range_helpers_1.deviceIdFilter, 'timestamp', waterColumns, 'timestamp', 'average', undefined, resolveWaterAggregationMode, waterColumnPostProcessors);
exports.listWaterDifference = (0, range_helpers_1.createRangeController)(entities_1.Water, range_helpers_1.deviceIdFilter, 'timestamp', waterColumns, 'timestamp', 'difference', waterColumnModes, undefined, waterColumnPostProcessors);
//# sourceMappingURL=water.controller.js.map