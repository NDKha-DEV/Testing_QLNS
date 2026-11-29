# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee-72.spec.js >> TC56 - Từ ngày – Đến ngày - R4
- Location: e2e\employee-72.spec.js:18:3

# Error details

```
Error: TC56 - Từ ngày – Đến ngày | Expected: Không hợp lệ — Báo lỗi Từ ngày phải nhỏ hơn hoặc bằng Đến ngày và nhỏ hơn ngày hiện tại | Aspect: workFromToday | Actual: "Từ ngày phải nhỏ hơn hoặc bằng Đến ngày."

expect(received).toMatch(expected)

Expected pattern: /từ ngày phải nhỏ hơn ngày hiện tại/i
Received string:  "Từ ngày phải nhỏ hơn hoặc bằng Đến ngày."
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
      - generic [ref=e12]:
        - heading "Thêm nhân sự" [level=1] [ref=e13]
        - button "Về danh sách" [ref=e15] [cursor=pointer]
      - generic [ref=e16]:
        - generic [ref=e17]:
          - strong [ref=e18]: "Vui lòng kiểm tra dữ liệu:"
          - list [ref=e19]:
            - listitem [ref=e20]: "workHistories[0].fromDate: Từ ngày phải nhỏ hơn hoặc bằng Đến ngày."
        - group "Ảnh chân dung" [ref=e21]:
          - generic [ref=e23]:
            - generic [ref=e24]: Ảnh PNG/JPG/JPEG (< 5MB)
            - button "Ảnh PNG/JPG/JPEG (< 5MB)" [ref=e25]
        - group "Thông tin cá nhân" [ref=e27]:
          - generic [ref=e29]:
            - generic [ref=e30]:
              - generic [ref=e31]: Họ và tên
              - textbox "Họ và tên" [ref=e32]: Nguyễn Văn An
            - generic [ref=e34]:
              - generic [ref=e35]: Giới tính
              - combobox "Giới tính" [ref=e36]:
                - option "-- Chọn --"
                - option "Nam" [selected]
                - option "Nữ"
            - generic [ref=e38]:
              - generic [ref=e39]: Ngày sinh (DD/MM/YYYY)
              - textbox "Ngày sinh (DD/MM/YYYY)" [ref=e40]:
                - /placeholder: DD/MM/YYYY
                - text: 08/10/1990
            - generic [ref=e42]:
              - generic [ref=e43]: Quê quán
              - textbox "Quê quán" [ref=e44]: Hà Nội
            - generic [ref=e46]:
              - generic [ref=e47]: Email
              - textbox "Email" [ref=e48]: tc56-92407002@example.com
            - generic [ref=e50]:
              - generic [ref=e51]: Số điện thoại
              - textbox "Số điện thoại" [ref=e52]: "0992850466"
            - generic [ref=e54]:
              - generic [ref=e55]: Địa chỉ
              - textbox "Địa chỉ" [ref=e56]: Số 1 Hà Nội
            - generic [ref=e58]:
              - generic [ref=e59]: CCCD
              - textbox "CCCD" [ref=e60]: "001200567002"
        - group "Quá trình công tác" [ref=e62]:
          - generic [ref=e65]:
            - generic [ref=e66]:
              - generic [ref=e67]: Nơi công tác
              - textbox "Nơi công tác" [ref=e68]: Công ty Cổ phần Công nghệ ABC
            - generic [ref=e70]:
              - generic [ref=e71]: Từ ngày
              - textbox "Từ ngày" [ref=e72]:
                - /placeholder: DD/MM/YYYY
                - text: 28/11/2026
              - generic [ref=e73]: Từ ngày phải nhỏ hơn hoặc bằng Đến ngày.
            - generic [ref=e74]:
              - generic [ref=e75]: Đến ngày
              - textbox "Đến ngày" [ref=e76]:
                - /placeholder: DD/MM/YYYY
                - text: 27/11/2026
            - button "Xóa" [ref=e78] [cursor=pointer]
          - button "+ Thêm dòng công tác" [ref=e79] [cursor=pointer]
        - group "Bằng cấp" [ref=e80]:
          - generic [ref=e83]:
            - generic [ref=e84]:
              - generic [ref=e85]: Tên bằng
              - textbox "Tên bằng" [ref=e86]: Cử nhân
            - generic [ref=e88]:
              - generic [ref=e89]: Nơi cấp
              - textbox "Nơi cấp" [ref=e90]: Đại học Bách khoa
            - generic [ref=e92]:
              - generic [ref=e93]: File PDF
              - button "File PDF" [ref=e94]
            - button "Xóa" [ref=e96] [cursor=pointer]
          - button "+ Thêm bằng cấp" [ref=e97] [cursor=pointer]
        - button "Lưu hồ sơ" [active] [ref=e99] [cursor=pointer]
```

