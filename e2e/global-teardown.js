const fs = require('node:fs');

module.exports = async function globalTeardown() {
  const directory = process.env.QLNS_UI_TEST_TEMP_DIR;
  if (!directory || !fs.existsSync(directory)) {
    return;
  }
  try {
    fs.rmSync(directory, { recursive: true, force: true });
  } catch (error) {
    if (error.code !== 'EBUSY' && error.code !== 'EPERM') {
      throw error;
    }
  }
};
