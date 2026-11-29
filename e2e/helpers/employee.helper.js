const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Database = require('better-sqlite3');
const { expect } = require('@playwright/test');

const ASPECT_PATTERNS = {
  required: /không được để trống|bắt buộc nhập/i,
  requiredOrWhitespace: /không được để trống|chỉ (?:chứa|gồm) khoảng trắng/i,
  lettersOnly: /chữ cái và khoảng trắng|chỉ được chứa chữ/i,
  genderAllowed: /giá trị giới tính không hợp lệ|không thuộc danh sách/i,
  genderSingle: /chỉ được chọn (?:1|một) giá trị/i,
  age18: /đủ 18 tuổi/i,
  dateFormat: /DD\/MM\/YYYY|đúng định dạng/i,
  invalidCalendarDate: /ngày không hợp lệ|không tồn tại trên lịch/i,
  duplicate: /đã tồn tại/i,
  emailFormat: /email không đúng định dạng|sai định dạng email/i,
  phoneLength: /10 chữ số/i,
  specialChars: /ký tự đặc biệt|nội dung không hợp lệ/i,
  nationalIdLength: /12 chữ số/i,
  nationalIdSpace: /không được chứa khoảng trắng/i,
  workFromBeforeTo: /nhỏ hơn hoặc bằng/i,
  workFromToday: /từ ngày phải nhỏ hơn ngày hiện tại/i,
  emptyFile: /file rỗng|dung lượng (?:file|ảnh) không hợp lệ/i,
  fileFormatImage: /định dạng ảnh không hợp lệ/i,
  fileSizeImage: /nhỏ hơn 5MB/i,
  fileFormatDoc: /chỉ chấp nhận PDF|định dạng file không hợp lệ/i,
  fileSizeDoc: /nhỏ hơn 10MB/i
};

function databasePath() {
  const directory = process.env.QLNS_UI_TEST_TEMP_DIR ||
    path.join(os.tmpdir(), 'opencode', 'qlns-ui-test');
  return path.join(directory, 'test.sqlite');
}

function withDatabase(run) {
  const file = databasePath();
  if (!fs.existsSync(file)) {
    return null;
  }
  const database = new Database(file, { readonly: true, fileMustExist: true });
  try {
    return run(database);
  } finally {
    database.close();
  }
}

function countEmployees() {
  return withDatabase((database) =>
    database.prepare('SELECT COUNT(*) AS count FROM employee').get().count
  ) || 0;
}

function findEmployeeByEmail(email) {
  return withDatabase((database) => {
    const employee = database.prepare(`
      SELECT id, employee_code AS employeeCode, full_name AS fullName,
        gender, birth_date AS birthDate, hometown, email, phone, address,
        national_id AS nationalId, contract_status AS contractStatus,
        work_status AS workStatus
      FROM employee WHERE email = ?
    `).get(email);
    if (!employee) {
      return null;
    }
    employee.historyCount = database.prepare(
      'SELECT COUNT(*) AS count FROM employee_history WHERE employee_id = ?'
    ).get(employee.id).count;
    employee.workHistoryCount = database.prepare(
      'SELECT COUNT(*) AS count FROM employee_work_history WHERE employee_id = ?'
    ).get(employee.id).count;
    employee.degreeCount = database.prepare(
      'SELECT COUNT(*) AS count FROM employee_degree WHERE employee_id = ?'
    ).get(employee.id).count;
    employee.fileCount = database.prepare(
      'SELECT COUNT(*) AS count FROM employee_file WHERE employee_id = ?'
    ).get(employee.id).count;
    return employee;
  });
}

function errorTestId(field) {
  return `error-${String(field).replace(/[^A-Za-z0-9]+/g, '-')}`;
}

function expectAspectMessages(actualText, expected, label) {
  const text = String(actualText || '');
  for (const aspect of expected.aspects) {
    const pattern = ASPECT_PATTERNS[aspect];
    expect(pattern, `Aspect "${aspect}" không có pattern để assert`).toBeDefined();
    expect(
      text,
      `${label} | Expected: ${expected.message} | Aspect: ${aspect} | Actual: "${text}"`
    ).toMatch(pattern);
  }
}

async function fillEmployeeForm(page, builtCase) {
  const employee = builtCase.employee;
  await page.goto('/#/employees/new');
  await expect(page.getByTestId('employee-form')).toBeVisible();

  await page.getByTestId('full-name-input').fill(employee.fullName);
  await page.getByTestId('gender-select').selectOption(employee.gender);
  await page.getByTestId('birth-date-input').fill(employee.birthDate);
  await page.getByTestId('hometown-input').fill(employee.hometown);
  await page.getByTestId('email-input').fill(employee.email);
  await page.getByTestId('phone-input').fill(employee.phone);
  await page.getByTestId('address-input').fill(employee.address);
  await page.getByTestId('national-id-input').fill(employee.nationalId);

  if (builtCase.portrait) {
    await page.getByTestId('portrait-input').setInputFiles(builtCase.portrait);
  }

  for (const [index, history] of employee.workHistories.entries()) {
    await page.getByTestId('add-work-history-button').click();
    const row = page.getByTestId('work-history-row').nth(index);
    await row.getByTestId('workplace-input').fill(history.workplace);
    await row.getByTestId('from-date-input').fill(history.fromDate);
    await row.getByTestId('to-date-input').fill(history.toDate);
  }

  for (const [index, degree] of employee.degrees.entries()) {
    await page.getByTestId('add-degree-button').click();
    const row = page.getByTestId('degree-row').nth(index);
    await row.getByTestId('degree-name-input').fill(degree.name);
    await row.getByTestId('degree-issuer-input').fill(degree.issuer);
    if (builtCase.degreeFile) {
      await row.getByTestId('degree-file-input').setInputFiles(builtCase.degreeFile);
    }
  }
}