# Test source

```ts
  1   | const fs = require('node:fs');
  2   | const os = require('node:os');
  3   | const path = require('node:path');
  4   | const Database = require('better-sqlite3');
  5   | const { expect } = require('@playwright/test');
  6   | 
  7   | const ASPECT_PATTERNS = {
  8   |   required: /không được để trống|bắt buộc nhập/i,
  9   |   requiredOrWhitespace: /không được để trống|chỉ (?:chứa|gồm) khoảng trắng/i,
  10  |   lettersOnly: /chữ cái và khoảng trắng|chỉ được chứa chữ/i,
  11  |   genderAllowed: /giá trị giới tính không hợp lệ|không thuộc danh sách/i,
  12  |   genderSingle: /chỉ được chọn (?:1|một) giá trị/i,
  13  |   age18: /đủ 18 tuổi/i,
  14  |   dateFormat: /DD\/MM\/YYYY|đúng định dạng/i,
  15  |   invalidCalendarDate: /ngày không hợp lệ|không tồn tại trên lịch/i,
  16  |   duplicate: /đã tồn tại/i,
  17  |   emailFormat: /email không đúng định dạng|sai định dạng email/i,
  18  |   phoneLength: /10 chữ số/i,
  19  |   specialChars: /ký tự đặc biệt|nội dung không hợp lệ/i,
  20  |   nationalIdLength: /12 chữ số/i,
  21  |   nationalIdSpace: /không được chứa khoảng trắng/i,
  22  |   workFromBeforeTo: /nhỏ hơn hoặc bằng/i,
  23  |   workFromToday: /từ ngày phải nhỏ hơn ngày hiện tại/i,
  24  |   emptyFile: /file rỗng|dung lượng (?:file|ảnh) không hợp lệ/i,
  25  |   fileFormatImage: /định dạng ảnh không hợp lệ/i,
  26  |   fileSizeImage: /nhỏ hơn 5MB/i,
  27  |   fileFormatDoc: /chỉ chấp nhận PDF|định dạng file không hợp lệ/i,
  28  |   fileSizeDoc: /nhỏ hơn 10MB/i
  29  | };
  30  | 
  31  | function databasePath() {
  32  |   const directory = process.env.QLNS_UI_TEST_TEMP_DIR ||
  33  |     path.join(os.tmpdir(), 'opencode', 'qlns-ui-test');
  34  |   return path.join(directory, 'test.sqlite');
  35  | }
  36  | 
  37  | function withDatabase(run) {
  38  |   const file = databasePath();
  39  |   if (!fs.existsSync(file)) {
  40  |     return null;
  41  |   }
  42  |   const database = new Database(file, { readonly: true, fileMustExist: true });
  43  |   try {
  44  |     return run(database);
  45  |   } finally {
  46  |     database.close();
  47  |   }
  48  | }
  49  | 
  50  | function countEmployees() {
  51  |   return withDatabase((database) =>
  52  |     database.prepare('SELECT COUNT(*) AS count FROM employee').get().count
  53  |   ) || 0;
  54  | }
  55  | 
  56  | function findEmployeeByEmail(email) {
  57  |   return withDatabase((database) => {
  58  |     const employee = database.prepare(`
  59  |       SELECT id, employee_code AS employeeCode, full_name AS fullName,
  60  |         gender, birth_date AS birthDate, hometown, email, phone, address,
  61  |         national_id AS nationalId, contract_status AS contractStatus,
  62  |         work_status AS workStatus
  63  |       FROM employee WHERE email = ?
  64  |     `).get(email);
  65  |     if (!employee) {
  66  |       return null;
  67  |     }
  68  |     employee.historyCount = database.prepare(
  69  |       'SELECT COUNT(*) AS count FROM employee_history WHERE employee_id = ?'
  70  |     ).get(employee.id).count;
  71  |     employee.workHistoryCount = database.prepare(
  72  |       'SELECT COUNT(*) AS count FROM employee_work_history WHERE employee_id = ?'
  73  |     ).get(employee.id).count;
  74  |     employee.degreeCount = database.prepare(
  75  |       'SELECT COUNT(*) AS count FROM employee_degree WHERE employee_id = ?'
  76  |     ).get(employee.id).count;
  77  |     employee.fileCount = database.prepare(
  78  |       'SELECT COUNT(*) AS count FROM employee_file WHERE employee_id = ?'
  79  |     ).get(employee.id).count;
  80  |     return employee;
  81  |   });
  82  | }
  83  | 
  84  | function errorTestId(field) {
  85  |   return `error-${String(field).replace(/[^A-Za-z0-9]+/g, '-')}`;
  86  | }
  87  | 
  88  | function expectAspectMessages(actualText, expected, label) {
  89  |   const text = String(actualText || '');
  90  |   for (const aspect of expected.aspects) {
  91  |     const pattern = ASPECT_PATTERNS[aspect];
  92  |     expect(pattern, `Aspect "${aspect}" không có pattern để assert`).toBeDefined();
  93  |     expect(
  94  |       text,
  95  |       `${label} | Expected: ${expected.message} | Aspect: ${aspect} | Actual: "${text}"`
> 96  |     ).toMatch(pattern);
      |       ^ Error: TC56 - Từ ngày – Đến ngày | Expected: Không hợp lệ — Báo lỗi Từ ngày phải nhỏ hơn hoặc bằng Đến ngày và nhỏ hơn ngày hiện tại | Aspect: workFromToday | Actual: "Từ ngày phải nhỏ hơn hoặc bằng Đến ngày."
  97  |   }
  98  | }
  99  | 
  100 | async function fillEmployeeForm(page, builtCase) {
  101 |   const employee = builtCase.employee;
  102 |   await page.goto('/#/employees/new');
  103 |   await expect(page.getByTestId('employee-form')).toBeVisible();
  104 | 
  105 |   await page.getByTestId('full-name-input').fill(employee.fullName);
  106 |   await page.getByTestId('gender-select').selectOption(employee.gender);
  107 |   await page.getByTestId('birth-date-input').fill(employee.birthDate);
  108 |   await page.getByTestId('hometown-input').fill(employee.hometown);
  109 |   await page.getByTestId('email-input').fill(employee.email);
  110 |   await page.getByTestId('phone-input').fill(employee.phone);
  111 |   await page.getByTestId('address-input').fill(employee.address);
  112 |   await page.getByTestId('national-id-input').fill(employee.nationalId);
  113 | 
  114 |   if (builtCase.portrait) {
  115 |     await page.getByTestId('portrait-input').setInputFiles(builtCase.portrait);
  116 |   }
  117 | 
  118 |   for (const [index, history] of employee.workHistories.entries()) {
  119 |     await page.getByTestId('add-work-history-button').click();
  120 |     const row = page.getByTestId('work-history-row').nth(index);
  121 |     await row.getByTestId('workplace-input').fill(history.workplace);
  122 |     await row.getByTestId('from-date-input').fill(history.fromDate);
  123 |     await row.getByTestId('to-date-input').fill(history.toDate);
  124 |   }
  125 | 
  126 |   for (const [index, degree] of employee.degrees.entries()) {
  127 |     await page.getByTestId('add-degree-button').click();
  128 |     const row = page.getByTestId('degree-row').nth(index);
  129 |     await row.getByTestId('degree-name-input').fill(degree.name);
  130 |     await row.getByTestId('degree-issuer-input').fill(degree.issuer);
  131 |     if (builtCase.degreeFile) {
  132 |       await row.getByTestId('degree-file-input').setInputFiles(builtCase.degreeFile);
  133 |     }
  134 |   }
  135 | }
  136 | 
  137 | async function submitAndExpectValidationError(page, testCase) {
  138 |   await page.getByTestId('submit-button').click();
  139 |   await expect(page.getByTestId('validation-error')).toBeVisible();
  140 |   const actualText = await page.getByTestId(errorTestId(testCase.expected.field)).textContent();
  141 |   expectAspectMessages(actualText, testCase.expected, `${testCase.id} - ${testCase.variable}`);
  142 |   await expect(page.getByTestId('api-error')).toBeHidden();
  143 |   await expect(page.getByTestId('success-message')).toBeHidden();
  144 |   return actualText;
  145 | }
  146 | 
  147 | async function submitAndExpectSuccess(page) {
  148 |   await page.getByTestId('submit-button').click();
  149 |   await expect(page.getByTestId('success-message')).toBeVisible();
  150 |   const code = await page.getByTestId('created-employee-code').textContent();
  151 |   expect(code).toMatch(/^NS\d{6}$/);
  152 |   await expect(page.getByTestId('api-error')).toBeHidden();
  153 |   await expect(page.getByTestId('submit-loading')).toBeHidden();
  154 |   return String(code);
  155 | }
  156 | 
  157 | async function expectCreatedDetail(page, builtCase) {
  158 |   await page.getByTestId('view-created-button').click();
  159 |   await expect(page.getByTestId('employee-detail')).toBeVisible();
  160 | 
  161 |   const employee = builtCase.employee;
  162 |   await expect(page.getByTestId('detail-full-name')).toHaveText(employee.fullName);
  163 |   await expect(page.getByTestId('detail-gender')).toHaveText(employee.gender);
  164 |   await expect(page.getByTestId('detail-birth-date')).toHaveText(employee.birthDate);
  165 |   await expect(page.getByTestId('detail-hometown')).toHaveText(employee.hometown);
  166 |   await expect(page.getByTestId('detail-email')).toHaveText(employee.email);
  167 |   await expect(page.getByTestId('detail-phone')).toHaveText(employee.phone);
  168 |   await expect(page.getByTestId('detail-address')).toHaveText(employee.address);
  169 |   await expect(page.getByTestId('detail-national-id')).toHaveText(employee.nationalId);
  170 |   await expect(page.getByTestId('detail-contract-status')).toHaveText('Chưa hợp đồng');
  171 |   await expect(page.getByTestId('detail-work-status')).toHaveText('Đang chờ xét');
  172 |   await expect(page.getByTestId('loading-state')).toHaveCount(0);
  173 | 
  174 |   const historyCount = employee.workHistories.length;
  175 |   await expect(page.getByTestId('detail-work-history-row')).toHaveCount(historyCount);
  176 |   if (historyCount > 0) {
  177 |     await expect(page.getByTestId('detail-work-history-row').first())
  178 |       .toContainText(employee.workHistories[0].workplace);
  179 |   }
  180 | 
  181 |   await expect(page.getByTestId('detail-degree-row')).toHaveCount(1);
  182 |   await expect(page.getByTestId('detail-degree-row').first())
  183 |     .toContainText(employee.degrees[0].name);
  184 | }
  185 | 
  186 | function expectPersistedEmployee(builtCase) {
  187 |   const employee = builtCase.employee;
  188 |   const row = findEmployeeByEmail(employee.email);
  189 |   expect(row, `Không tìm thấy hồ sơ đã tạo với email ${employee.email}`).not.toBeNull();
  190 |   expect(row).toMatchObject({
  191 |     fullName: employee.fullName,
  192 |     gender: employee.gender,
  193 |     birthDate: employee.birthDate,
  194 |     hometown: employee.hometown,
  195 |     email: employee.email,
  196 |     phone: employee.phone,
```