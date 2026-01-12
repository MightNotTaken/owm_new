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
jest.mock('../data-source', function () {
    return {
        __esModule: true,
        default: {
            initialize: jest.fn().mockResolvedValue(undefined),
            getRepository: jest.fn(),
        },
    };
});
var supertest_1 = __importDefault(require("supertest"));
var index_1 = __importDefault(require("../index"));
var data_source_1 = __importDefault(require("../data-source"));
var entities_1 = require("../v1/entities");
var mockedDataSource = data_source_1.default;
var createRepoMock = function (name) {
    if (name === void 0) { name = 'Repo'; }
    var find = jest.fn().mockResolvedValue([{ id: 1 }]);
    return { metadata: { name: name }, find: find };
};
beforeEach(function () {
    mockedDataSource.getRepository.mockReset();
});
describe('v1 range routes', function () {
    it('returns data when start/end are omitted', function () { return __awaiter(void 0, void 0, void 0, function () {
        var repo, response;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    repo = createRepoMock('devices');
                    mockedDataSource.getRepository.mockReturnValue(repo);
                    return [4 /*yield*/, (0, supertest_1.default)(index_1.default).get('/api/v1/devices')];
                case 1:
                    response = _a.sent();
                    expect(response.status).toBe(200);
                    expect(repo.find).toHaveBeenCalled();
                    return [2 /*return*/];
            }
        });
    }); });
    it('returns an error for invalid start values', function () { return __awaiter(void 0, void 0, void 0, function () {
        var repo, response;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    repo = createRepoMock('devices');
                    mockedDataSource.getRepository.mockReturnValue(repo);
                    return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .get('/api/v1/devices')
                            .query({ start: 'not-a-date' })];
                case 1:
                    response = _a.sent();
                    expect(response.status).toBe(400);
                    expect(response.body.error).toMatch(/start.*valid/);
                    expect(repo.find).not.toHaveBeenCalled();
                    return [2 /*return*/];
            }
        });
    }); });
    it('validates start must precede end when both provided', function () { return __awaiter(void 0, void 0, void 0, function () {
        var repo, response;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    repo = createRepoMock('devices');
                    mockedDataSource.getRepository.mockReturnValue(repo);
                    return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .get('/api/v1/devices')
                            .query({ start: '2025-02-02T00:00:00Z', end: '2025-02-01T00:00:00Z' })];
                case 1:
                    response = _a.sent();
                    expect(response.status).toBe(400);
                    expect(response.body.error).toMatch(/start must be before or equal to end/);
                    expect(repo.find).not.toHaveBeenCalled();
                    return [2 /*return*/];
            }
        });
    }); });
    it('filters by date range and deviceId where supported', function () { return __awaiter(void 0, void 0, void 0, function () {
        var repo, response;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    repo = createRepoMock('current');
                    mockedDataSource.getRepository.mockReturnValue(repo);
                    return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .get('/api/v1/current')
                            .query({ start: '2025-01-01T00:00:00Z', end: '2025-01-01T01:00:00Z', deviceId: '42' })];
                case 1:
                    response = _a.sent();
                    expect(response.status).toBe(200);
                    expect(repo.find).toHaveBeenCalledWith(expect.objectContaining({
                        where: expect.objectContaining({
                            deviceId: 42,
                        }),
                    }));
                    return [2 /*return*/];
            }
        });
    }); });
    it('returns data for firmware routes without deviceId', function () { return __awaiter(void 0, void 0, void 0, function () {
        var repo, response;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    repo = createRepoMock('firmwares');
                    mockedDataSource.getRepository.mockReturnValue(repo);
                    return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .get('/api/v1/firmwares')
                            .query({ start: '2025-02-01', end: '2025-02-02' })];
                case 1:
                    response = _a.sent();
                    expect(response.status).toBe(200);
                    expect(response.body).toEqual({ data: [{ id: 1 }] });
                    expect(repo.find).toHaveBeenCalled();
                    return [2 /*return*/];
            }
        });
    }); });
    it('fetches data from each resource and logs the payload', function () { return __awaiter(void 0, void 0, void 0, function () {
        var repo, routes, _i, routes_1, route, response;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    repo = createRepoMock('resource');
                    mockedDataSource.getRepository.mockImplementation(function () { return repo; });
                    routes = [
                        { path: '/api/v1/devices' },
                        { path: '/api/v1/device-entries', deviceId: '7' },
                        { path: '/api/v1/current', deviceId: '7' },
                        { path: '/api/v1/voltage-pair', deviceId: '7' },
                        { path: '/api/v1/voltage-neutral', deviceId: '7' },
                        { path: '/api/v1/power', deviceId: '7' },
                        { path: '/api/v1/energy', deviceId: '7' },
                        { path: '/api/v1/water', deviceId: '7' },
                        { path: '/api/v1/power-factor', deviceId: '7' },
                        { path: '/api/v1/firmwares' },
                        { path: '/api/v1/firmware-types' },
                    ];
                    _i = 0, routes_1 = routes;
                    _a.label = 1;
                case 1:
                    if (!(_i < routes_1.length)) return [3 /*break*/, 4];
                    route = routes_1[_i];
                    return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .get(route.path)
                            .query(__assign({ start: '2025-03-01T00:00:00Z', end: '2025-03-02T00:00:00Z' }, (route.deviceId ? { deviceId: route.deviceId } : {})))];
                case 2:
                    response = _a.sent();
                    expect(response.status).toBe(200);
                    expect(response.body).toEqual({ data: [{ id: 1 }] });
                    // eslint-disable-next-line no-console
                    console.log("[test] fetched ".concat(route.path, ":"), response.body);
                    _a.label = 3;
                case 3:
                    _i++;
                    return [3 /*break*/, 1];
                case 4: return [2 /*return*/];
            }
        });
    }); });
});
describe('device data loader', function () {
    it('returns aggregated records for a mac', function () { return __awaiter(void 0, void 0, void 0, function () {
        var deviceRepo, recordsRepo, response;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    deviceRepo = {
                        metadata: { name: 'Device' },
                        findOneBy: jest.fn().mockResolvedValue({ id: 99, mac: 'AA-BB-CC' }),
                    };
                    recordsRepo = createRepoMock('records');
                    mockedDataSource.getRepository.mockImplementation(function (entity) {
                        if (entity === entities_1.Device) {
                            return deviceRepo;
                        }
                        return recordsRepo;
                    });
                    return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .get('/api/v1/devices/AA-BB-CC/data')
                            .query({ start: '2025-04-01T00:00:00Z', end: '2025-04-02T00:00:00Z' })];
                case 1:
                    response = _a.sent();
                    expect(response.status).toBe(200);
                    expect(deviceRepo.findOneBy).toHaveBeenCalledWith({ mac: 'AA-BB-CC' });
                    expect(response.body.data.device.mac).toBe('AA-BB-CC');
                    expect(Array.isArray(response.body.data.records.firmwares)).toBe(true);
                    expect(recordsRepo.find).toHaveBeenCalled();
                    return [2 /*return*/];
            }
        });
    }); });
});
//# sourceMappingURL=routes.test.js.map