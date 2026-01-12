import { Request, Response } from 'express';
import { TelemetryRectangle } from '../entities';
import dataSource from '../../data-source';

const rectangleRepository = () => dataSource.getRepository(TelemetryRectangle);

const toDate = (value?: string | number | null) => {
  if (!value) {
    return null;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const parseDeviceId = (req: Request): number | undefined => {
  const raw = req.query.deviceId;
  if (typeof raw === 'string') {
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return undefined;
};

const mapPayload = (body: any) => ({
  start: toDate(body.start),
  end: toDate(body.end),
  className: typeof body.className === 'string' ? body.className.trim() : undefined,
  color: typeof body.color === 'string' ? body.color.trim() : undefined,
  label: typeof body.label === 'string' ? body.label.trim() : undefined,
});

export const listRectangles = async (req: Request, res: Response) => {
  const where: Record<string, unknown> = {};
  const deviceId = parseDeviceId(req);
  if (deviceId !== undefined) {
    where.deviceId = deviceId;
  }
  try {
    const rectangles = await rectangleRepository().find({
      where,
      order: { start: 'ASC' },
    });
    res.json({ data: rectangles });
  } catch (error) {
    console.error('listRectangles failed', error);
    res.status(500).json({ error: 'Unable to fetch rectangles' });
  }
};

export const addRectangle = async (req: Request, res: Response) => {
  const { deviceId } = req.body ?? {};
  const start = toDate(req.body?.start);
  const end = toDate(req.body?.end);
  if (typeof deviceId !== 'number' || Number.isNaN(deviceId)) {
    return res.status(400).json({ error: 'deviceId is required' });
  }
  if (!start || !end) {
    return res.status(400).json({ error: 'start and end are required' });
  }
  if (start > end) {
    return res.status(400).json({ error: 'start must be before end' });
  }
  const payload = mapPayload(req.body);
  try {
    const rectangle = rectangleRepository().create({
      deviceId,
      start,
      end,
      ...payload,
    });
    await rectangleRepository().save(rectangle);
    return res.status(201).json({ data: rectangle });
  } catch (error) {
    console.error('addRectangle failed', error);
    return res.status(500).json({ error: 'Unable to save rectangle' });
  }
};

export const updateRectangle = async (req: Request, res: Response) => {
  const rectangle = await rectangleRepository().findOneBy({ id: req.params.id });
  if (!rectangle) {
    return res.status(404).json({ error: 'Rectangle not found' });
  }
  const payload = mapPayload(req.body);
  if (payload.start && payload.end && payload.start > payload.end) {
    return res.status(400).json({ error: 'start must be before end' });
  }
  Object.assign(rectangle, payload);
  try {
    await rectangleRepository().save(rectangle);
    return res.json({ data: rectangle });
  } catch (error) {
    console.error('updateRectangle failed', error);
    return res.status(500).json({ error: 'Unable to update rectangle' });
  }
};

export const deleteRectangle = async (req: Request, res: Response) => {
  try {
    const result = await rectangleRepository().delete({ id: req.params.id });
    if (!result.affected) {
      return res.status(404).json({ error: 'Rectangle not found' });
    }
    return res.status(204).send();
  } catch (error) {
    console.error('deleteRectangle failed', error);
    return res.status(500).json({ error: 'Unable to delete rectangle' });
  }
};

