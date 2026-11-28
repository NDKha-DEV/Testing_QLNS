const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const parentDirectory = path.join(os.tmpdir(), 'opencode');
const directory = process.env.QLNS_UI_TEST_TEMP_DIR ||
  path.join(parentDirectory, 'qlns-ui-test');

if (!fs.existsSync(parentDirectory)) {
  fs.mkdirSync(parentDirectory, { recursive: true });
}
if (fs.existsSync(directory)) {
  fs.rmSync(directory, { recursive: true, force: true });
}
