const { test, expect } = require('@playwright/test');

function uniqueCode(prefix) {
  const value = `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  return value.toUpperCase().slice(0, 20);
}

function validUnit(code) {
  return {
    unitName: 'Phòng Nhân sự UI',
    unitCode: code,
    unitType: 'Phòng',
    email: `${code.toLowerCase()}@example.com`,
    phone: '0912345678',
    website: 'https://example.com',
    address: 'Số 1, Hà Nội'
  };
}

async function fillForm(page, unit, options = {}) {
  await page.getByTestId('unit-name-input').fill(options.unitName ?? unit.unitName);
  await page.getByTestId('unit-code-input').fill(options.unitCode ?? unit.unitCode);
  await page.getByTestId('unit-type-select').selectOption(options.unitType ?? unit.unitType);
  await page.getByTestId('unit-email-input').fill(options.email ?? unit.email);
  await page.getByTestId('unit-phone-input').fill(options.phone ?? unit.phone);
  await page.getByTestId('unit-website-input').fill(options.website ?? unit.website);
  await page.getByTestId('unit-address-input').fill(options.address ?? unit.address);
  if (options.parentUnitId !== undefined) {
    await page.getByTestId('unit-parent-id-input').fill(options.parentUnitId);
  }
}

async function createViaApi(request, unit) {
  const response = await request.post('/api/organization-units', { data: unit });
  expect(response.status()).toBe(201);
  return response.json();
}

test('mở form đơn vị tổ chức qua navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('nav-organization-unit').click();

  await expect(page).toHaveURL(/#\/organization-units\/new$/);
  for (const testId of [
    'organization-unit-form', 'unit-name-input', 'unit-code-input',
    'unit-type-select', 'unit-email-input', 'unit-phone-input',
    'unit-website-input', 'unit-address-input', 'unit-parent-id-input',
    'submit-button'
  ]) {
    await expect(page.getByTestId(testId)).toBeVisible();
  }
});

test('tạo đơn vị hợp lệ qua UI và lưu vào API', async ({ page, request }) => {
  const unit = validUnit(uniqueCode('ORG'));
  await page.goto('/#/organization-units/new');
  await fillForm(page, unit);
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.getByTestId('created-unit-code')).toHaveText(unit.unitCode);
  await expect(page.getByTestId('created-unit-name')).toHaveText(unit.unitName);
  await expect(page.getByTestId('created-unit-status')).toHaveText('Đang hoạt động');
  await expect(page.getByTestId('submit-loading')).toBeHidden();

  const duplicate = await request.post('/api/organization-units', { data: unit });
  expect(duplicate.status()).toBe(409);
  expect(await duplicate.json()).toMatchObject({ message: 'Mã đơn vị đã tồn tại' });
});

test('thiếu trường bắt buộc hiển thị lỗi đúng field và không gửi request', async ({ page }) => {
  let postCount = 0;
  await page.route('**/api/organization-units', async (route) => {
    if (route.request().method() === 'POST') {
      postCount += 1;
    }
    await route.continue();
  });

  await page.goto('/#/organization-units/new');
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-unitName')).toHaveText('Vui lòng nhập tên đơn vị');
  await expect(page.getByTestId('error-unitCode')).toHaveText('Vui lòng nhập mã đơn vị');
  await expect(page.getByTestId('error-unitType')).toHaveText('Vui lòng chọn loại đơn vị');
  await expect(page.getByTestId('error-email')).toHaveText('Vui lòng nhập email');
  await expect(page.getByTestId('error-phone')).toHaveText('Vui lòng nhập số điện thoại');
  await expect(page.getByTestId('success-message')).toBeHidden();
  expect(postCount).toBe(0);
});

test('sai định dạng bị từ chối theo validation backend', async ({ page }) => {
  const unit = validUnit(uniqueCode('ORG'));
  await page.goto('/#/organization-units/new');
  await fillForm(page, unit, {
    unitCode: ' mã-không-hợp-lệ! ',
    email: 'abc@',
    phone: '123456789',
    website: 'ftp://example.com',
    address: '   '
  });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('error-unitCode')).toHaveText('Thông tin không đúng định dạng');
  await expect(page.getByTestId('error-email')).toHaveText('Thông tin không đúng định dạng');
  await expect(page.getByTestId('error-phone')).toHaveText('Thông tin không đúng định dạng');
  await expect(page.getByTestId('error-website')).toHaveText('Thông tin không đúng định dạng');
  await expect(page.getByTestId('error-address')).toHaveText('Thông tin không đúng định dạng');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('kiểm tra độ dài biên của tên và mã đơn vị', async ({ page }) => {
  const unit = validUnit(uniqueCode('ORG'));
  const boundaryCode = uniqueCode('B20').padEnd(20, 'A').slice(0, 20);
  await page.goto('/#/organization-units/new');

  await fillForm(page, unit, { unitName: 'a'.repeat(100), unitCode: boundaryCode });
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('success-message')).toBeVisible();

  await page.goto('/#/organization-units/new');
  await fillForm(page, validUnit(uniqueCode('ORG')), {
    unitName: 'a'.repeat(101),
    unitCode: 'B'.repeat(21)
  });
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('error-unitName')).toHaveText('Tên đơn vị không vượt quá 100 ký tự');
  await expect(page.getByTestId('error-unitCode')).toHaveText('Mã đơn vị không vượt quá 20 ký tự');
});

test('đơn vị cha không hợp lệ hoặc không tồn tại được báo đúng field', async ({ page }) => {
  const unit = validUnit(uniqueCode('ORG'));
  await page.goto('/#/organization-units/new');
  await fillForm(page, unit, { parentUnitId: '0' });
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('error-parentUnitId')).toHaveText('Đơn vị cha không hợp lệ');

  await fillForm(page, unit, { parentUnitId: '999999' });
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('error-parentUnitId')).toHaveText('Đơn vị cha không tồn tại');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('mã đơn vị trùng hiển thị lỗi 409 đúng field', async ({ page, request }) => {
  const unit = validUnit(uniqueCode('ORG'));
  await createViaApi(request, unit);

  await page.goto('/#/organization-units/new');
  await fillForm(page, unit);
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-unitCode')).toHaveText('Mã đơn vị đã tồn tại');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('API 500 không làm crash form', async ({ page }) => {
  await page.route('**/api/organization-units', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Lỗi hệ thống mô phỏng' })
    });
  });

  await page.goto('/#/organization-units/new');
  await fillForm(page, validUnit(uniqueCode('ORG')));
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('api-error')).toHaveText('Lỗi hệ thống mô phỏng');
  await expect(page.getByTestId('organization-unit-form')).toBeVisible();
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('mất kết nối API không làm crash form', async ({ page }) => {
  await page.route('**/api/organization-units', async (route) => route.abort());

  await page.goto('/#/organization-units/new');
  await fillForm(page, validUnit(uniqueCode('ORG')));
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('api-error')).toContainText('Không thể kết nối');
  await expect(page.getByTestId('submit-button')).toBeEnabled();
  await expect(page.getByTestId('success-message')).toBeHidden();
});
