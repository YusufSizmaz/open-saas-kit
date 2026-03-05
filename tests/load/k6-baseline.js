import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const healthLatency = new Trend('health_latency');
const authLatency = new Trend('auth_latency');

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up to 10 VUs
    { duration: '1m', target: 50 },    // Ramp up to 50 VUs
    { duration: '2m', target: 50 },    // Stay at 50 VUs
    { duration: '30s', target: 100 },  // Spike to 100 VUs
    { duration: '1m', target: 100 },   // Stay at 100 VUs
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    errors: ['rate<0.05'],
    health_latency: ['p(95)<100'],
    auth_latency: ['p(95)<500'],
  },
};

export default function () {
  // Health check
  const healthRes = http.get(`${BASE_URL}/health/live`);
  healthLatency.add(healthRes.timings.duration);
  check(healthRes, {
    'health status 200': (r) => r.status === 200,
  });
  errorRate.add(healthRes.status !== 200);

  // tRPC health
  const trpcRes = http.get(`${BASE_URL}/trpc/health`);
  check(trpcRes, {
    'trpc health status 200': (r) => r.status === 200,
  });
  errorRate.add(trpcRes.status !== 200);

  sleep(1);
}

export function handleSummary(data) {
  return {
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    'tests/load/results.json': JSON.stringify(data),
  };
}

function textSummary(data, opts) {
  // k6 built-in will handle this
  return JSON.stringify(data, null, 2);
}
