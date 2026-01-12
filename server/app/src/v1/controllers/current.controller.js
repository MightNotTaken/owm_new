"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCurrentDifference = exports.listCurrent = void 0;
var range_helpers_1 = require("./range.helpers");
var entities_1 = require("../entities");
exports.listCurrent = (0, range_helpers_1.createRangeController)(entities_1.Current, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'average', 'max', 'min', 'total'], 'timestamp');
exports.listCurrentDifference = (0, range_helpers_1.createRangeController)(entities_1.Current, range_helpers_1.deviceIdFilter, 'timestamp', ['phase1', 'phase2', 'phase3', 'average', 'max', 'min', 'total'], 'timestamp', 'difference');
//# sourceMappingURL=current.controller.js.map