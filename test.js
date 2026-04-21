import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
  cloud: {
    projectID: 7228817,
    name: "test.js",
  },
};
export default function () {
  const response = http.get('https://quickpizza.grafana.com');
  check(response, {
    "status was 200": (r) => r.status === 200,
    "page contains pizza": (r) => r.body.includes("pizza"),
  });
  sleep(1);
}



