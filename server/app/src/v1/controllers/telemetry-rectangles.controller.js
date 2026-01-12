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
exports.deleteRectangle = exports.updateRectangle = exports.addRectangle = exports.listRectangles = void 0;
var entities_1 = require("../entities");
var data_source_1 = __importDefault(require("../../data-source"));
var rectangleRepository = function () { return data_source_1.default.getRepository(entities_1.TelemetryRectangle); };
var toDate = function (value) {
    if (!value) {
        return null;
    }
    var parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};
var parseDeviceId = function (req) {
    var raw = req.query.deviceId;
    if (typeof raw === 'string') {
        var parsed = Number(raw);
        if (!Number.isNaN(parsed)) {
            return parsed;
        }
    }
    return undefined;
};
var mapPayload = function (body) { return ({
    start: toDate(body.start),
    end: toDate(body.end),
    className: typeof body.className === 'string' ? body.className.trim() : undefined,
    color: typeof body.color === 'string' ? body.color.trim() : undefined,
    label: typeof body.label === 'string' ? body.label.trim() : undefined,
}); };
var listRectangles = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var where, deviceId, rectangles, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                where = {};
                deviceId = parseDeviceId(req);
                if (deviceId !== undefined) {
                    where.deviceId = deviceId;
                }
                _a.label = 1;
            case 1:
                _a.trys.push([1, 3, , 4]);
                return [4 /*yield*/, rectangleRepository().find({
                        where: where,
                        order: { start: 'ASC' },
                    })];
            case 2:
                rectangles = _a.sent();
                res.json({ data: rectangles });
                return [3 /*break*/, 4];
            case 3:
                error_1 = _a.sent();
                console.error('listRectangles failed', error_1);
                res.status(500).json({ error: 'Unable to fetch rectangles' });
                return [3 /*break*/, 4];
            case 4: return [2 /*return*/];
        }
    });
}); };
exports.listRectangles = listRectangles;
var addRectangle = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var deviceId, start, end, payload, rectangle, error_2;
    var _a, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                deviceId = ((_a = req.body) !== null && _a !== void 0 ? _a : {}).deviceId;
                start = toDate((_b = req.body) === null || _b === void 0 ? void 0 : _b.start);
                end = toDate((_c = req.body) === null || _c === void 0 ? void 0 : _c.end);
                if (typeof deviceId !== 'number' || Number.isNaN(deviceId)) {
                    return [2 /*return*/, res.status(400).json({ error: 'deviceId is required' })];
                }
                if (!start || !end) {
                    return [2 /*return*/, res.status(400).json({ error: 'start and end are required' })];
                }
                if (start > end) {
                    return [2 /*return*/, res.status(400).json({ error: 'start must be before end' })];
                }
                payload = mapPayload(req.body);
                _d.label = 1;
            case 1:
                _d.trys.push([1, 3, , 4]);
                rectangle = rectangleRepository().create(__assign({ deviceId: deviceId, start: start, end: end }, payload));
                return [4 /*yield*/, rectangleRepository().save(rectangle)];
            case 2:
                _d.sent();
                return [2 /*return*/, res.status(201).json({ data: rectangle })];
            case 3:
                error_2 = _d.sent();
                console.error('addRectangle failed', error_2);
                return [2 /*return*/, res.status(500).json({ error: 'Unable to save rectangle' })];
            case 4: return [2 /*return*/];
        }
    });
}); };
exports.addRectangle = addRectangle;
var updateRectangle = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var rectangle, payload, error_3;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, rectangleRepository().findOneBy({ id: req.params.id })];
            case 1:
                rectangle = _a.sent();
                if (!rectangle) {
                    return [2 /*return*/, res.status(404).json({ error: 'Rectangle not found' })];
                }
                payload = mapPayload(req.body);
                if (payload.start && payload.end && payload.start > payload.end) {
                    return [2 /*return*/, res.status(400).json({ error: 'start must be before end' })];
                }
                Object.assign(rectangle, payload);
                _a.label = 2;
            case 2:
                _a.trys.push([2, 4, , 5]);
                return [4 /*yield*/, rectangleRepository().save(rectangle)];
            case 3:
                _a.sent();
                return [2 /*return*/, res.json({ data: rectangle })];
            case 4:
                error_3 = _a.sent();
                console.error('updateRectangle failed', error_3);
                return [2 /*return*/, res.status(500).json({ error: 'Unable to update rectangle' })];
            case 5: return [2 /*return*/];
        }
    });
}); };
exports.updateRectangle = updateRectangle;
var deleteRectangle = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var result, error_4;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                return [4 /*yield*/, rectangleRepository().delete({ id: req.params.id })];
            case 1:
                result = _a.sent();
                if (!result.affected) {
                    return [2 /*return*/, res.status(404).json({ error: 'Rectangle not found' })];
                }
                return [2 /*return*/, res.status(204).send()];
            case 2:
                error_4 = _a.sent();
                console.error('deleteRectangle failed', error_4);
                return [2 /*return*/, res.status(500).json({ error: 'Unable to delete rectangle' })];
            case 3: return [2 /*return*/];
        }
    });
}); };
exports.deleteRectangle = deleteRectangle;
//# sourceMappingURL=telemetry-rectangles.controller.js.map