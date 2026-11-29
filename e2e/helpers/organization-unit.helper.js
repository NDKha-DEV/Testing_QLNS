const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Database = require('better-sqlite3');
const { expect } = require('@playwright/test');

const SINGLE_CHAR_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function databasePath() {
  const directory = process.env.QLNS_UI_TEST_TEMP_DIR ||
    path.join(os.tmpdir(), 'opencode', 'qlns-ui-test');
  return path.join(directory, 'test.sqlite');
}

function findUnitByCode(unitCode) {
  const file = databasePath();
  if (!fs.existsSync(file)) {
    return null;
  }
  const database = new Database(file, { readonly: true, fileMustExist: true });
  try {
    return database.prepare(`
      SELECT id, unit_name AS unitName, unit_code AS unitCode,
        unit_type AS unitType, email, phone, website, address, status
      FROM organization_units WHERE unit_code = ?
    `).get(unitCode) || null;
  } finally {
    database.close();
  }
}

function availableSingleCharCode() {
  for (const candidate of SINGLE_CHAR_POOL) {
    if (findUnitByCode(candidate) === null) {
      return candidate;
    }
  }
  throw new Error('Không còn mã đơn vị 1 ký tự chưa sử dụng.');
}

function expectExactMessage(actualText, expected, label) {
  const text = String(actualText || '').trim();
  expect(
    text,
    `${label} | Expected: "${expected.message}" | Actual: "${text}"`
  ).toBe(expected.message);
}

async function fillOrganizationUnitForm(page, unit) {
  await page.goto('/#/organization-units/new');
  await expect(page.getByTestId('organization-unit-form')).toBeVisible();
  await page.getByTestId('unit-name-input').fill(unit.unitName);
  await page.getByTestId('unit-code-input').fill(unit.unitCode);
  await page.getByTestId('unit-type-select').selectOption(unit.unitType);
  await page.getByTestId('unit-email-input').fill(unit.email);
  await page.getByTestId('unit-phone-input').fill(unit.phone);
  await page.getByTestId('unit-website-input').fill(unit.website);
  await page.getByTestId('unit-address-input').fill(unit.address);
}

async function trackPostRequests(page) {
  let count = 0;
  await page.route('**/api/organization-units', async (route) => {
    if (route.request().method() === 'POST') {
      count += 1;
    }
    await route.continue();
  });
  return () => count;
}

async function submitAndExpectValidationError(page, testCase) {
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('validation-error')).toBeVisible();
  const actualText = await page.getByTestId(`error-${testCase.expected.field}`).textContent();
  expectExactMessage(actualText, testCase.expected, `${testCase.id} - ${testCase.description}`);
  await expect(page.getByTestId('api-error')).toBeHidden();
  await expect(page.getByTestId('success-message')).toBeHidden();
  return actualText;
}

async function expectApiValidationError(response, testCase) {
  expect(
    response.status(),
    `${testCase.id} phải trả HTTP ${testCase.expected.status}`
  ).toBe(testCase.expected.status);
  const body = await response.json();
  expect(
    body.message,
    `${testCase.id} body.message | Expected: "${testCase.expected.message}" | Actual: "${body.message}"`
  ).toBe(testCase.expected.message);
  const fieldErrors = body.errors || [];
  expect(
    fieldErrors.map((error) => error.field),
    `${testCase.id} thiếu field lỗi ${testCase.expected.field}`
  ).toContain(testCase.expected.field);
  const fieldError = fieldErrors.find((error) => error.field === testCase.expected.field);
  expectExactMessage(fieldError.message, testCase.expected, `${testCase.id} - ${testCase.description}`);
  return body;
}

async function expectApiSuccess(response, testCase) {
  expect(
    response.status(),
    `${testCase.id} phải trả HTTP ${testCase.expected.status}`
  ).toBe(testCase.expected.status);
  const body = await response.json();
  expect(
    body.message,
    `${testCase.id} body.message | Expected: "${testCase.expected.message}" | Actual: "${body.message}"`
  ).toBe(testCase.expected.message);
  return body;
}

async function submitAndExpectSuccess(page, unit) {
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.getByTestId('success-message').locator('strong'))
    .toHaveText('Tạo đơn vị thành công');
  await expect(page.getByTestId('created-unit-code')).toHaveText(unit.unitCode);
  await expect(page.getByTestId('created-unit-name')).toHaveText(unit.unitName);
  await expect(page.getByTestId('created-unit-status')).toHaveText('Đang hoạt động');
  await expect(page.getByTestId('api-error')).toBeHidden();
  await expect(page.getByTestId('submit-loading')).toBeHidden();
}

function expectPersistedUnit(unit) {
  const row = findUnitByCode(unit.unitCode);
  expect(row, `Không tìm thấy bản ghi đã tạo với mã ${unit.unitCode}`).not.toBeNull();
  expect(row).toMatchObject({
    unitName: unit.unitName,
    unitCode: unit.unitCode,
    unitType: unit.unitType,
    email: unit.email,
    phone: unit.phone,
    website: unit.website === '' ? null : unit.website,
    address: unit.address === '' ? null : unit.address,
    status: 'Đang hoạt động'
  });
  return row;
}

function expectNoUnitCreated(unitCode) {
  expect(findUnitByCode(unitCode), `Mã ${unitCode} không được tạo bởi test không hợp lệ`)
    .toBeNull();
}

module.exports = {
  findUnitByCode,
  availableSingleCharCode,
  fillOrganizationUnitForm,
  trackPostRequests,
  submitAndExpectValidationError,
  expectApiValidationError,
  expectApiSuccess,
  submitAndExpectSuccess,
  expectPersistedUnit,
  expectNoUnitCreated
};
