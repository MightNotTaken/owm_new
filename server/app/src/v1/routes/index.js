"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var current_route_1 = __importDefault(require("./current.route"));
var device_entries_route_1 = __importDefault(require("./device-entries.route"));
var devices_route_1 = __importDefault(require("./devices.route"));
var energy_route_1 = __importDefault(require("./energy.route"));
var firmwares_route_1 = __importDefault(require("./firmwares.route"));
var firmware_types_route_1 = __importDefault(require("./firmware-types.route"));
var power_route_1 = __importDefault(require("./power.route"));
var power_factor_route_1 = __importDefault(require("./power-factor.route"));
var telemetry_rectangles_route_1 = __importDefault(require("./telemetry-rectangles.route"));
var telemetry_rectangle_types_route_1 = __importDefault(require("./telemetry-rectangle-types.route"));
var voltage_neutral_route_1 = __importDefault(require("./voltage-neutral.route"));
var voltage_pair_route_1 = __importDefault(require("./voltage-pair.route"));
var water_route_1 = __importDefault(require("./water.route"));
var router = (0, express_1.Router)();
router.get('/', function (_req, res) {
    res.json({ status: 'dashboard v1 routes ready' });
});
router.use('/devices', devices_route_1.default);
router.use('/device-entries', device_entries_route_1.default);
router.use('/current', current_route_1.default);
router.use('/voltage-pair', voltage_pair_route_1.default);
router.use('/voltage-neutral', voltage_neutral_route_1.default);
router.use('/power', power_route_1.default);
router.use('/energy', energy_route_1.default);
router.use('/water', water_route_1.default);
router.use('/power-factor', power_factor_route_1.default);
router.use('/firmwares', firmwares_route_1.default);
router.use('/firmware-types', firmware_types_route_1.default);
router.use('/telemetry-rectangles', telemetry_rectangles_route_1.default);
router.use('/telemetry-rectangle-types', telemetry_rectangle_types_route_1.default);
router.use('/telemetry-rectangles', telemetry_rectangles_route_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map