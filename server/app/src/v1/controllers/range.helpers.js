"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.toStringParam = exports.buildTimeCondition = exports.extractRange = exports.deviceIdFilter = exports.createRangeController = void 0;
var typeorm_1 = require("typeorm");
var data_source_1 = __importDefault(require("../../data-source"));
var toStringParam = function (value) {
    if (value === undefined) {
        return undefined;
    }
    if (Array.isArray(value)) {
        return toStringParam(value[0]);
    }
    if (typeof value === 'object') {
        return undefined;
    }
    return value;
};
exports.toStringParam = toStringParam;
var parseDateParam = function (value) {
    var param = toStringParam(value);
    if (!param) {
        return null;
    }
    var parsed = new Date(param);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};
var parseIntervalParam = function (value) {
    var param = toStringParam(value);
    if (!param) {
        return undefined;
    }
    var parsed = Number(param);
    if (Number.isNaN(parsed) || parsed <= 0) {
        return undefined;
    }
    return Math.max(1, Math.floor(parsed));
};
var parseLimitParam = function (value) {
    var param = toStringParam(value);
    if (!param) {
        return undefined;
    }
    var parsed = Number(param);
    if (Number.isNaN(parsed) || parsed <= 0) {
        return undefined;
    }
    return Math.floor(parsed);
};
var extractRange = function (req) {
    var rawStart = req.query.start;
    var rawEnd = req.query.end;
    var start = parseDateParam(rawStart);
    var end = parseDateParam(rawEnd);
    if (rawStart !== undefined && start === null) {
        return { error: 'start must be a valid ISO date' };
    }
    if (rawEnd !== undefined && end === null) {
        return { error: 'end must be a valid ISO date' };
    }
    if (start && end && start > end) {
        return { error: 'start must be before or equal to end' };
    }
    return { start: start !== null && start !== void 0 ? start : undefined, end: end !== null && end !== void 0 ? end : undefined };
};
exports.extractRange = extractRange;
var toDateValue = function (value) {
    if (value instanceof Date) {
        return value;
    }
    if (typeof value === 'string' || typeof value === 'number') {
        var parsed = new Date(value);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
};
var toNumericValue = function (value) {
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === 'string') {
        var parsed = Number(value);
        return Number.isNaN(parsed) || !Number.isFinite(parsed) ? null : parsed;
    }
    return null;
};
var aggregateRowsByInterval = function (rows, intervalMinutes, columns, timeField, mode, initialPrevLast, columnModes, columnPostProcessors) {
    var _a, _b, _c;
    if (timeField === void 0) { timeField = 'createdAt'; }
    if (mode === void 0) { mode = 'average'; }
    var intervalMs = intervalMinutes * 60 * 1000;
    console.log({ mode: mode });
    var bucketMap = new Map();
    for (var _i = 0, rows_1 = rows; _i < rows_1.length; _i++) {
        var row = rows_1[_i];
        var primaryTime = toDateValue(row[timeField]);
        var fallbackTime = timeField !== 'createdAt' ? toDateValue(row.createdAt) : null;
        var bucketTime = primaryTime !== null && primaryTime !== void 0 ? primaryTime : fallbackTime;
        if (!bucketTime) {
            continue;
        }
        var bucketStart = Math.floor(bucketTime.getTime() / intervalMs) * intervalMs;
        var bucket = ((_a = bucketMap.get(bucketStart)) !== null && _a !== void 0 ? _a : {
            sums: {},
            last: {},
            count: 0,
        });
        if (bucket.deviceId === undefined && typeof row.deviceId === 'number') {
            bucket.deviceId = row.deviceId;
        }
        for (var _d = 0, columns_1 = columns; _d < columns_1.length; _d++) {
            var column = columns_1[_d];
            var value = toNumericValue(row[column]);
            if (value === null) {
                continue;
            }
            var columnMode = (_b = columnModes === null || columnModes === void 0 ? void 0 : columnModes[column]) !== null && _b !== void 0 ? _b : mode;
            if (columnMode === 'average') {
                bucket.sums[column] = ((_c = bucket.sums[column]) !== null && _c !== void 0 ? _c : 0) + value;
            }
            else {
                bucket.last[column] = value;
            }
        }
        bucket.count += 1;
        bucketMap.set(bucketStart, bucket);
    }
    var buckets = Array.from(bucketMap.entries()).sort(function (a, b) { return a[0] - b[0]; });
    var prevLastByColumn = __assign({}, (initialPrevLast !== null && initialPrevLast !== void 0 ? initialPrevLast : {}));
    return buckets.map(function (_a) {
        var _b;
        var bucketStart = _a[0], bucket = _a[1];
        var roundedValue = function (value) { return Number(value.toFixed(2)); };
        var applyProcessor = function (column, value) {
            var processor = columnPostProcessors === null || columnPostProcessors === void 0 ? void 0 : columnPostProcessors[column];
            return processor ? processor(value) : value;
        };
        var aggregated = {
            intervalStart: new Date(bucketStart),
            intervalEnd: new Date(bucketStart + intervalMs),
            count: bucket.count,
        };
        if (bucket.deviceId !== undefined) {
            aggregated.deviceId = bucket.deviceId;
        }
        for (var _i = 0, columns_2 = columns; _i < columns_2.length; _i++) {
            var column = columns_2[_i];
            if (mode === 'average') {
                var sum = (_b = bucket.sums[column]) !== null && _b !== void 0 ? _b : 0;
                var computed = bucket.count > 0 ? roundedValue(sum / bucket.count) : 0;
                aggregated[column] = applyProcessor(column, computed);
                continue;
            }
            var last = bucket.last[column];
            if (last === undefined) {
                aggregated[column] = 0;
                continue;
            }
            var prevLast = prevLastByColumn[column];
            if (prevLast === undefined) {
                aggregated[column] = 0;
            }
            else {
                var rawDiff = last - prevLast;
                aggregated[column] = applyProcessor(column, roundedValue(rawDiff));
            }
            prevLastByColumn[column] = last;
        }
        return aggregated;
    });
};
var parseDeviceId = function (req) {
    var raw = toStringParam(req.query.deviceId);
    if (!raw) {
        return undefined;
    }
    var parsed = Number(raw);
    return Number.isNaN(parsed) ? undefined : parsed;
};
var deviceIdFilter = function (req) {
    var deviceId = parseDeviceId(req);
    if (deviceId === undefined) {
        return undefined;
    }
    return { deviceId: deviceId };
};
exports.deviceIdFilter = deviceIdFilter;
var buildTimeCondition = function (range, column) {
    var _a, _b, _c;
    if (column === void 0) { column = 'timestamp'; }
    if (range.start && range.end) {
        return _a = {}, _a[column] = (0, typeorm_1.Between)(range.start, range.end), _a;
    }
    if (range.start) {
        return _b = {}, _b[column] = (0, typeorm_1.MoreThanOrEqual)(range.start), _b;
    }
    if (range.end) {
        return _c = {}, _c[column] = (0, typeorm_1.LessThanOrEqual)(range.end), _c;
    }
    return {};
};
exports.buildTimeCondition = buildTimeCondition;
var createRangeController = function (entity, extraWhere, timeColumn, aggregationColumns, aggregationTimeColumn, aggregationMode, aggregationColumnModes, resolveAggregationMode, columnPostProcessors) {
    if (timeColumn === void 0) { timeColumn = 'timestamp'; }
    if (aggregationTimeColumn === void 0) { aggregationTimeColumn = 'timestamp'; }
    if (aggregationMode === void 0) { aggregationMode = 'average'; }
    return function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
        var range, repository, timeCondition, intervalMinutes, limit, shouldAggregate, aggregationCondition, extra, combinedWhere, orderClause, findOptions, shouldReverseForLatest, aggregationColumnsList, aggregationModeToUse, shouldSeedPrevious, initialPrevLast, priorWhere, priorRow, _i, aggregationColumnsList_1, column, value, data, orderedData, aggregated, error_1;
        var _a, _b;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    range = extractRange(req);
                    console.log("range", range);
                    if (range.error) {
                        return [2 /*return*/, res.status(400).json({ error: range.error })];
                    }
                    repository = data_source_1.default.getRepository(entity);
                    timeCondition = buildTimeCondition(range, timeColumn);
                    intervalMinutes = parseIntervalParam(req.query.interval);
                    limit = parseLimitParam(req.query.limit);
                    shouldAggregate = !!((aggregationColumns === null || aggregationColumns === void 0 ? void 0 : aggregationColumns.length) && intervalMinutes);
                    aggregationCondition = shouldAggregate
                        ? buildTimeCondition(range, aggregationTimeColumn)
                        : {};
                    extra = extraWhere === null || extraWhere === void 0 ? void 0 : extraWhere(req);
                    combinedWhere = __assign(__assign({}, extra), timeCondition);
                    if (shouldAggregate) {
                        Object.assign(combinedWhere, aggregationCondition);
                    }
                    orderClause = (_a = {}, _a[timeColumn] = 'ASC', _a);
                    findOptions = { order: orderClause };
                    if (Object.keys(combinedWhere).length) {
                        findOptions.where = combinedWhere;
                    }
                    shouldReverseForLatest = false;
                    if (limit) {
                        findOptions.take = limit;
                        orderClause[timeColumn] = 'DESC';
                        shouldReverseForLatest = true;
                    }
                    _d.label = 1;
                case 1:
                    _d.trys.push([1, 5, , 6]);
                    aggregationColumnsList = aggregationColumns !== null && aggregationColumns !== void 0 ? aggregationColumns : [];
                    aggregationModeToUse = (_c = resolveAggregationMode === null || resolveAggregationMode === void 0 ? void 0 : resolveAggregationMode(req)) !== null && _c !== void 0 ? _c : aggregationMode;
                    shouldSeedPrevious = shouldAggregate && aggregationModeToUse === 'difference' && range.start && aggregationColumnsList.length;
                    initialPrevLast = void 0;
                    if (!shouldSeedPrevious) return [3 /*break*/, 3];
                    priorWhere = __assign({}, (extra !== null && extra !== void 0 ? extra : {}));
                    priorWhere[aggregationTimeColumn] = (0, typeorm_1.LessThan)(range.start);
                    return [4 /*yield*/, repository.findOne({
                            where: priorWhere,
                            order: (_b = {}, _b[aggregationTimeColumn] = 'DESC', _b),
                        })];
                case 2:
                    priorRow = _d.sent();
                    if (priorRow) {
                        initialPrevLast = {};
                        for (_i = 0, aggregationColumnsList_1 = aggregationColumnsList; _i < aggregationColumnsList_1.length; _i++) {
                            column = aggregationColumnsList_1[_i];
                            value = toNumericValue(priorRow[column]);
                            if (value !== null) {
                                initialPrevLast[column] = value;
                            }
                        }
                    }
                    _d.label = 3;
                case 3: return [4 /*yield*/, repository.find(findOptions)];
                case 4:
                    data = _d.sent();
                    orderedData = shouldReverseForLatest ? data.reverse() : data;
                    console.log("data", data.length);
                    if (shouldAggregate) {
                        aggregated = aggregateRowsByInterval(orderedData, intervalMinutes, aggregationColumnsList, aggregationTimeColumn, aggregationModeToUse, initialPrevLast, aggregationColumnModes, columnPostProcessors);
                        return [2 /*return*/, res.json({ data: aggregated })];
                    }
                    return [2 /*return*/, res.json({ data: orderedData })];
                case 5:
                    error_1 = _d.sent();
                    console.error("controllers.range failed for ".concat(repository.metadata.name), error_1);
                    return [2 /*return*/, res.status(500).json({ error: 'unable to read records' })];
                case 6: return [2 /*return*/];
            }
        });
    }); };
};
exports.createRangeController = createRangeController;
//# sourceMappingURL=range.helpers.js.map