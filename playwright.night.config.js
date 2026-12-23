import {defineConfig} from '@playwright/test';
const port=Number(process.env.INAD_PORT||4176);
const browser=process.env.INAD_BROWSER||'chromium';
const src=process.env.INAD_TARGET==='src';
const baseURL='http://127.0.0.1:'+port+(src?'/night/':'/');
export default defineConfig({
  testDir:'tests/night', testMatch:'*.spec.js', retries:0, timeout:240000,
  workers:2, reporter:'list', outputDir:'test-results/night-'+browser,
  webServer:{
    command:'node scripts/static-server.js '+(src?'src':'dist')+' '+port, url:baseURL,
    env:{DATA_GO_KR_SERVICE_KEY:'',INAD_LLM_BASE_URL:''}
  },
  use:{baseURL, browserName:browser,locale:'ko-KR', screenshot:'only-on-failure',
    launchOptions:browser==='chromium'&&process.env.INAD_CHROMIUM_PATH?{executablePath:process.env.INAD_CHROMIUM_PATH}:{}}
});
