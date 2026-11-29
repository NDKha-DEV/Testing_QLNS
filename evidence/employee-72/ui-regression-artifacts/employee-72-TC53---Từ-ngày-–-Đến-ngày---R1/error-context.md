# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee-72.spec.js >> TC53 - Từ ngày – Đến ngày - R1
- Location: e2e\employee-72.spec.js:18:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  getByTestId('success-message')
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" getByTestId('success-message') with timeout 5000ms
  - waiting for getByTestId('success-message')
    13 × locator resolved to <div class="alert success hidden" data-testid="success-message"></div>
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
  - heading "Thêm nhân sự" [level=1]
  - button "Về danh sách"
  - strong: "Vui lòng kiểm tra dữ liệu:"
  - list:
    - listitem: "workHistories[0].toDate: Đến ngày phải nhỏ hơn ngày hiện tại."
  - group "Ảnh chân dung":
    - text: Ảnh chân dung Ảnh PNG/JPG/JPEG (< 5MB)
    - button "Ảnh PNG/JPG/JPEG (< 5MB)"
  - group "Thông tin cá nhân":
    - text: Thông tin cá nhân Họ và tên
    - textbox "Họ và tên": Nguyễn Văn An
    - text: Giới tính
    - combobox "Giới tính":
      - option "-- Chọn --"
      - option "Nam" [selected]
      - option "Nữ"
    - text: Ngày sinh (DD/MM/YYYY)
    - textbox "Ngày sinh (DD/MM/YYYY)":
      - /placeholder: DD/MM/YYYY
      - text: 08/10/1990
    - text: Quê quán
    - textbox "Quê quán": Hà Nội
    - text: Email
    - textbox "Email": tc53-92812688@example.com
    - text: Số điện thoại
    - textbox "Số điện thoại": "0993232395"
    - text: Địa chỉ
    - textbox "Địa chỉ": Số 1 Hà Nội
    - text: CCCD
    - textbox "CCCD": "001200532688"
  - group "Quá trình công tác":
    - text: Quá trình công tác Nơi công tác
    - textbox "Nơi công tác": Công ty Cổ phần Công nghệ ABC
    - text: Từ ngày
    - textbox "Từ ngày":
      - /placeholder: DD/MM/YYYY
      - text: 27/11/2026
    - text: Đến ngày
    - textbox "Đến ngày":
      - /placeholder: DD/MM/YYYY
      - text: 30/11/2026
    - text: Đến ngày phải nhỏ hơn ngày hiện tại.
    - button "Xóa"
    - button "+ Thêm dòng công tác"
  - group "Bằng cấp":
    - text: Bằng cấp Tên bằng
    - textbox "Tên bằng": Cử nhân
    - text: Nơi cấp
    - textbox "Nơi cấp": Đại học Bách khoa
    - text: File PDF
    - button "File PDF"
    - button "Xóa"
    - button "+ Thêm bằng cấp"
  - button "Lưu hồ sơ"
```

# Test source

```ts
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
  96  |     ).toMatch(pattern);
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
> 149 |   await expect(page.getByTestId('success-message')).toBeVisible();
      |                                                     ^ Error: expect(locator).toBeVisible() failed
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
  197 |     address: employee.address,
  198 |     nationalId: employee.nationalId,
  199 |     contractStatus: 'Chưa hợp đồng',
  200 |     workStatus: 'Đang chờ xét'
  201 |   });
  202 |   expect(row.employeeCode).toMatch(/^NS\d{6}$/);
  203 |   expect(row.historyCount).toBe(1);
  204 |   expect(row.workHistoryCount).toBe(employee.workHistories.length);
  205 |   expect(row.degreeCount).toBe(1);
  206 |   expect(row.fileCount).toBe(2);
  207 |   return row;
  208 | }
  209 | 
  210 | function expectNoAdditionalEmployee(countBefore) {
  211 |   expect(
  212 |     countEmployees(),
  213 |     `Số hồ sơ tăng sau một test case không hợp lệ`
  214 |   ).toBe(countBefore);
  215 | }
  216 | 
  217 | function buildMultipart(builtCase) {
  218 |   const multipart = { employee: JSON.stringify(builtCase.employee) };
  219 |   if (builtCase.portrait) {
  220 |     multipart.portrait = builtCase.portrait;
  221 |   }
  222 |   if (builtCase.degreeFile) {
  223 |     multipart['degrees[0].file'] = builtCase.degreeFile;
  224 |   }
  225 |   return multipart;
  226 | }
  227 | 
  228 | async function postEmployee(request, builtCase) {
  229 |   return request.post('/api/employees', { multipart: buildMultipart(builtCase) });
  230 | }
  231 | 
  232 | async function createSeedEmployee(request, builtCase) {
  233 |   const response = await postEmployee(request, builtCase);
  234 |   expect(response.status(), 'Seed employee phải tạo thành công').toBe(201);
  235 |   return response.json();
  236 | }
  237 | 
  238 | async function expectApiValidationError(response, testCase) {
  239 |   expect(response.status(), `${testCase.id} phải trả status ${testCase.expectStatus}`)
  240 |     .toBe(testCase.expectStatus);
  241 |   const body = await response.json();
  242 |   const text = [body.message]
  243 |     .concat((body.errors || []).map((error) => error.message))
  244 |     .filter(Boolean)
  245 |     .join(' | ');
  246 |   const fields = (body.errors || []).map((error) => error.field);
  247 |   expect(fields, `${testCase.id} thiếu field lỗi ${testCase.expected.field}`)
  248 |     .toContain(testCase.expected.field);
  249 |   expectAspectMessages(text, testCase.expected, `${testCase.id} - ${testCase.variable}`);
```