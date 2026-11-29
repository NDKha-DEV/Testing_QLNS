# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: employee.spec.js >> tạo hồ sơ hợp lệ qua UI và xem chi tiết
- Location: e2e\employee.spec.js:122:1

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
  - group "Ảnh chân dung":
    - text: Ảnh chân dung Ảnh PNG/JPG/JPEG (< 5MB)
    - button "Ảnh PNG/JPG/JPEG (< 5MB)"
  - group "Thông tin cá nhân":
    - text: Thông tin cá nhân Họ và tên
    - textbox "Họ và tên": Nguyễn Văn UI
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
    - textbox "Email": 1795888281667-484933@example.com
    - text: Số điện thoại
    - textbox "Số điện thoại": "0936901761"
    - text: Địa chỉ
    - textbox "Địa chỉ": Số 1, Hà Nội
    - text: CCCD
    - textbox "CCCD": "871795588095"
  - group "Quá trình công tác":
    - text: Quá trình công tác Nơi công tác
    - textbox "Nơi công tác": Đơn vị UI
    - text: Từ ngày
    - textbox "Từ ngày":
      - /placeholder: DD/MM/YYYY
      - text: 01/01/2020
    - text: Đến ngày
    - textbox "Đến ngày":
      - /placeholder: DD/MM/YYYY
      - text: 01/01/2021
    - button "Xóa"
    - button "+ Thêm dòng công tác"
  - group "Bằng cấp":
    - text: Bằng cấp Tên bằng
    - textbox "Tên bằng": Cử nhân
    - text: Nơi cấp
    - textbox "Nơi cấp": Đại học UI
    - text: File PDF
    - button "File PDF"
    - button "Xóa"
    - button "+ Thêm bằng cấp"
  - button "Lưu hồ sơ" [disabled]
  - text: Đang lưu...
