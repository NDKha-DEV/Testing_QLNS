# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: organization-unit-prototype.spec.js >> TC51 - Chuỗi 2049 ký tự a sai định dạng URL
- Location: e2e\organization-unit-prototype.spec.js:23:3

# Error details

```
Error: TC51 - Chuỗi 2049 ký tự a sai định dạng URL | Expected: Không hợp lệ — Báo lỗi URL không hợp lệ và vượt quá 2048 ký tự | Aspect: invalidUrl | Actual: "Website không vượt quá 2048 ký tự"

expect(received).toMatch(expected)

Expected pattern: /URL không hợp lệ|không đúng định dạng URL/i
Received string:  "Website không vượt quá 2048 ký tự"
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - banner [ref=e2]:
    - link "QLNS Demo" [ref=e3] [cursor=pointer]:
      - /url: "#/employees"
    - navigation [ref=e4]:
      - link "Danh sách nhân sự" [ref=e5] [cursor=pointer]:
        - /url: "#/employees"
      - link "Thêm nhân sự" [ref=e6] [cursor=pointer]:
        - /url: "#/employees/new"
      - link "Đơn vị tổ chức" [ref=e7] [cursor=pointer]:
        - /url: "#/organization-units/new"
      - link "Hệ số lương" [ref=e8] [cursor=pointer]:
        - /url: "#/salary-coefficients/new"
      - link "Tài khoản" [ref=e9] [cursor=pointer]:
        - /url: "#/user-accounts/new"
  - main [ref=e10]:
    - generic [ref=e11]:
      - heading "Thêm mới đơn vị tổ chức" [level=1] [ref=e13]
      - generic [ref=e14]:
        - generic [ref=e15]:
          - strong [ref=e16]: "Vui lòng kiểm tra dữ liệu:"
          - list [ref=e17]:
            - listitem [ref=e18]: "website: Website không vượt quá 2048 ký tự"
        - group "Thông tin đơn vị" [ref=e19]:
          - generic [ref=e21]:
            - generic [ref=e22]:
              - generic [ref=e23]: Tên đơn vị
              - textbox "Tên đơn vị" [ref=e24]: Phòng Tổ chức Cán bộ
            - generic [ref=e26]:
              - generic [ref=e27]: Mã đơn vị
              - textbox "Mã đơn vị" [ref=e28]: TC51MX0PHG0T674
            - generic [ref=e30]:
              - generic [ref=e31]: Loại đơn vị
              - combobox "Loại đơn vị" [ref=e32]:
                - option "-- Chọn --"
                - option "Khoa"
                - option "Phòng" [selected]
                - option "Ban"
                - option "Bộ môn"
            - generic [ref=e34]:
              - generic [ref=e35]: Email
              - textbox "Email" [ref=e36]: tc51emx0phg0t738@example.com
            - generic [ref=e38]:
              - generic [ref=e39]: Số điện thoại (0 + 9 chữ số)
              - textbox "Số điện thoại (0 + 9 chữ số)" [ref=e40]: "0912345678"
            - generic [ref=e42]:
              - generic [ref=e43]: Website (http/https, không bắt buộc)
              - textbox "Website (http/https, không bắt buộc)" [ref=e44]: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
              - generic [ref=e45]: Website không vượt quá 2048 ký tự
            - generic [ref=e46]:
              - generic [ref=e47]: Địa chỉ (không bắt buộc)
              - textbox "Địa chỉ (không bắt buộc)" [ref=e48]: Hà Nội
            - generic [ref=e50]:
              - generic [ref=e51]: ID đơn vị cha (không bắt buộc)
              - textbox "ID đơn vị cha (không bắt buộc)" [ref=e52]
        - button "Thêm mới đơn vị tổ chức" [active] [ref=e55] [cursor=pointer]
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
  9   | const ASPECT_PATTERNS = {
  10  |   required: /vui lòng nhập|vui lòng chọn|không (?:được )?để trống/i,
  11  |   whitespace: /chỉ (?:chứa|gồm) khoảng trắng|không được chỉ chứa khoảng trắng/i,
  12  |   controlChar: /ký tự điều khiển/i,
  13  |   tooLong100: /vượt quá 100 ký tự/i,
  14  |   tooLong20: /vượt quá 20 ký tự/i,
  15  |   invalidChar: /ký tự không hợp lệ/i,
  16  |   duplicate: /đã tồn tại/i,
  17  |   notAllowed: /không thuộc danh sách cho phép|ngoài danh sách/i,
  18  |   singleValue: /chỉ được chọn (?:1|một) giá trị/i,
  19  |   emailFormat: /username@domain|sai định dạng email|đúng định dạng email/i,
  20  |   space: /chứa khoảng trắng|có khoảng trắng/i,
  21  |   tooLong2048: /vượt quá 2048 ký tự/i,
  22  |   invalidUrl: /URL không hợp lệ|không đúng định dạng URL/i,
  23  |   phoneNonDigit: /không phải chữ số|chứa chữ cái/i,
  24  |   phoneLength: /độ dài không đúng 10 chữ số|đúng 10 chữ số/i,
  25  |   phoneLeadingZero: /không bắt đầu bằng 0/i,
  26  |   tooLong200: /vượt quá 200 ký tự/i
  27  | };
  28  | 
  29  | function databasePath() {
  30  |   const directory = process.env.QLNS_UI_TEST_TEMP_DIR ||
  31  |     path.join(os.tmpdir(), 'opencode', 'qlns-ui-test');
  32  |   return path.join(directory, 'test.sqlite');
  33  | }
  34  | 
  35  | function findUnitByCode(unitCode) {
  36  |   const file = databasePath();
  37  |   if (!fs.existsSync(file)) {
  38  |     return null;
  39  |   }
  40  |   const database = new Database(file, { readonly: true, fileMustExist: true });
  41  |   try {
  42  |     return database.prepare(`
  43  |       SELECT id, unit_name AS unitName, unit_code AS unitCode,
  44  |         unit_type AS unitType, email, phone, website, address, status
  45  |       FROM organization_units WHERE unit_code = ?
  46  |     `).get(unitCode) || null;
  47  |   } finally {
  48  |     database.close();
  49  |   }
  50  | }
  51  | 
  52  | function availableSingleCharCode() {
  53  |   for (const candidate of SINGLE_CHAR_POOL) {
  54  |     if (findUnitByCode(candidate) === null) {
  55  |       return candidate;
  56  |     }
  57  |   }
  58  |   throw new Error('Không còn mã đơn vị 1 ký tự chưa sử dụng.');
  59  | }
  60  | 
  61  | function expectAspectMessages(actualText, expected, label) {
  62  |   const text = String(actualText || '');
  63  |   for (const aspect of expected.aspects) {
  64  |     const pattern = ASPECT_PATTERNS[aspect];
  65  |     expect(pattern, `Aspect "${aspect}" không có pattern để assert`).toBeDefined();
  66  |     expect(
  67  |       text,
  68  |       `${label} | Expected: ${expected.message} | Aspect: ${aspect} | Actual: "${text}"`
> 69  |     ).toMatch(pattern);
      |       ^ Error: TC51 - Chuỗi 2049 ký tự a sai định dạng URL | Expected: Không hợp lệ — Báo lỗi URL không hợp lệ và vượt quá 2048 ký tự | Aspect: invalidUrl | Actual: "Website không vượt quá 2048 ký tự"
  70  |   }
  71  | }
  72  | 
  73  | async function fillOrganizationUnitForm(page, unit) {
  74  |   await page.goto('/#/organization-units/new');
  75  |   await expect(page.getByTestId('organization-unit-form')).toBeVisible();
  76  |   await page.getByTestId('unit-name-input').fill(unit.unitName);
  77  |   await page.getByTestId('unit-code-input').fill(unit.unitCode);
  78  |   await page.getByTestId('unit-type-select').selectOption(unit.unitType);
  79  |   await page.getByTestId('unit-email-input').fill(unit.email);
  80  |   await page.getByTestId('unit-phone-input').fill(unit.phone);
  81  |   await page.getByTestId('unit-website-input').fill(unit.website);
  82  |   await page.getByTestId('unit-address-input').fill(unit.address);
  83  | }
  84  | 
  85  | async function trackPostRequests(page) {
  86  |   let count = 0;
  87  |   await page.route('**/api/organization-units', async (route) => {
  88  |     if (route.request().method() === 'POST') {
  89  |       count += 1;
  90  |     }
  91  |     await route.continue();
  92  |   });
  93  |   return () => count;
  94  | }
  95  | 
  96  | async function submitAndExpectValidationError(page, testCase) {
  97  |   await page.getByTestId('submit-button').click();
  98  |   await expect(page.getByTestId('validation-error')).toBeVisible();
  99  |   const actualText = await page.getByTestId(`error-${testCase.expected.field}`).textContent();
  100 |   expectAspectMessages(actualText, testCase.expected, `${testCase.id} - ${testCase.description}`);
  101 |   await expect(page.getByTestId('api-error')).toBeHidden();
  102 |   await expect(page.getByTestId('success-message')).toBeHidden();
  103 |   return actualText;
  104 | }
  105 | 
  106 | async function expectApiValidationError(response, testCase) {
  107 |   expect(response.status(), `${testCase.id} phải trả status 400`).toBe(400);
  108 |   const body = await response.json();
  109 |   const messages = [body.message]
  110 |     .concat((body.errors || []).map((error) => error.message))
  111 |     .filter(Boolean)
  112 |     .join(' | ');
  113 |   const fields = (body.errors || []).map((error) => error.field);
  114 |   expect(fields, `${testCase.id} thiếu field lỗi ${testCase.expected.field}`)
  115 |     .toContain(testCase.expected.field);
  116 |   expectAspectMessages(messages, testCase.expected, `${testCase.id} - ${testCase.description}`);
  117 |   return body;
  118 | }
  119 | 
  120 | async function submitAndExpectSuccess(page, unit) {
  121 |   await page.getByTestId('submit-button').click();
  122 |   await expect(page.getByTestId('success-message')).toBeVisible();
  123 |   await expect(page.getByTestId('created-unit-code')).toHaveText(unit.unitCode);
  124 |   await expect(page.getByTestId('created-unit-name')).toHaveText(unit.unitName);
  125 |   await expect(page.getByTestId('created-unit-status')).toHaveText('Đang hoạt động');
  126 |   await expect(page.getByTestId('api-error')).toBeHidden();
  127 |   await expect(page.getByTestId('submit-loading')).toBeHidden();
  128 | }
  129 | 
  130 | function expectPersistedUnit(unit) {
  131 |   const row = findUnitByCode(unit.unitCode);
  132 |   expect(row, `Không tìm thấy bản ghi đã tạo với mã ${unit.unitCode}`).not.toBeNull();
  133 |   expect(row).toMatchObject({
  134 |     unitName: unit.unitName,
  135 |     unitCode: unit.unitCode,
  136 |     unitType: unit.unitType,
  137 |     email: unit.email,
  138 |     phone: unit.phone,
  139 |     website: unit.website === '' ? null : unit.website,
  140 |     address: unit.address === '' ? null : unit.address,
  141 |     status: 'Đang hoạt động'
  142 |   });
  143 |   return row;
  144 | }
  145 | 
  146 | function expectNoUnitCreated(unitCode) {
  147 |   expect(findUnitByCode(unitCode), `Mã ${unitCode} không được tạo bởi test không hợp lệ`)
  148 |     .toBeNull();
  149 | }
  150 | 
  151 | module.exports = {
  152 |   findUnitByCode,
  153 |   availableSingleCharCode,
  154 |   expectAspectMessages,
  155 |   fillOrganizationUnitForm,
  156 |   trackPostRequests,
  157 |   submitAndExpectValidationError,
  158 |   expectApiValidationError,
  159 |   submitAndExpectSuccess,
  160 |   expectPersistedUnit,
  161 |   expectNoUnitCreated
  162 | };
  163 | 
```