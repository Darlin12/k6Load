import { check, sleep, group } from "k6";
import http from "k6/http";

const baseUrl = "http://localhost:3333/api/";

export const options = {
  stages: [
    { duration: "5s", target: 2 }, //ramp up
    { duration: "5s", target: 4 },
    { duration: "3s", target: 0 }, //ramp down
  ],

  thresholds: {
    'http_req_duration': ["p(95)<150"],
    'iteration_duration': ["p(95)<3000"],
    'group_duration{group:::Retrieve Order}': ["p(95)<2000"],
  },
};

export function setup() {
  let username = `darlin`;
  let password = `darlin`;

  const payload = {
    username: username,
    password: password,
  };

  const loginParams = {
    headers: {
      "Content-Type": "application/json",
    },
  };
  const loginRequest = http.post(
    `${baseUrl}users/token/login`,
    JSON.stringify(payload),
    loginParams,
  );
  check(loginRequest, {
    "login successful": (r) => {
      return r.status === 200;
    },
    "token is not undefined": (r) => {
      return r.json("token") !== undefined;
    },
  });
  sleep(1);

  return { token: loginRequest.json("token") };
}

export default function (data) {
  let pizzaId = "";

  group("Place Order", function () {
    const payload = {
      maxCaloriesPerSlice: 500,
      mustBeVegetarian: true,
      excludedIngredients: ["pepperoni", "anchovies"],
      excludedTools: ["knife"],
      maxNumberOfToppings: 6,
      minNumberOfToppings: 2,
    };

    const params = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.token}`,
      },
    };
    const placeOrder = http.post(
      `${baseUrl}pizza`,
      JSON.stringify(payload),
      params,
    );
    check(placeOrder, {
      "status was 200": (r) => r.status === 200,
      "order contains pizza": (r) => r.json("pizza.id"),
    });
    pizzaId = placeOrder.json("pizza.id");
    console.log(`Placed order with ID: ${pizzaId}`);
    sleep(1);
  });

  group("Retrieve Order", function () {
    const retrieveOrder = http.get(`${baseUrl}pizza/${pizzaId}`, {
      headers: {
        Authorization: `Bearer ${data.token}`,
      },
    });
    check(retrieveOrder, {
      "status was 200": (r) => r.status === 200,
      "retrieved correct order": (r) => r.json("id") === pizzaId,
    });
    console.log(`Retrieved order with ID: ${pizzaId}`);
    sleep(1);
  });
}
