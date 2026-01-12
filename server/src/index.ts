import 'reflect-metadata';
import path from 'path';
import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';

import dataSource from './data-source';
import apiV1 from './v1';
import { requestLogger } from './v1/midlewares';
import { Energy } from './v1/entities';


const app = express();

app.use(cors());

app.use(express.json());
app.use(requestLogger);
app.use('/api/v1', apiV1);

const port = Number(process.env.PORT ?? 3000);

dataSource
  .initialize()
  .then(() => {
    if (require.main === module) {
      app.listen(port, async () => {
        console.log(`server: listening on port ${port}`);
      // Load and process energy readings, saving in batches of 1000, and log progress
      return;
      try {
        const energyRepo = dataSource.getRepository(Energy);
        const energyReadings = await energyRepo.find({
          where: {
            deviceId: 1
          }
        });
        console.log(`Total energy readings: ${energyReadings.length}`);
        let multiplier = 0;

        // Correct readings in memory
        for (let i = 1; i < energyReadings.length; i++) {

          // energyReadings[i].totalEnergy = energyReadings[i].totalEnergy % 65536;
          // continue
          let current = +energyReadings[i - 1].totalEnergy;
          let next = +energyReadings[i].totalEnergy;
          energyReadings[i - 1].totalEnergy = current + multiplier * 65536;
          if (next < current) {
            multiplier += 1;
            console.log(energyReadings[i - 1].id)
            console.log(current, next)
          }
        }
        // return;

        const BATCH_SIZE = 1000;
        let updatedCount = 0;

        for (let i = 0; i < energyReadings.length; i += BATCH_SIZE) {
          const batch = energyReadings.slice(i, i + BATCH_SIZE);

          await energyRepo.save(batch);

          updatedCount += batch.length;
          console.log(`Saved ${updatedCount} / ${energyReadings.length} energy readings...`);
        }

        console.log('All energy readings processed and saved.');
      } catch (err) {
        console.error('Failed to load and process energy readings:', err);
      }
      });
    }
  })
  .catch((error) => {
    console.error('server: failed to start', error);
    if (require.main === module) {
      process.exit(1);
    }
  });

export default app;

