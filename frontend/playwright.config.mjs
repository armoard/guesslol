import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./e2e', workers:1, timeout:180000,
  expect:{timeout:20000},
  use:{baseURL:'http://127.0.0.1:18081',viewport:{width:1440,height:900}},
  webServer:{
    cwd:fileURLToPath(new URL('../backend/',import.meta.url)), command:'java -jar target/guesslol-0.0.1-SNAPSHOT.jar --server.port=18081',
    url:'http://127.0.0.1:18081/api/round/all', timeout:120000, reuseExistingServer:false
  }
});
