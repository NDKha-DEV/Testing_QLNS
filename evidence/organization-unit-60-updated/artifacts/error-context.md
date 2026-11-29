# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: organization-unit-prototype.spec.js >> TC49 - Website http://a.v thiếu cấu trúc tên miền
- Location: e2e\organization-unit-prototype.spec.js:30:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  getByTestId('validation-error')
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" getByTestId('validation-error') with timeout 5000ms
  - waiting for getByTestId('validation-error')
    14 × locator resolved to <div class="alert error hidden" data-testid="validation-error"></div>
       - unexpected value "hidden"

```

```yaml
- banner:
  - link "QLNS Demo":
    - /url: "#/employees"
  - navigation:
    - link "Danh sách nhân sự":
      - /url: "#/employees"
    - link "Thêm nhân sự":
      - /url: "#/employees/new"
    - link "Đơn vị tổ chức":
      - /url: "#/organization-units/new"
    - link "Hệ số lương":
      - /url: "#/salary-coefficients/new"
    - link "Tài khoản":
      - /url: "#/user-accounts/new"
- main:
  - heading "Thêm mới đơn vị tổ chức" [level=1]
  - strong: Tạo đơn vị thành công
  - text: "Mã đơn vị: TC49MX0U08U5978 Tên đơn vị: Phòng Tổ chức Cán bộ Trạng thái: Đang hoạt động"
  - group "Thông tin đơn vị":
    - text: Thông tin đơn vị Tên đơn vị
    - textbox "Tên đơn vị": Phòng Tổ chức Cán bộ
    - text: Mã đơn vị
    - textbox "Mã đơn vị": TC49MX0U08U5978
    - text: Loại đơn vị
    - combobox "Loại đơn vị":
      - option "-- Chọn --"
      - option "Khoa"
      - option "Phòng" [selected]
      - option "Ban"
      - option "Bộ môn"
    - text: Email
    - textbox "Email": tc49emx0u08u5183@example.com
    - text: Số điện thoại (0 + 9 chữ số)
    - textbox "Số điện thoại (0 + 9 chữ số)": "0912345678"
    - text: Website (http/https, không bắt buộc)
    - textbox "Website (http/https, không bắt buộc)": http://a.v
    - text: Địa chỉ (không bắt buộc)
    - textbox "Địa chỉ (không bắt buộc)": Hà Nội
    - text: ID đơn vị cha (không bắt buộc)
    - textbox "ID đơn vị cha (không bắt buộc)"
  - button "Thêm mới đơn vị tổ chức"
