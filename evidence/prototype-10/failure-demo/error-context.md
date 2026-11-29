# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: organization-unit-prototype.spec.js >> Prototype Organization Unit - 10 test cases black-box >> TC01 - Tên đơn vị để trống
- Location: e2e\organization-unit-prototype.spec.js:29:3

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('error-unitName')
Expected: "ASSERTION_SAI_DE_CHUNG_MINH"
Received: "Vui lòng nhập tên đơn vị"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('error-unitName') with timeout 5000ms
  - waiting for getByTestId('error-unitName')
    14 × locator resolved to <div class="field-error" data-testid="error-unitName">Vui lòng nhập tên đơn vị</div>
       - unexpected value "Vui lòng nhập tên đơn vị"

```

```yaml
- text: Vui lòng nhập tên đơn vị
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
  41  | async function fillOrganizationUnitForm(page, unit) {
  42  |   await page.goto('/#/organization-units/new');
  43  |   await expect(page.getByTestId('organization-unit-form')).toBeVisible();
  44  |   await page.getByTestId('unit-name-input').fill(unit.unitName);
  45  |   await page.getByTestId('unit-code-input').fill(unit.unitCode);
  46  |   await page.getByTestId('unit-type-select').selectOption(unit.unitType);
  47  |   await page.getByTestId('unit-email-input').fill(unit.email);
  48  |   await page.getByTestId('unit-phone-input').fill(unit.phone);
  49  |   await page.getByTestId('unit-website-input').fill(unit.website);
  50  |   await page.getByTestId('unit-address-input').fill(unit.address);
  51  | }
  52  | 
  53  | async function trackPostRequests(page) {
  54  |   let count = 0;
  55  |   await page.route('**/api/organization-units', async (route) => {
  56  |     if (route.request().method() === 'POST') {
  57  |       count += 1;
  58  |     }
  59  |     await route.continue();
  60  |   });
  61  |   return () => count;
  62  | }
  63  | 
  64  | async function submitAndExpectValidationError(page, field, message) {
  65  |   await page.getByTestId('submit-button').click();
  66  |   await expect(page.getByTestId('validation-error')).toBeVisible();
> 67  |   await expect(page.getByTestId(`error-${field}`)).toHaveText(message);
      |                                                    ^ Error: expect(locator).toHaveText(expected) failed
  68  |   await expect(page.getByTestId('api-error')).toBeHidden();
  69  |   await expect(page.getByTestId('success-message')).toBeHidden();
  70  | }
  71  | 
  72  | async function submitAndExpectSuccess(page, unit) {
  73  |   await page.getByTestId('submit-button').click();
  74  |   await expect(page.getByTestId('success-message')).toBeVisible();
  75  |   await expect(page.getByTestId('created-unit-code')).toHaveText(unit.unitCode);
  76  |   await expect(page.getByTestId('created-unit-name')).toHaveText(unit.unitName);
  77  |   await expect(page.getByTestId('created-unit-status')).toHaveText('Đang hoạt động');
  78  |   await expect(page.getByTestId('api-error')).toBeHidden();
  79  |   await expect(page.getByTestId('submit-loading')).toBeHidden();
  80  | }
  81  | 
  82  | function expectPersistedUnit(unit) {
  83  |   const row = findUnitByCode(unit.unitCode);
  84  |   expect(row, `Không tìm thấy bản ghi đã tạo với mã ${unit.unitCode}`).not.toBeNull();
  85  |   expect(row).toMatchObject({
  86  |     unitName: unit.unitName,
  87  |     unitCode: unit.unitCode,
  88  |     unitType: unit.unitType,
  89  |     email: unit.email,
  90  |     phone: unit.phone,
  91  |     website: unit.website,
  92  |     address: unit.address,
  93  |     status: 'Đang hoạt động'
  94  |   });
  95  |   return row;
  96  | }
  97  | 
  98  | function expectNoUnitCreated(unitCode) {
  99  |   expect(findUnitByCode(unitCode), `Mã ${unitCode} không được tạo bởi test không hợp lệ`)
  100 |     .toBeNull();
  101 | }
  102 | 
  103 | module.exports = {
  104 |   findUnitByCode,
  105 |   availableSingleCharCode,
  106 |   fillOrganizationUnitForm,
  107 |   trackPostRequests,
  108 |   submitAndExpectValidationError,
  109 |   submitAndExpectSuccess,
  110 |   expectPersistedUnit,
  111 |   expectNoUnitCreated
  112 | };
  113 | 
```