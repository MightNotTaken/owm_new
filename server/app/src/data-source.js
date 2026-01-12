"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
var path_1 = __importDefault(require("path"));
var dotenv_1 = __importDefault(require("dotenv"));
var typeorm_1 = require("typeorm");
var entities_1 = require("./v1/entities");
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../.env') });
var dataSource = new typeorm_1.DataSource({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: Number((_a = process.env.DB_PORT) !== null && _a !== void 0 ? _a : 3306),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
    entities: [
        entities_1.Device,
        entities_1.DeviceEntry,
        entities_1.Current,
        entities_1.VoltageNeutral,
        entities_1.VoltagePair,
        entities_1.Power,
        entities_1.Energy,
        entities_1.Water,
        entities_1.PowerFactor,
        entities_1.Firmware,
        entities_1.FirmwareType,
        entities_1.TelemetryRectangle,
        entities_1.TelemetryRectangleType,
    ],
});
exports.default = dataSource;
//# sourceMappingURL=data-source.js.map