```

# Test source

```ts
  28  |     gender: 'Nam',
  29  |     birthDate: '08/10/1990',
  30  |     hometown: 'Hà Nội',
  31  |     email: `${stamp}@example.com`,
  32  |     phone: `09${randomDigits(8)}`,
  33  |     address: 'Số 1, Hà Nội',
  34  |     nationalId: randomDigits(12),
  35  |     workHistories: [{
  36  |       workplace: 'Đơn vị UI',
  37  |       fromDate: '01/01/2020',
  38  |       toDate: '01/01/2021'
  39  |     }],
  40  |     degrees: [{ name: 'Cử nhân', issuer: 'Đại học UI' }]
  41  |   };
  42  | }
  43  | 
  44  | async function createViaApi(request, data) {
  45  |   const multipart = { employee: JSON.stringify(data), portrait: pngFile };
  46  |   data.degrees.forEach((entry, index) => {
  47  |     multipart[`degrees[${index}].file`] = pdfFile;
  48  |   });
  49  |   const response = await request.post('/api/employees', { multipart });
  50  |   expect(response.ok()).toBeTruthy();
  51  |   return response.json();
  52  | }
  53  | 
  54  | async function fillForm(page, data, options = {}) {
  55  |   await page.getByTestId('full-name-input').fill(data.fullName);
  56  |   await page.getByTestId('gender-select').selectOption(data.gender);
  57  |   await page.getByTestId('birth-date-input').fill(data.birthDate);
  58  |   await page.getByTestId('hometown-input').fill(data.hometown);
  59  |   await page.getByTestId('email-input').fill(data.email);
  60  |   await page.getByTestId('phone-input').fill(data.phone);
  61  |   await page.getByTestId('address-input').fill(data.address);
  62  |   await page.getByTestId('national-id-input').fill(data.nationalId);
  63  |   await page.getByTestId('portrait-input').setInputFiles(options.portrait || pngFile);
  64  | 
  65  |   for (const [index, history] of data.workHistories.entries()) {
  66  |     await page.getByTestId('add-work-history-button').click();
  67  |     const row = page.getByTestId('work-history-row').nth(index);
  68  |     await row.getByTestId('workplace-input').fill(history.workplace);
  69  |     await row.getByTestId('from-date-input').fill(history.fromDate);
  70  |     await row.getByTestId('to-date-input').fill(history.toDate);
  71  |   }
  72  | 
  73  |   for (const [index, degree] of data.degrees.entries()) {
  74  |     await page.getByTestId('add-degree-button').click();
  75  |     const row = page.getByTestId('degree-row').nth(index);
  76  |     await row.getByTestId('degree-name-input').fill(degree.name);
  77  |     await row.getByTestId('degree-issuer-input').fill(degree.issuer);
  78  |     await row.getByTestId('degree-file-input').setInputFiles(options.degreeFile || pdfFile);
  79  |   }
  80  | }
  81  | 
  82  | test('mở được trang ứng dụng', async ({ page }) => {
  83  |   await page.goto('/');
  84  |   await expect(page.getByTestId('app-root')).toBeVisible();
  85  |   await expect(page.getByTestId('employee-list')).toBeVisible();
  86  |   await expect(page.getByTestId('add-employee-button')).toBeVisible();
  87  | });
  88  | 
  89  | test('danh sách nhân sự tải dữ liệu thật từ API', async ({ page, request }) => {
  90  |   const data = employeeData();
  91  |   await createViaApi(request, data);
  92  | 
  93  |   await page.goto('/#/employees');
  94  |   await expect(page.getByTestId('employee-row').filter({ hasText: data.email }))
  95  |     .toBeVisible();
  96  |   await expect(page.getByTestId('loading-state')).toHaveCount(0);
  97  | });
  98  | 
  99  | test('mở được form thêm nhân sự', async ({ page }) => {
  100 |   await page.goto('/#/employees/new');
  101 | 
  102 |   const selectors = [
  103 |     'employee-form',
  104 |     'portrait-input',
  105 |     'full-name-input',
  106 |     'gender-select',
  107 |     'birth-date-input',
  108 |     'hometown-input',
  109 |     'email-input',
  110 |     'phone-input',
  111 |     'address-input',
  112 |     'national-id-input',
  113 |     'add-work-history-button',
  114 |     'add-degree-button',
  115 |     'submit-button'
  116 |   ];
  117 |   for (const selector of selectors) {
  118 |     await expect(page.getByTestId(selector)).toBeVisible();
  119 |   }
  120 | });
  121 | 
  122 | test('tạo hồ sơ hợp lệ qua UI và xem chi tiết', async ({ page }) => {
  123 |   const data = employeeData();
  124 |   await page.goto('/#/employees/new');
  125 |   await fillForm(page, data);
  126 | 
  127 |   await page.getByTestId('submit-button').click();
> 128 |   await expect(page.getByTestId('success-message')).toBeVisible();
      |                                                     ^ Error: expect(locator).toBeVisible() failed
  129 |   await expect(page.getByTestId('created-employee-code')).toContainText('NS');
  130 | 
  131 |   await page.getByTestId('view-created-button').click();
  132 |   await expect(page.getByTestId('employee-detail')).toBeVisible();
  133 |   await expect(page.getByTestId('detail-full-name')).toHaveText(data.fullName);
  134 |   await expect(page.getByTestId('detail-email')).toHaveText(data.email);
  135 |   await expect(page.getByTestId('detail-contract-status')).toHaveText('Chưa hợp đồng');
  136 |   await expect(page.getByTestId('detail-work-status')).toHaveText('Đang chờ xét');
  137 |   await expect(page.getByTestId('detail-work-history-row')).toContainText(data.workHistories[0].workplace);
  138 |   await expect(page.getByTestId('detail-degree-row')).toContainText(data.degrees[0].name);
  139 |   await expect(page.getByTestId('loading-state')).toHaveCount(0);
  140 | });
  141 | 
  142 | test('hồ sơ vừa tạo xuất hiện trong danh sách', async ({ page }) => {
  143 |   const data = employeeData();
  144 |   await page.goto('/#/employees/new');
  145 |   await fillForm(page, data);
  146 |   await page.getByTestId('submit-button').click();
  147 |   await expect(page.getByTestId('success-message')).toBeVisible();
  148 | 
  149 |   await page.getByTestId('back-to-list-from-success-button').click();
  150 |   await expect(page.getByTestId('employee-row').filter({ hasText: data.email }))
  151 |     .toBeVisible();
  152 | });
  153 | 
  154 | test('submit thiếu field bắt buộc hiển thị lỗi validation', async ({ page }) => {
  155 |   await page.goto('/#/employees/new');
  156 |   await page.getByTestId('submit-button').click();
  157 | 
  158 |   await expect(page.getByTestId('validation-error')).toBeVisible();
  159 |   await expect(page.getByTestId('error-fullName')).toContainText('Không được để trống');
  160 |   await expect(page.getByTestId('error-portrait')).toContainText('Không được để trống');
  161 |   await expect(page.getByTestId('success-message')).toBeHidden();
  162 | });
  163 | 
  164 | test('dữ liệu sai định dạng bị từ chối', async ({ page }) => {
  165 |   const data = employeeData();
  166 |   await page.goto('/#/employees/new');
  167 |   await fillForm(page, data);
  168 | 
  169 |   await page.getByTestId('birth-date-input').fill('1990-10-08');
  170 |   await page.getByTestId('email-input').fill('abc@');
  171 |   await page.getByTestId('phone-input').fill('123');
  172 |   await page.getByTestId('national-id-input').fill('123');
  173 |   await page.getByTestId('submit-button').click();
  174 | 
  175 |   await expect(page.getByTestId('validation-error')).toBeVisible();
  176 |   await expect(page.getByTestId('error-birthDate')).toContainText('DD/MM/YYYY');
  177 |   await expect(page.getByTestId('error-email')).toContainText('Email không đúng định dạng');
  178 |   await expect(page.getByTestId('error-phone')).toContainText('10 chữ số');
  179 |   await expect(page.getByTestId('error-nationalId')).toContainText('12 chữ số');
  180 |   await expect(page.getByTestId('success-message')).toBeHidden();
  181 | });
  182 | 
  183 | test('upload file không hợp lệ bị từ chối', async ({ page }) => {
  184 |   const data = employeeData();
  185 |   await page.goto('/#/employees/new');
  186 |   await fillForm(page, data, {
  187 |     portrait: { name: 'portrait.png', mimeType: 'image/png', buffer: pdfFile.buffer }
  188 |   });
  189 | 
  190 |   await page.getByTestId('submit-button').click();
  191 |   await expect(page.getByTestId('validation-error')).toBeVisible();
  192 |   await expect(page.getByTestId('error-portrait'))
  193 |     .toContainText('Định dạng ảnh không hợp lệ');
  194 |   await expect(page.getByTestId('success-message')).toBeHidden();
  195 | });
  196 | 
  197 | test('hiển thị lỗi khi API trả về lỗi', async ({ page }) => {
  198 |   const data = employeeData();
  199 |   await page.route('**/api/employees', async (route) => {
  200 |     if (route.request().method() === 'POST') {
  201 |       await route.fulfill({
  202 |         status: 500,
  203 |         contentType: 'application/json',
  204 |         body: JSON.stringify({ message: 'Lỗi hệ thống mô phỏng' })
  205 |       });
  206 |       return;
  207 |     }
  208 |     await route.continue();
  209 |   });
  210 | 
  211 |   await page.goto('/#/employees/new');
  212 |   await fillForm(page, data);
  213 |   await page.getByTestId('submit-button').click();
  214 | 
  215 |   await expect(page.getByTestId('api-error')).toBeVisible();
  216 |   await expect(page.getByTestId('api-error')).toContainText('Lỗi hệ thống mô phỏng');
  217 |   await expect(page.getByTestId('success-message')).toBeHidden();
  218 | });
  219 | 
```