import { sleep } from 'k6'
import http from 'k6/http'

export const options = {
    vus : 3,
    duration: '10s',
    thresholds: {
        'http_req_duration': ['p(95)<100']
    }
 }

export default function (){
    http.get('https://quickpizza.grafana.com/')
    sleep(1)
}