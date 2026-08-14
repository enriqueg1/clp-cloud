import { InfluxDB } from '@influxdata/influxdb-client';

const url = process.env.INFLUX_URL || 'http://localhost:8086';
const token = process.env.INFLUX_TOKEN || '';
export const org = process.env.INFLUX_ORG || 'industrial_org';
export const bucket = process.env.INFLUX_BUCKET || 'industrial_telemetry';

export const influxClient = token ? new InfluxDB({ url, token }) : null;
