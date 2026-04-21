import {browser} from 'k6/browser'
import { check } from "k6";
import http from "k6/http";


export const options = {
    scenarios: {
        ui: {
        executor: 'shared-iterations',  
        exec: 'browserTest',
        vus: 2,
        maxDuration: '1m',
        iterations: 2,
        options:{
            browser: {
            type: 'chromium',
            headless: false,
            }
        }
        },
        backEndStress:{
            executor: 'constant-vus', 
            exec: 'backEndTest',
            vus: 20,
            duration: '1m', 
        } 
    },
    threasholds: {
        checks: ['rate>1.0'] // 100% of checks should pass
    }

};

export async function browserTest () {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto('https://rahulshettyacademy.com/locatorspractice/')
    await page.locator('#inputUsername').type('rahul');
    console.log("Filling password 🔒")
    await page.locator("input[name='inputPassword']").type('rahulshettyacademy');
    await page.locator('.submit').click();
    await page.waitForTimeout(2000);
    const welcomeText = await page.locator('.login-container p').textContent()
    check(welcomeText, {
        header: (text) => {
            return text.includes('You are successfully logged in.')
        }
    });
    await page.close();
}

export function backEndTest(){
    const response = http.get('https://rahulshettyacademy.com/locatorspractice/')
    check(response, {
        "status was 200": (r) => r.status === 200,
        "page contains Rahul Academy": (r) => r.body.includes("Rahul Shetty Academy - Login page"),
    });
}