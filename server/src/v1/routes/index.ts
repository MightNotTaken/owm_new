import { Router } from 'express';

import currentRoutes from './current.route';
import deviceEntriesRoutes from './device-entries.route';
import devicesRoutes from './devices.route';
import energyRoutes from './energy.route';
import firmwaresRoutes from './firmwares.route';
import firmwareTypesRoutes from './firmware-types.route';
import powerRoutes from './power.route';
import powerFactorRoutes from './power-factor.route';
import telemetryRectanglesRoutes from './telemetry-rectangles.route';
import telemetryRectangleTypesRoutes from './telemetry-rectangle-types.route';
import voltageNeutralRoutes from './voltage-neutral.route';
import voltagePairRoutes from './voltage-pair.route';
import waterRoutes from './water.route';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ status: 'dashboard v1 routes ready' });
});

router.use('/devices', devicesRoutes);
router.use('/device-entries', deviceEntriesRoutes);
router.use('/current', currentRoutes);
router.use('/voltage-pair', voltagePairRoutes);
router.use('/voltage-neutral', voltageNeutralRoutes);
router.use('/power', powerRoutes);
router.use('/energy', energyRoutes);
router.use('/water', waterRoutes);
router.use('/power-factor', powerFactorRoutes);
router.use('/firmwares', firmwaresRoutes);
router.use('/firmware-types', firmwareTypesRoutes);
router.use('/telemetry-rectangles', telemetryRectanglesRoutes);
router.use('/telemetry-rectangle-types', telemetryRectangleTypesRoutes);
router.use('/telemetry-rectangles', telemetryRectanglesRoutes);

export default router;

