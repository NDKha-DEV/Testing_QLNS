# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: organization-unit.spec.js >> kiểm tra độ dài biên của tên và mã đơn vị
- Location: e2e\organization-unit.spec.js:113:1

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
  - heading "Thêm mới đơn vị tổ chức" [level=1]
  - strong: "Vui lòng kiểm tra dữ liệu:"
  - list:
    - listitem: "unitCode: Mã đơn vị đã tồn tại"
  - group "Thông tin đơn vị":
    - text: Thông tin đơn vị Tên đơn vị
    - textbox "Tên đơn vị": aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
    - text: Mã đơn vị
    - textbox "Mã đơn vị": AAAAAAAAAAAAAAAAAAAA
    - text: Mã đơn vị đã tồn tại Loại đơn vị
    - combobox "Loại đơn vị":
      - option "-- Chọn --"
      - option "Khoa"
      - option "Phòng" [selected]
      - option "Ban"
      - option "Bộ môn"
    - text: Email
    - textbox "Email": orgmx0pl2dr815@example.com
    - text: Số điện thoại (0 + 9 chữ số)
    - textbox "Số điện thoại (0 + 9 chữ số)": "0912345678"
    - text: Website (http/https, không bắt buộc)
    - textbox "Website (http/https, không bắt buộc)": https://example.com
    - text: Địa chỉ (không bắt buộc)
    - textbox "Địa chỉ (không bắt buộc)": Số 1, Hà Nội
    - text: ID đơn vị cha (không bắt buộc)
    - textbox "ID đơn vị cha (không bắt buộc)"
  - button "Thêm mới đơn vị tổ chức"
