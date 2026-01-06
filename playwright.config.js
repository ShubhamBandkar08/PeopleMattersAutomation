// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/* =========================
|  🔥 Toggle On / Off
========================= */
const RUN_ME  = true;
const RUN_SEA = true;
const RUN_ANZ = true;
const RUN_IND = true;

module.exports = defineConfig({

  testDir: './tests',
  testMatch: '**/?(*.)+(spec|test).@(js|ts)',
  testIgnore: ['pages/**'],
  fullyParallel: true,
  retries: 2,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'results.xml' }],
    ['json', { outputFile: 'results.json' }]
  ],

  use: {
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure'
  },
// @ts-ignore
  projects: [
    RUN_IND && {
      name: 'IND-Chrome',
      use: { ...devices['Desktop Chrome'], baseURL:'https://www.peoplematters.in' }
    },
    RUN_SEA && {
      name: 'SEA-Chrome',
      use: { ...devices['Desktop Chrome'], baseURL:'https://sea.peoplemattersglobal.com' }
    },
    RUN_ANZ && {
      name: 'ANZ-Chrome',
      use: { ...devices['Desktop Chrome'], baseURL:'https://anz.peoplemattersglobal.com' }
    },
    RUN_ME && {
      name: 'ME-Chrome',
      use: { ...devices['Desktop Chrome'], baseURL:'https://me.peoplemattersglobal.com' }
    }
  ].filter(Boolean)
});
