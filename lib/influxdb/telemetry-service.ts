import { influxClient, org, bucket } from './client';
import { TelemetryPoint, HistoricalTelemetryPoint } from '@/types/scada';

const useMockData = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true' || !process.env.INFLUX_TOKEN;

// In-Memory Simulation State
const simState: Record<string, number> = {
  MOTOR_01_SPEED: 1750,
  MOTOR_01_STATUS: 1,
  MOTOR_01_CURRENT: 42.5,
  TANK_101_LEVEL: 65,
  VALVE_01_STATE: 1,
  REACTOR_TEMP: 85.4,
};

export async function getLastPoints(tags: string[]): Promise<Record<string, TelemetryPoint>> {
  if (useMockData || !influxClient) {
    // Generate realistic dynamic variations for mock
    const now = new Date().toISOString();
    const result: Record<string, TelemetryPoint> = {};

    const timeFactor = Date.now() / 1000;

    tags.forEach((tag) => {
      let baseVal = simState[tag] ?? 50;
      let dynamicVal = baseVal;

      if (tag === 'MOTOR_01_SPEED') {
        dynamicVal = 1700 + Math.sin(timeFactor / 2) * 80 + (Math.random() * 10 - 5);
      } else if (tag === 'TANK_101_LEVEL') {
        // Dynamic fill and drain cycle (0-100%)
        dynamicVal = Math.max(5, Math.min(95, 50 + Math.sin(timeFactor / 10) * 45));
      } else if (tag === 'MOTOR_01_CURRENT') {
        dynamicVal = 40 + Math.sin(timeFactor / 3) * 15 + Math.random() * 2;
      } else if (tag === 'MOTOR_01_STATUS') {
        dynamicVal = 1;
      } else if (tag === 'REACTOR_TEMP') {
        dynamicVal = 80 + Math.sin(timeFactor / 5) * 12;
      } else {
        dynamicVal = baseVal + Math.sin(timeFactor) * 5;
      }

      result[tag] = {
        tag_name: tag,
        value: Number(dynamicVal.toFixed(2)),
        timestamp: now,
        quality: 'GOOD',
      };
    });

    return result;
  }

  // Real InfluxDB Flux Query
  const queryApi = influxClient.getQueryApi(org);
  const tagFilter = tags.map((t) => `r.tag_name == "${t}"`).join(' or ');
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: -5m)
      |> filter(fn: (r) => r._measurement == "process_variables")
      |> filter(fn: (r) => ${tagFilter || 'true'})
      |> last()
  `;

  const results: Record<string, TelemetryPoint> = {};

  return new Promise((resolve) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const o = tableMeta.toObject(row);
        const tag = o.tag_name || o._field;
        results[tag] = {
          tag_name: tag,
          value: Number(o._value),
          timestamp: o._time,
          quality: 'GOOD',
        };
      },
      error(error) {
        console.error('InfluxDB Query Error:', error);
        resolve(getLastPoints(tags)); // Fallback mock
      },
      complete() {
        resolve(results);
      },
    });
  });
}

export async function getHistoricalData(
  tag: string,
  timeRangeMinutes: number = 30
): Promise<HistoricalTelemetryPoint[]> {
  if (useMockData || !influxClient) {
    const points: HistoricalTelemetryPoint[] = [];
    const now = Date.now();
    const stepMs = (timeRangeMinutes * 60 * 1000) / 30;

    for (let i = 30; i >= 0; i--) {
      const timeMs = now - i * stepMs;
      const t = timeMs / 1000;
      let val = 50;

      if (tag === 'MOTOR_01_SPEED') {
        val = 1700 + Math.sin(t / 20) * 150 + Math.random() * 15;
      } else if (tag === 'TANK_101_LEVEL') {
        val = 50 + Math.sin(t / 50) * 40;
      } else if (tag === 'REACTOR_TEMP') {
        val = 80 + Math.sin(t / 30) * 15;
      } else if (tag.includes('SP-R8M03M1I1') || tag === 'SP-R8M03M1I1') {
        val = (t % 180 > 60 && t % 180 < 150) ? 70 + Math.sin(t / 5) * 5 : 0;
      } else if (tag.includes('SP-R8_SEPAM') || tag === 'SP-R8_SEPAM_R8M03M1I2') {
        val = (t % 180 > 60 && t % 180 < 150) ? 65 + Math.cos(t / 4) * 6 : 0;
      } else if (tag.startsWith('SP-Z5M03')) {
        const hash = tag.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        val = 30 + (hash % 60) + Math.sin(t / (10 + (hash % 20))) * 25;
      } else {
        val = 40 + Math.sin(t / 15) * 20;
      }

      points.push({
        time: new Date(timeMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        value: Number(val.toFixed(2)),
      });
    }

    return points;
  }

  const queryApi = influxClient.getQueryApi(org);
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: -${timeRangeMinutes}m)
      |> filter(fn: (r) => r.tag_name == "${tag}")
      |> aggregateWindow(every: 1m, fn: mean, createEmpty: false)
      |> yield(name: "mean")
  `;

  const points: HistoricalTelemetryPoint[] = [];

  return new Promise((resolve) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const o = tableMeta.toObject(row);
        points.push({
          time: new Date(o._time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          value: Number(o._value),
        });
      },
      error(err) {
        console.error('InfluxDB History Error:', err);
        resolve(getHistoricalData(tag, timeRangeMinutes));
      },
      complete() {
        resolve(points);
      },
    });
  });
}
