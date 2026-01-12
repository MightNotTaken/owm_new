jest.mock('../data-source', () => {
  return {
    __esModule: true,
    default: {
      initialize: jest.fn().mockResolvedValue(undefined),
      getRepository: jest.fn(),
    },
  };
});

import request from 'supertest';
import app from '../index';
import dataSource from '../data-source';
import { Device } from '../v1/entities';

const mockedDataSource = dataSource as unknown as {
  initialize: jest.Mock<Promise<void>, []>;
  getRepository: jest.Mock<any, [any]>;
};

const createRepoMock = (name = 'Repo') => {
  const find = jest.fn().mockResolvedValue([{ id: 1 }]);
  return { metadata: { name }, find };
};

beforeEach(() => {
  mockedDataSource.getRepository.mockReset();
});

describe('v1 range routes', () => {
  it('returns data when start/end are omitted', async () => {
    const repo = createRepoMock('devices');
    mockedDataSource.getRepository.mockReturnValue(repo);

    const response = await request(app).get('/api/v1/devices');
    expect(response.status).toBe(200);
    expect(repo.find).toHaveBeenCalled();
  });

  it('returns an error for invalid start values', async () => {
    const repo = createRepoMock('devices');
    mockedDataSource.getRepository.mockReturnValue(repo);

    const response = await request(app)
      .get('/api/v1/devices')
      .query({ start: 'not-a-date' });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/start.*valid/);
    expect(repo.find).not.toHaveBeenCalled();
  });

  it('validates start must precede end when both provided', async () => {
    const repo = createRepoMock('devices');
    mockedDataSource.getRepository.mockReturnValue(repo);

    const response = await request(app)
      .get('/api/v1/devices')
      .query({ start: '2025-02-02T00:00:00Z', end: '2025-02-01T00:00:00Z' });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/start must be before or equal to end/);
    expect(repo.find).not.toHaveBeenCalled();
  });

  it('filters by date range and deviceId where supported', async () => {
    const repo = createRepoMock('current');
    mockedDataSource.getRepository.mockReturnValue(repo);

    const response = await request(app)
      .get('/api/v1/current')
      .query({ start: '2025-01-01T00:00:00Z', end: '2025-01-01T01:00:00Z', deviceId: '42' });

    expect(response.status).toBe(200);
    expect(repo.find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          deviceId: 42,
        }),
      }),
    );
  });

  it('returns data for firmware routes without deviceId', async () => {
    const repo = createRepoMock('firmwares');
    mockedDataSource.getRepository.mockReturnValue(repo);

    const response = await request(app)
      .get('/api/v1/firmwares')
      .query({ start: '2025-02-01', end: '2025-02-02' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [{ id: 1 }] });
    expect(repo.find).toHaveBeenCalled();
  });

  it('fetches data from each resource and logs the payload', async () => {
    const repo = createRepoMock('resource');
    mockedDataSource.getRepository.mockImplementation(() => repo);

    const routes = [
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

    for (const route of routes) {
      const response = await request(app)
        .get(route.path)
        .query({
          start: '2025-03-01T00:00:00Z',
          end: '2025-03-02T00:00:00Z',
          ...(route.deviceId ? { deviceId: route.deviceId } : {}),
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [{ id: 1 }] });
      // eslint-disable-next-line no-console
      console.log(`[test] fetched ${route.path}:`, response.body);
    }
  });
});

describe('device data loader', () => {
  it('returns aggregated records for a mac', async () => {
    const deviceRepo = {
      metadata: { name: 'Device' },
      findOneBy: jest.fn().mockResolvedValue({ id: 99, mac: 'AA-BB-CC' }),
    };
    const recordsRepo = createRepoMock('records');
    mockedDataSource.getRepository.mockImplementation((entity) => {
      if (entity === Device) {
        return deviceRepo;
      }
      return recordsRepo;
    });

    const response = await request(app)
      .get('/api/v1/devices/AA-BB-CC/data')
      .query({ start: '2025-04-01T00:00:00Z', end: '2025-04-02T00:00:00Z' });

    expect(response.status).toBe(200);
    expect(deviceRepo.findOneBy).toHaveBeenCalledWith({ mac: 'AA-BB-CC' });
    expect(response.body.data.device.mac).toBe('AA-BB-CC');
    expect(Array.isArray(response.body.data.records.firmwares)).toBe(true);
    expect(recordsRepo.find).toHaveBeenCalled();
  });
});