```

# Test source

```ts
  19  | 
  20  | async function fillForm(page, unit, options = {}) {
  21  |   await page.getByTestId('unit-name-input').fill(options.unitName ?? unit.unitName);
  22  |   await page.getByTestId('unit-code-input').fill(options.unitCode ?? unit.unitCode);
  23  |   await page.getByTestId('unit-type-select').selectOption(options.unitType ?? unit.unitType);
  24  |   await page.getByTestId('unit-email-input').fill(options.email ?? unit.email);
  25  |   await page.getByTestId('unit-phone-input').fill(options.phone ?? unit.phone);
  26  |   await page.getByTestId('unit-website-input').fill(options.website ?? unit.website);
  27  |   await page.getByTestId('unit-address-input').fill(options.address ?? unit.address);
  28  |   if (options.parentUnitId !== undefined) {
  29  |     await page.getByTestId('unit-parent-id-input').fill(options.parentUnitId);
  30  |   }
  31  | }
  32  | 
  33  | async function createViaApi(request, unit) {
  34  |   const response = await request.post('/api/organization-units', { data: unit });
  35  |   expect(response.status()).toBe(201);
  36  |   return response.json();
  37  | }
  38  | 
  39  | test('mở form đơn vị tổ chức qua navigation', async ({ page }) => {
  40  |   await page.goto('/');
  41  |   await page.getByTestId('nav-organization-unit').click();
  42  | 
  43  |   await expect(page).toHaveURL(/#\/organization-units\/new$/);
  44  |   for (const testId of [
  45  |     'organization-unit-form', 'unit-name-input', 'unit-code-input',
  46  |     'unit-type-select', 'unit-email-input', 'unit-phone-input',
  47  |     'unit-website-input', 'unit-address-input', 'unit-parent-id-input',
  48  |     'submit-button'
  49  |   ]) {
  50  |     await expect(page.getByTestId(testId)).toBeVisible();
  51  |   }
  52  | });
  53  | 
  54  | test('tạo đơn vị hợp lệ qua UI và lưu vào API', async ({ page, request }) => {
  55  |   const unit = validUnit(uniqueCode('ORG'));
  56  |   await page.goto('/#/organization-units/new');
  57  |   await fillForm(page, unit);
  58  |   await page.getByTestId('submit-button').click();
  59  | 
  60  |   await expect(page.getByTestId('success-message')).toBeVisible();
  61  |   await expect(page.getByTestId('created-unit-code')).toHaveText(unit.unitCode);
  62  |   await expect(page.getByTestId('created-unit-name')).toHaveText(unit.unitName);
  63  |   await expect(page.getByTestId('created-unit-status')).toHaveText('Đang hoạt động');
  64  |   await expect(page.getByTestId('submit-loading')).toBeHidden();
  65  | 
  66  |   const duplicate = await request.post('/api/organization-units', { data: unit });
  67  |   expect(duplicate.status()).toBe(409);
  68  |   expect(await duplicate.json()).toMatchObject({ message: 'Mã đơn vị đã tồn tại' });
  69  | });
  70  | 
  71  | test('thiếu trường bắt buộc hiển thị lỗi đúng field và không gửi request', async ({ page }) => {
  72  |   let postCount = 0;
  73  |   await page.route('**/api/organization-units', async (route) => {
  74  |     if (route.request().method() === 'POST') {
  75  |       postCount += 1;
  76  |     }
  77  |     await route.continue();
  78  |   });
  79  | 
  80  |   await page.goto('/#/organization-units/new');
  81  |   await page.getByTestId('submit-button').click();
  82  | 
  83  |   await expect(page.getByTestId('validation-error')).toBeVisible();
  84  |   await expect(page.getByTestId('error-unitName')).toHaveText('Vui lòng nhập tên đơn vị');
  85  |   await expect(page.getByTestId('error-unitCode')).toHaveText('Vui lòng nhập mã đơn vị');
  86  |   await expect(page.getByTestId('error-unitType')).toHaveText('Vui lòng chọn loại đơn vị');
  87  |   await expect(page.getByTestId('error-email')).toHaveText('Vui lòng nhập email');
  88  |   await expect(page.getByTestId('error-phone')).toHaveText('Vui lòng nhập số điện thoại');
  89  |   await expect(page.getByTestId('success-message')).toBeHidden();
  90  |   expect(postCount).toBe(0);
  91  | });
  92  | 
  93  | test('sai định dạng bị từ chối theo validation backend', async ({ page }) => {
  94  |   const unit = validUnit(uniqueCode('ORG'));
  95  |   await page.goto('/#/organization-units/new');
  96  |   await fillForm(page, unit, {
  97  |     unitCode: ' mã-không-hợp-lệ! ',
  98  |     email: 'abc@',
  99  |     phone: '123456789',
  100 |     website: 'ftp://example.com',
  101 |     address: '   '
  102 |   });
  103 |   await page.getByTestId('submit-button').click();
  104 | 
  105 |   await expect(page.getByTestId('error-unitCode')).toHaveText('Thông tin không đúng định dạng');
  106 |   await expect(page.getByTestId('error-email')).toHaveText('Thông tin không đúng định dạng');
  107 |   await expect(page.getByTestId('error-phone')).toHaveText('Thông tin không đúng định dạng');
  108 |   await expect(page.getByTestId('error-website')).toHaveText('Thông tin không đúng định dạng');
  109 |   await expect(page.getByTestId('error-address')).toHaveText('Thông tin không đúng định dạng');
  110 |   await expect(page.getByTestId('success-message')).toBeHidden();
  111 | });
  112 | 
  113 | test('kiểm tra độ dài biên của tên và mã đơn vị', async ({ page }) => {
  114 |   const unit = validUnit(uniqueCode('ORG'));
  115 |   await page.goto('/#/organization-units/new');
  116 | 
  117 |   await fillForm(page, unit, { unitName: 'a'.repeat(100), unitCode: 'A'.repeat(20) });
  118 |   await page.getByTestId('submit-button').click();
> 119 |   await expect(page.getByTestId('success-message')).toBeVisible();
      |                                                     ^ Error: expect(locator).toBeVisible() failed
  120 | 
  121 |   await page.goto('/#/organization-units/new');
  122 |   await fillForm(page, validUnit(uniqueCode('ORG')), {
  123 |     unitName: 'a'.repeat(101),
  124 |     unitCode: 'B'.repeat(21)
  125 |   });
  126 |   await page.getByTestId('submit-button').click();
  127 |   await expect(page.getByTestId('error-unitName')).toHaveText('Tên đơn vị không vượt quá 100 ký tự');
  128 |   await expect(page.getByTestId('error-unitCode')).toHaveText('Mã đơn vị không vượt quá 20 ký tự');
  129 | });
  130 | 
  131 | test('đơn vị cha không hợp lệ hoặc không tồn tại được báo đúng field', async ({ page }) => {
  132 |   const unit = validUnit(uniqueCode('ORG'));
  133 |   await page.goto('/#/organization-units/new');
  134 |   await fillForm(page, unit, { parentUnitId: '0' });
  135 |   await page.getByTestId('submit-button').click();
  136 |   await expect(page.getByTestId('error-parentUnitId')).toHaveText('Đơn vị cha không hợp lệ');
  137 | 
  138 |   await fillForm(page, unit, { parentUnitId: '999999' });
  139 |   await page.getByTestId('submit-button').click();
  140 |   await expect(page.getByTestId('error-parentUnitId')).toHaveText('Đơn vị cha không tồn tại');
  141 |   await expect(page.getByTestId('success-message')).toBeHidden();
  142 | });
  143 | 
  144 | test('mã đơn vị trùng hiển thị lỗi 409 đúng field', async ({ page, request }) => {
  145 |   const unit = validUnit(uniqueCode('ORG'));
  146 |   await createViaApi(request, unit);
  147 | 
  148 |   await page.goto('/#/organization-units/new');
  149 |   await fillForm(page, unit);
  150 |   await page.getByTestId('submit-button').click();
  151 | 
  152 |   await expect(page.getByTestId('validation-error')).toBeVisible();
  153 |   await expect(page.getByTestId('error-unitCode')).toHaveText('Mã đơn vị đã tồn tại');
  154 |   await expect(page.getByTestId('success-message')).toBeHidden();
  155 | });
  156 | 
  157 | test('API 500 không làm crash form', async ({ page }) => {
  158 |   await page.route('**/api/organization-units', async (route) => {
  159 |     await route.fulfill({
  160 |       status: 500,
  161 |       contentType: 'application/json',
  162 |       body: JSON.stringify({ message: 'Lỗi hệ thống mô phỏng' })
  163 |     });
  164 |   });
  165 | 
  166 |   await page.goto('/#/organization-units/new');
  167 |   await fillForm(page, validUnit(uniqueCode('ORG')));
  168 |   await page.getByTestId('submit-button').click();
  169 | 
  170 |   await expect(page.getByTestId('api-error')).toHaveText('Lỗi hệ thống mô phỏng');
  171 |   await expect(page.getByTestId('organization-unit-form')).toBeVisible();
  172 |   await expect(page.getByTestId('success-message')).toBeHidden();
  173 | });
  174 | 
  175 | test('mất kết nối API không làm crash form', async ({ page }) => {
  176 |   await page.route('**/api/organization-units', async (route) => route.abort());
  177 | 
  178 |   await page.goto('/#/organization-units/new');
  179 |   await fillForm(page, validUnit(uniqueCode('ORG')));
  180 |   await page.getByTestId('submit-button').click();
  181 | 
  182 |   await expect(page.getByTestId('api-error')).toContainText('Không thể kết nối');
  183 |   await expect(page.getByTestId('submit-button')).toBeEnabled();
  184 |   await expect(page.getByTestId('success-message')).toBeHidden();
  185 | });
  186 | 
```