async function submitAndExpectValidationError(page, testCase) {
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('validation-error')).toBeVisible();
  const actualText = await page.getByTestId(errorTestId(testCase.expected.field)).textContent();
  expectAspectMessages(actualText, testCase.expected, `${testCase.id} - ${testCase.variable}`);
  await expect(page.getByTestId('api-error')).toBeHidden();
  await expect(page.getByTestId('success-message')).toBeHidden();
  return actualText;
}

async function submitAndExpectSuccess(page) {
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('success-message')).toBeVisible();
  const code = await page.getByTestId('created-employee-code').textContent();
  expect(code).toMatch(/^NS\d{6}$/);
  await expect(page.getByTestId('api-error')).toBeHidden();
  await expect(page.getByTestId('submit-loading')).toBeHidden();
  return String(code);
}

async function expectCreatedDetail(page, builtCase) {
  await page.getByTestId('view-created-button').click();
  await expect(page.getByTestId('employee-detail')).toBeVisible();

  const employee = builtCase.employee;
  await expect(page.getByTestId('detail-full-name')).toHaveText(employee.fullName);
  await expect(page.getByTestId('detail-gender')).toHaveText(employee.gender);
  await expect(page.getByTestId('detail-birth-date')).toHaveText(employee.birthDate);
  await expect(page.getByTestId('detail-hometown')).toHaveText(employee.hometown);
  await expect(page.getByTestId('detail-email')).toHaveText(employee.email);
  await expect(page.getByTestId('detail-phone')).toHaveText(employee.phone);
  await expect(page.getByTestId('detail-address')).toHaveText(employee.address);
  await expect(page.getByTestId('detail-national-id')).toHaveText(employee.nationalId);
  await expect(page.getByTestId('detail-contract-status')).toHaveText('Chưa hợp đồng');
  await expect(page.getByTestId('detail-work-status')).toHaveText('Đang chờ xét');
  await expect(page.getByTestId('loading-state')).toHaveCount(0);

  const historyCount = employee.workHistories.length;
  await expect(page.getByTestId('detail-work-history-row')).toHaveCount(historyCount);
  if (historyCount > 0) {
    await expect(page.getByTestId('detail-work-history-row').first())
      .toContainText(employee.workHistories[0].workplace);
  }

  await expect(page.getByTestId('detail-degree-row')).toHaveCount(1);
  await expect(page.getByTestId('detail-degree-row').first())
    .toContainText(employee.degrees[0].name);
}

function expectPersistedEmployee(builtCase) {
  const employee = builtCase.employee;
  const row = findEmployeeByEmail(employee.email);
  expect(row, `Không tìm thấy hồ sơ đã tạo với email ${employee.email}`).not.toBeNull();
  expect(row).toMatchObject({
    fullName: employee.fullName,
    gender: employee.gender,
    birthDate: employee.birthDate,
    hometown: employee.hometown,
    email: employee.email,
    phone: employee.phone,
    address: employee.address,
    nationalId: employee.nationalId,
    contractStatus: 'Chưa hợp đồng',
    workStatus: 'Đang chờ xét'
  });
  expect(row.employeeCode).toMatch(/^NS\d{6}$/);
  expect(row.historyCount).toBe(1);
  expect(row.workHistoryCount).toBe(employee.workHistories.length);
  expect(row.degreeCount).toBe(1);
  expect(row.fileCount).toBe(2);
  return row;
}

function expectNoAdditionalEmployee(countBefore) {
  expect(
    countEmployees(),
    `Số hồ sơ tăng sau một test case không hợp lệ`
  ).toBe(countBefore);
}

function buildMultipart(builtCase) {
  const multipart = { employee: JSON.stringify(builtCase.employee) };
  if (builtCase.portrait) {
    multipart.portrait = builtCase.portrait;
  }
  if (builtCase.degreeFile) {
    multipart['degrees[0].file'] = builtCase.degreeFile;
  }
  return multipart;
}

async function postEmployee(request, builtCase) {
  return request.post('/api/employees', { multipart: buildMultipart(builtCase) });
}

async function createSeedEmployee(request, builtCase) {
  const response = await postEmployee(request, builtCase);
  expect(response.status(), 'Seed employee phải tạo thành công').toBe(201);
  return response.json();
}

async function expectApiValidationError(response, testCase) {
  expect(response.status(), `${testCase.id} phải trả status ${testCase.expectStatus}`)
    .toBe(testCase.expectStatus);
  const body = await response.json();
  const text = [body.message]
    .concat((body.errors || []).map((error) => error.message))
    .filter(Boolean)
    .join(' | ');
  const fields = (body.errors || []).map((error) => error.field);
  expect(fields, `${testCase.id} thiếu field lỗi ${testCase.expected.field}`)
    .toContain(testCase.expected.field);
  expectAspectMessages(text, testCase.expected, `${testCase.id} - ${testCase.variable}`);
  return body;
}

module.exports = {
  ASPECT_PATTERNS,
  countEmployees,
  findEmployeeByEmail,
  errorTestId,
  expectAspectMessages,
  fillEmployeeForm,
  submitAndExpectValidationError,
  submitAndExpectSuccess,
  expectCreatedDetail,
  expectPersistedEmployee,
  expectNoAdditionalEmployee,
  buildMultipart,
  postEmployee,
  createSeedEmployee,
  expectApiValidationError
};
