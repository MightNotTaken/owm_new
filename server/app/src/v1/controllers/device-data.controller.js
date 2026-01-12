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
exports.getDeviceDataByMac = void 0;
var data_source_1 = __importDefault(require("../../data-source"));
var entities_1 = require("../entities");
var range_helpers_1 = require("./range.helpers");
var entities = [
    { key: 'deviceEntries', entity: entities_1.DeviceEntry, timeColumn: 'createdAt' },
    { key: 'current', entity: entities_1.Current, timeColumn: 'timestamp' },
    { key: 'voltagePair', entity: entities_1.VoltagePair, timeColumn: 'timestamp' },
    { key: 'voltageNeutral', entity: entities_1.VoltageNeutral, timeColumn: 'timestamp' },
    { key: 'power', entity: entities_1.Power, timeColumn: 'timestamp' },
    { key: 'energy', entity: entities_1.Energy, timeColumn: 'timestamp' },
    { key: 'water', entity: entities_1.Water, timeColumn: 'timestamp' },
    { key: 'powerFactor', entity: entities_1.PowerFactor, timeColumn: 'timestamp' },
];
var getDeviceDataByMac = function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var range, deviceRepo, device, results, timestampCondition, createdAtCondition, hasTimestampFilter, hasCreatedAtFilter, _i, entities_2, _a, key, entity, timeColumn, repo, condition, hasFilter, where, orderClause, _b, _c, firmwareOptions, firmwareTypesOptions, _d, _e;
    var _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                range = (0, range_helpers_1.extractRange)(req);
                if (range.error) {
                    return [2 /*return*/, res.status(400).json({ error: range.error })];
                }
                deviceRepo = data_source_1.default.getRepository(entities_1.Device);
                return [4 /*yield*/, deviceRepo.findOneBy({ mac: req.params.mac })];
            case 1:
                device = _g.sent();
                if (!device) {
                    return [2 /*return*/, res.status(404).json({ error: 'device not found' })];
                }
                results = {};
                timestampCondition = (0, range_helpers_1.buildTimeCondition)(range, 'timestamp');
                createdAtCondition = (0, range_helpers_1.buildTimeCondition)(range);
                hasTimestampFilter = Object.keys(timestampCondition).length > 0;
                hasCreatedAtFilter = Object.keys(createdAtCondition).length > 0;
                _i = 0, entities_2 = entities;
                _g.label = 2;
            case 2:
                if (!(_i < entities_2.length)) return [3 /*break*/, 5];
                _a = entities_2[_i], key = _a.key, entity = _a.entity, timeColumn = _a.timeColumn;
                repo = data_source_1.default.getRepository(entity);
                condition = timeColumn === 'timestamp' ? timestampCondition : createdAtCondition;
                hasFilter = timeColumn === 'timestamp' ? hasTimestampFilter : hasCreatedAtFilter;
                where = hasFilter ? __assign({ deviceId: device.id }, condition) : { deviceId: device.id };
                orderClause = (_f = {}, _f[timeColumn] = 'ASC', _f);
                _b = results;
                _c = key;
                return [4 /*yield*/, repo.find({
                        where: where,
                        order: orderClause,
                    })];
            case 3:
                _b[_c] = _g.sent();
                _g.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5:
                firmwareOptions = { order: { createdAt: 'ASC' } };
                firmwareTypesOptions = { order: { createdAt: 'ASC' } };
                if (hasCreatedAtFilter) {
                    firmwareOptions.where = createdAtCondition;
                    firmwareTypesOptions.where = createdAtCondition;
                }
                _d = results;
                return [4 /*yield*/, data_source_1.default.getRepository(entities_1.Firmware).find(firmwareOptions)];
            case 6:
                _d.firmwares = _g.sent();
                _e = results;
                return [4 /*yield*/, data_source_1.default.getRepository(entities_1.FirmwareType).find(firmwareTypesOptions)];
            case 7:
                _e.firmwareTypes = _g.sent();
                return [2 /*return*/, res.json({
                        data: {
                            device: device,
                            records: results,
                        },
                    })];
        }
    });
}); };
exports.getDeviceDataByMac = getDeviceDataByMac;
//# sourceMappingURL=device-data.controller.js.map