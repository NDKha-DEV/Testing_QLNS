const { test } = require('@playwright/test');
const { cases, buildEmployeeCase } = require('./test-data/employee-cases');
const {
  countEmployees,
  fillEmployeeForm,
  submitAndExpectValidationError,
  submitAndExpectSuccess,
  expectCreatedDetail,
  expectPersistedEmployee,
  expectNoAdditionalEmployee,
  postEmployee,
  createSeedEmployee,
  expectApiValidationError
} = require('./helpers/employee.helper');

for (const testCase of Object.values(cases)) {
  const suffix = testCase.method === 'API' ? ' [API]' : '';
  test(`${testCase.id} - ${testCase.variable} - ${testCase.rule}${suffix}`, async ({ page, request }) => {
    const builtCase = buildEmployeeCase(testCase);

    if (testCase.precondition) {
      await createSeedEmployee(request, builtCase);
    }
    const countBefore = countEmployees();

    if (testCase.method === 'API') {
      const response = await postEmployee(request, builtCase);
      await expectApiValidationError(response, testCase);
      expectNoAdditionalEmployee(countBefore);
      return;
    }

    await fillEmployeeForm(page, builtCase);

    if (testCase.expected.valid) {
      await submitAndExpectSuccess(page);
      await expectCreatedDetail(page, builtCase);
      expectPersistedEmployee(builtCase);
      return;
    }

    await submitAndExpectValidationError(page, testCase);
    expectNoAdditionalEmployee(countBefore);
  });
}
