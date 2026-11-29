const { test, expect } = require('@playwright/test');
const {
  cases,
  caseUnit,
  DUPLICATE_CODE
} = require('./test-data/organization-unit-cases');
const {
  findUnitByCode,
  availableSingleCharCode,
  fillOrganizationUnitForm,
  trackPostRequests,
  submitAndExpectValidationError,
  submitAndExpectSuccess,
  expectPersistedUnit,
  expectNoUnitCreated
} = require('./helpers/organization-unit.helper');

const API_PATH = '/api/organization-units';

async function ensureDuplicateCodeExists(request) {
  const unit = caseUnit(cases.TC17, DUPLICATE_CODE);
  const response = await request.post(API_PATH, { data: unit });
  expect([201, 409]).toContain(response.status());
  expect(findUnitByCode(DUPLICATE_CODE), 'Dữ liệu chuẩn bị cho TC17 phải tồn tại').not.toBeNull();
  return unit;
}

test.describe('Prototype Organization Unit - 10 test cases black-box', () => {
  test(`TC01 - ${cases.TC01.title}`, async ({ page }) => {
    const testCase = cases.TC01;
    const unit = caseUnit(testCase);
    const postCount = await trackPostRequests(page);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectValidationError(page, testCase.expected.field, testCase.expected.message);
    expect(postCount(), 'Không được gửi request khi validate ở UI thất bại').toBe(0);
    expectNoUnitCreated(unit.unitCode);
  });

  test(`TC02 - ${cases.TC02.title}`, async ({ page }) => {
    const unit = caseUnit(cases.TC02);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectSuccess(page, unit);
    expectPersistedUnit(unit);
  });

  test(`TC04 - ${cases.TC04.title}`, async ({ page }) => {
    const unit = caseUnit(cases.TC04);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectSuccess(page, unit);
    const row = expectPersistedUnit(unit);
    expect(row.unitName).toHaveLength(100);
  });

  test(`TC06 - ${cases.TC06.title}`, async ({ page }) => {
    const testCase = cases.TC06;
    const unit = caseUnit(testCase);
    const postCount = await trackPostRequests(page);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectValidationError(page, testCase.expected.field, testCase.expected.message);
    expect(postCount()).toBe(0);
    expectNoUnitCreated(unit.unitCode);
  });

  test(`TC13 - ${cases.TC13.title}`, async ({ page }) => {
    const code = availableSingleCharCode();
    const unit = caseUnit(cases.TC13, code);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectSuccess(page, unit);
    const row = expectPersistedUnit(unit);
    expect(row.unitCode).toHaveLength(1);
  });

  test(`TC17 - ${cases.TC17.title}`, async ({ page, request }) => {
    const testCase = cases.TC17;
    const prepared = await ensureDuplicateCodeExists(request);
    const rowBefore = findUnitByCode(DUPLICATE_CODE);

    await fillOrganizationUnitForm(page, prepared);
    await submitAndExpectValidationError(page, testCase.expected.field, testCase.expected.message);

    const rowAfter = findUnitByCode(DUPLICATE_CODE);
    expect(rowAfter, 'Bản ghi DV_001 vẫn tồn tại sau khi submit trùng').not.toBeNull();
    expect(rowAfter.id).toBe(rowBefore.id);
  });

  test(`TC22 - ${cases.TC22.title}`, async ({ request }) => {
    const testCase = cases.TC22;
    const unit = caseUnit(testCase);

    const response = await request.post(API_PATH, { data: unit });
    expect(response.status(), 'TC22 phải gửi trực tiếp request API').toBe(testCase.expected.status);

    const body = await response.json();
    expect(body.message).toBe(testCase.expected.message);
    expect(body.errors).toEqual([{
      field: testCase.expected.field,
      message: testCase.expected.message
    }]);
    expectNoUnitCreated(unit.unitCode);
  });

  test(`TC25 - ${cases.TC25.title}`, async ({ page }) => {
    const unit = caseUnit(cases.TC25);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectSuccess(page, unit);
    const row = expectPersistedUnit(unit);
    expect(row.email).toBe('a@b.vn');
  });

  test(`TC37 - ${cases.TC37.title}`, async ({ page }) => {
    const testCase = cases.TC37;
    const unit = caseUnit(testCase);
    const postCount = await trackPostRequests(page);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectValidationError(page, testCase.expected.field, testCase.expected.message);
    expect(postCount()).toBe(0);
    expectNoUnitCreated(unit.unitCode);
  });

  test(`TC45 - ${cases.TC45.title}`, async ({ page }) => {
    const unit = caseUnit(cases.TC45);

    await fillOrganizationUnitForm(page, unit);
    await submitAndExpectSuccess(page, unit);
    const row = expectPersistedUnit(unit);
    expect(row.website).toBe('http://a.vn');
  });
});
