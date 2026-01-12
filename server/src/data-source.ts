import path from 'path';
import dotenv from 'dotenv';
import { DataSource } from 'typeorm';

import {
  Device,
  DeviceEntry,
  Current,
  VoltageNeutral,
  VoltagePair,
  Power,
  Energy,
  Water,
  PowerFactor,
  Firmware,
  FirmwareType,
  TelemetryRectangle,
  TelemetryRectangleType,
} from './v1/entities';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: process.env.DB_LOGGING === 'true',
  entities: [
    Device,
    DeviceEntry,
    Current,
    VoltageNeutral,
    VoltagePair,
    Power,
    Energy,
    Water,
    PowerFactor,
    Firmware,
    FirmwareType,
  TelemetryRectangle,
  TelemetryRectangleType,
  ],
});
export default dataSource;