```

# Test source

```ts
  1   | const fs = require('node:fs');
  2   | const os = require('node:os');
  3   | const path = require('node:path');
  4   | const Database = require('better-sqlite3');
  5   | const { expect } = require('@playwright/test');
  6   | 
  7   | const SINGLE_CHAR_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  8   | 
  9   | function databasePath() {
  10  |   const directory = process.env.QLNS_UI_TEST_TEMP_DIR ||
  11  |     path.join(os.tmpdir(), 'opencode', 'qlns-ui-test');
  12  |   return path.join(directory, 'test.sqlite');
  13  | }
  14  | 
  15  | function findUnitByCode(unitCode) {
  16  |   const file = databasePath();
  17  |   if (!fs.existsSync(file)) {
  18  |     return null;
  19  |   }
  20  |   const database = new Database(file, { readonly: true, fileMustExist: true });
  21  |   try {
  22  |     return database.prepare(`
  23  |       SELECT id, unit_name AS unitName, unit_code AS unitCode,
  24  |         unit_type AS unitType, email, phone, website, address, status
  25  |       FROM organization_units WHERE unit_code = ?
  26  |     `).get(unitCode) || null;
  27  |   } finally {
  28  |     database.close();
  29  |   }
  30  | }
  31  | 
  32  | function availableSingleCharCode() {
  33  |   for (const candidate of SINGLE_CHAR_POOL) {
  34  |     if (findUnitByCode(candidate) === null) {
  35  |       return candidate;
  36  |     }
  37  |   }
  38  |   throw new Error('Không còn mã đơn vị 1 ký tự chưa sử dụng.');
  39  | }
  40  | 
  41  | function expectExactMessage(actualText, expected, label) {
  42  |   const text = String(actualText || '').trim();
  43  |   expect(
  44  |     text,
  45  |     `${label} | Expected: "${expected.message}" | Actual: "${text}"`
  46  |   ).toBe(expected.message);
  47  | }
  48  | 
  49  | async function fillOrganizationUnitForm(page, unit) {
  50  |   await page.goto('/#/organization-units/new');
  51  |   await expect(page.getByTestId('organization-unit-form')).toBeVisible();
  52  |   await page.getByTestId('unit-name-input').fill(unit.unitName);
  53  |   await page.getByTestId('unit-code-input').fill(unit.unitCode);
  54  |   await page.getByTestId('unit-type-select').selectOption(unit.unitType);
  55  |   await page.getByTestId('unit-email-input').fill(unit.email);
  56  |   await page.getByTestId('unit-phone-input').fill(unit.phone);
  57  |   await page.getByTestId('unit-website-input').fill(unit.website);
  58  |   await page.getByTestId('unit-address-input').fill(unit.address);
  59  | }
  60  | 
  61  | async function trackPostRequests(page) {
  62  |   let count = 0;
  63  |   await page.route('**/api/organization-units', async (route) => {
  64  |     if (route.request().method() === 'POST') {
  65  |       count += 1;
  66  |     }
  67  |     await route.continue();
  68  |   });
  69  |   return () => count;
  70  | }
  71  | 
  72  | async function submitAndExpectValidationError(page, testCase) {
  73  |   await page.getByTestId('submit-button').click();
> 74  |   await expect(page.getByTestId('validation-error')).toBeVisible();
      |                                                      ^ Error: expect(locator).toBeVisible() failed
  75  |   const actualText = await page.getByTestId(`error-${testCase.expected.field}`).textContent();
  76  |   expectExactMessage(actualText, testCase.expected, `${testCase.id} - ${testCase.description}`);
  77  |   await expect(page.getByTestId('api-error')).toBeHidden();
  78  |   await expect(page.getByTestId('success-message')).toBeHidden();
  79  |   return actualText;
  80  | }
  81  | 
  82  | async function expectApiValidationError(response, testCase) {
  83  |   expect(
  84  |     response.status(),
  85  |     `${testCase.id} phải trả HTTP ${testCase.expected.status}`
  86  |   ).toBe(testCase.expected.status);
  87  |   const body = await response.json();
  88  |   expect(
  89  |     body.message,
  90  |     `${testCase.id} body.message | Expected: "${testCase.expected.message}" | Actual: "${body.message}"`
  91  |   ).toBe(testCase.expected.message);
  92  |   const fieldErrors = body.errors || [];
  93  |   expect(
  94  |     fieldErrors.map((error) => error.field),
  95  |     `${testCase.id} thiếu field lỗi ${testCase.expected.field}`
  96  |   ).toContain(testCase.expected.field);
  97  |   const fieldError = fieldErrors.find((error) => error.field === testCase.expected.field);
  98  |   expectExactMessage(fieldError.message, testCase.expected, `${testCase.id} - ${testCase.description}`);
  99  |   return body;
  100 | }
  101 | 
  102 | async function expectApiSuccess(response, testCase) {
  103 |   expect(
  104 |     response.status(),
  105 |     `${testCase.id} phải trả HTTP ${testCase.expected.status}`
  106 |   ).toBe(testCase.expected.status);
  107 |   const body = await response.json();
  108 |   expect(
  109 |     body.message,
  110 |     `${testCase.id} body.message | Expected: "${testCase.expected.message}" | Actual: "${body.message}"`
  111 |   ).toBe(testCase.expected.message);
  112 |   return body;
  113 | }
  114 | 
  115 | async function submitAndExpectSuccess(page, unit) {
  116 |   await page.getByTestId('submit-button').click();
  117 |   await expect(page.getByTestId('success-message')).toBeVisible();
  118 |   await expect(page.getByTestId('success-message').locator('strong'))
  119 |     .toHaveText('Tạo đơn vị thành công');
  120 |   await expect(page.getByTestId('created-unit-code')).toHaveText(unit.unitCode);
  121 |   await expect(page.getByTestId('created-unit-name')).toHaveText(unit.unitName);
  122 |   await expect(page.getByTestId('created-unit-status')).toHaveText('Đang hoạt động');
  123 |   await expect(page.getByTestId('api-error')).toBeHidden();
  124 |   await expect(page.getByTestId('submit-loading')).toBeHidden();
  125 | }
  126 | 
  127 | function expectPersistedUnit(unit) {
  128 |   const row = findUnitByCode(unit.unitCode);
  129 |   expect(row, `Không tìm thấy bản ghi đã tạo với mã ${unit.unitCode}`).not.toBeNull();
  130 |   expect(row).toMatchObject({
  131 |     unitName: unit.unitName,
  132 |     unitCode: unit.unitCode,
  133 |     unitType: unit.unitType,
  134 |     email: unit.email,
  135 |     phone: unit.phone,
  136 |     website: unit.website === '' ? null : unit.website,
  137 |     address: unit.address === '' ? null : unit.address,
  138 |     status: 'Đang hoạt động'
  139 |   });
  140 |   return row;
  141 | }
  142 | 
  143 | function expectNoUnitCreated(unitCode) {
  144 |   expect(findUnitByCode(unitCode), `Mã ${unitCode} không được tạo bởi test không hợp lệ`)
  145 |     .toBeNull();
  146 | }
  147 | 
  148 | module.exports = {
  149 |   findUnitByCode,
  150 |   availableSingleCharCode,
  151 |   fillOrganizationUnitForm,
  152 |   trackPostRequests,
  153 |   submitAndExpectValidationError,
  154 |   expectApiValidationError,
  155 |   expectApiSuccess,
  156 |   submitAndExpectSuccess,
  157 |   expectPersistedUnit,
  158 |   expectNoUnitCreated
  159 | };
  160 | 
```