import { check, sleep } from "k6";
import http from "k6/http";

const baseUrl = "http://localhost:3333/";

export const options = {
  stages: [
    { duration: "4s", target: 2 }, //ramp up
    { duration: "5s", target: 5 },
    { duration: "3s", target: 0 }, //ramp down
  ],
  cloud: {
    projectID: 7228817,
    name: "test2.js",
  },
  thresholds: {
    http_req_duration: ["p(95)<100"],
    http_req_failed: ["rate<0.01"], // http errors should be less than 1%
    checks: ["rate>0.9"], // checks should pass more than 90% of the time
    "http_req_duration{name:api}": ["p(95)<100"], // 95% of requests should be below 100ms
  },
};

export default function () {
  const response = http.get(baseUrl);
  check(response, {
    "status was 200": (r) => r.status === 200,
    "page contains pizza": (r) => r.body.includes("pizza"),
  });
  sleep(1);
}
