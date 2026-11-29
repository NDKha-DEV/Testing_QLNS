const { test, expect } = require('@playwright/test');
const { cases, caseUnit } = require('./test-data/organization-unit-cases');
const {
  findUnitByCode,
  fillOrganizationUnitForm,
  trackPostRequests,
  submitAndExpectValidationError,
  expectApiValidationError,
  expectApiSuccess,
  submitAndExpectSuccess,
  expectPersistedUnit,
  expectNoUnitCreated
} = require('./helpers/organization-unit.helper');

const API_PATH = '/api/organization-units';

async function ensureDuplicateCodeExists(request, unit) {
  const response = await request.post(API_PATH, { data: unit });
  expect([201, 409], 'Dữ liệu chuẩn bị cho test trùng mã phải sẵn sàng').toContain(response.status());
  expect(findUnitByCode(unit.unitCode), 'Bản ghi mã DV_001 phải tồn tại trước test').not.toBeNull();
}

function waitForCreateResponse(page) {
  return page.waitForResponse((response) =>
    response.url().includes(API_PATH) && response.request().method() === 'POST'
  );
}

for (const testCase of Object.values(cases)) {
  test(`${testCase.id} - ${testCase.description}`, async ({ page, request }) => {
    const unit = caseUnit(testCase);

    if (testCase.method === 'API') {
      const response = await request.post(API_PATH, { data: unit });
      await expectApiValidationError(response, testCase);
      expectNoUnitCreated(unit.unitCode);
      return;
    }

    const postCount = await trackPostRequests(page);

    if (testCase.precondition === 'duplicate-code') {
      await ensureDuplicateCodeExists(request, unit);
      const rowBefore = findUnitByCode(unit.unitCode);
      await fillOrganizationUnitForm(page, unit);
      const responsePromise = waitForCreateResponse(page);
      await submitAndExpectValidationError(page, testCase);
      const response = await responsePromise;
      await expectApiValidationError(response, testCase);
      const rowAfter = findUnitByCode(unit.unitCode);
      expect(rowAfter, 'Bản ghi DV_001 vẫn tồn tại sau khi submit trùng').not.toBeNull();
      expect(rowAfter.id).toBe(rowBefore.id);
      return;
    }

    await fillOrganizationUnitForm(page, unit);

    if (testCase.expected.valid) {
      const responsePromise = waitForCreateResponse(page);
      await submitAndExpectSuccess(page, unit);
      const response = await responsePromise;
      await expectApiSuccess(response, testCase);
      expectPersistedUnit(unit);
      return;
    }

    await submitAndExpectValidationError(page, testCase);
    expect(postCount(), `${testCase.id} không được gửi request khi validate ở UI thất bại`).toBe(0);
    expectNoUnitCreated(unit.unitCode);

    const apiResponse = await request.post(API_PATH, { data: unit });
    await expectApiValidationError(apiResponse, testCase);
    expectNoUnitCreated(unit.unitCode);
  });
}
