const path = require('node:path');
const os = require('node:os');
const { defineConfig } = require('@playwright/test');

const testDirectory = process.env.QLNS_UI_TEST_TEMP_DIR ||
  path.join(os.tmpdir(), 'opencode', 'qlns-ui-test');
process.env.QLNS_UI_TEST_TEMP_DIR = testDirectory;

const port = Number(process.env.UI_TEST_PORT || 4173);
const baseURL = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30000,
  expect: { timeout: 5000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: path.join(__dirname, 'playwright-report'), open: 'never' }]
  ],
  outputDir: path.join(__dirname, 'test-results'),
  globalTeardown: require.resolve('./e2e/global-teardown.js'),
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off'
  },
  webServer: {
    command: 'node src/server.js',
    cwd: __dirname,
    env: {
      PORT: String(port),
      DATABASE_PATH: path.join(testDirectory, 'test.sqlite'),
      UPLOADS_DIRECTORY: path.join(testDirectory, 'uploads')
    },
    url: `${baseURL}/health`,
    reuseExistingServer: false,
    timeout: 30000
  }
});
