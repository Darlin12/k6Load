import { check, sleep, group } from "k6";
import http from "k6/http";

const baseUrl = "http://localhost:3333/api/";

export const options = {
  vus: 1,
  duration: "3s",
};

export default function () {
  let username = `user_${Math.random().toString(36).substring(7)}`;
  let password = `pass_${Math.random().toString(36).substring(7)}@example.com`;

  group("register user", function () {
    let userRegistered = false;
    const payload = {
      username: username,
      password: password,
    };

    const params = {
      headers: {
        "Content-Type": "application/json",
      },
    };
    const register = http.post(
      `${baseUrl}users`,
      JSON.stringify(payload),
      params,
    );
    userRegistered = check(register, {
      "status was 201": (r) => {
        return r.status === 201;
      },
    });

    if (!userRegistered) {
      console.error(
        `User registration failed for ${username} with email ${password} and status ${register.status} ${register.body}`,
      );
    }
    sleep(1);
  });

  group('login',function(){
      const payload = {
          username: username,
          password: password
      }

      const loginParams={
           headers: {
          'Content-Type': 'application/json'
      }
      }
      const loginRequest = http.post(`${baseUrl}users/token/login`, JSON.stringify(payload), loginParams.headers)
      check(loginRequest, {
          'login successful': (r) =>{
              return r.status === 200 && r.json('token') !== undefined
          }
      })
      sleep(1)

  })
}
