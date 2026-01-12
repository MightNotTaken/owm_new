import { Request, Response } from 'express';
import dataSource from '../../data-source';
import { TelemetryRectangle, TelemetryRectangleType } from '../entities';

const typeRepository = () => dataSource.getRepository(TelemetryRectangleType);
const rectangleRepository = () => dataSource.getRepository(TelemetryRectangle);

export const listTypes = async (_req: Request, res: Response) => {
  const types = await typeRepository().find({ order: { name: 'ASC' } });
  res.json({ data: types });
};

export const saveType = async (req: Request, res: Response) => {
  const { name, color } = req.body ?? {};
  if (!name || typeof name !== 'string' || !color || typeof color !== 'string') {
    return res.status(400).json({ error: 'name and color are required' });
  }
  const trimmedName = name.trim();
  const trimmedColor = color.trim();
  if (!trimmedName || !trimmedColor) {
    return res.status(400).json({ error: 'name and color must be non-empty' });
  }
  const existing = await typeRepository().findOneBy({ name: trimmedName });
  if (existing) {
    return res.status(409).json({ error: 'type already exists' });
  }
  const type = typeRepository().create({ name: trimmedName, color: trimmedColor });
  await typeRepository().save(type);
  res.status(201).json({ data: type });
};

export const updateType = async (req: Request, res: Response) => {
  const { name, color } = req.body ?? {};
  if (!name || typeof name !== 'string' || !color || typeof color !== 'string') {
    return res.status(400).json({ error: 'name and color are required' });
  }
  const type = await typeRepository().findOneBy({ id: req.params.id });
  if (!type) {
    return res.status(404).json({ error: 'type not found' });
  }
  const trimmedName = name.trim();
  const trimmedColor = color.trim();
  const conflicting = await typeRepository().findOneBy({ name: trimmedName });
  if (conflicting && conflicting.id !== type.id) {
    return res.status(409).json({ error: 'type already exists' });
  }
  const previousName = type.name;
  const previousColor = type.color;
  type.name = trimmedName;
  type.color = trimmedColor;
  await typeRepository().save(type);

  const nameChanged = previousName !== trimmedName;
  const colorChanged = previousColor !== trimmedColor;

  if (nameChanged || colorChanged) {
    const updatePayload: Partial<TelemetryRectangle> = {};
    if (nameChanged) {
      updatePayload.className = trimmedName;
    }
    if (colorChanged) {
      updatePayload.color = trimmedColor;
    }
    if (Object.keys(updatePayload).length) {
      const queryRef = rectangleRepository()
        .createQueryBuilder()
        .update(TelemetryRectangle)
        .set(updatePayload);
      if (nameChanged) {
        queryRef.where('className = :previousName', { previousName });
      } else {
        queryRef.where('className = :currentName', { currentName: trimmedName });
      }
      await queryRef.execute();
    }
  }

  res.json({ data: type });
};

export const deleteType = async (req: Request, res: Response) => {
  const name = req.params.name;
  await rectangleRepository()
    .createQueryBuilder()
    .update(TelemetryRectangle)
    .set({ className: null, color: null })
    .where('className = :name', { name })
    .execute();
  const result = await typeRepository().delete({ name: req.params.name });
  if (!result.affected) {
    return res.status(404).json({ error: 'type not found' });
  }
  res.status(204).send();
};


