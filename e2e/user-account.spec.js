const { test, expect } = require('@playwright/test');

const pngFile = {
  name: 'portrait.png',
  mimeType: 'image/png',
  buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])
};

function randomDigits(length) {
  let value = '';
  while (value.length < length) {
    value += String(Math.floor(Math.random() * 10));
  }
  return value;
}

function employeeData() {
  const stamp = `${Date.now()}-${randomDigits(6)}`;
  return {
    fullName: 'Nguyễn Văn Account',
    gender: 'Nam',
    birthDate: '08/10/1990',
    hometown: 'Hà Nội',
    email: `${stamp}@example.com`,
    phone: `09${randomDigits(8)}`,
    address: 'Số 1, Hà Nội',
    nationalId: randomDigits(12)
  };
}

async function createEmployeeViaApi(request) {
  const data = employeeData();
  const response = await request.post('/api/employees', {
    multipart: { employee: JSON.stringify(data), portrait: pngFile }
  });
  expect(response.status()).toBe(201);
  return (await response.json()).employee;
}

async function createAccountViaApi(request, employeeCode) {
  const response = await request.post('/api/user-accounts', {
    data: {
      email: `${employeeCode.toLowerCase()}@example.com`,
      employeeCode,
      role: 'Cán bộ'
    }
  });
  expect(response.status()).toBe(201);
  return response.json();
}

async function fillForm(page, data, options = {}) {
  await page.getByTestId('account-email-input').fill(options.email ?? data.email);
  await page.getByTestId('employee-code-input').fill(options.employeeCode ?? data.employeeCode);
  await page.getByTestId('role-input').fill(options.role ?? data.role);
}

test('mở form tài khoản qua navigation và tải mã nhân sự thật từ API', async ({ page, request }) => {
  const employee = await createEmployeeViaApi(request);

  await page.goto('/');
  await page.getByTestId('nav-user-account').click();

  await expect(page).toHaveURL(/#\/user-accounts\/new$/);
  await expect(page.getByTestId('loading-state')).toHaveCount(0);
  await expect(page.getByTestId('employee-options-error')).toHaveCount(0);
  await expect(page.getByTestId('employee-code-datalist')
    .locator(`option[value="${employee.employeeCode}"]`)).toHaveCount(1);
  for (const testId of [
    'user-account-form', 'account-email-input',
    'employee-code-input', 'role-input', 'submit-button'
  ]) {
    await expect(page.getByTestId(testId)).toBeVisible();
  }
});

test('hiển thị trạng thái rỗng khi chưa có hồ sơ nhân sự', async ({ page }) => {
  await page.route('**/api/employees', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ employees: [] })
    });
  });

  await page.goto('/#/user-accounts/new');
  await expect(page.getByTestId('employee-options-empty')).toBeVisible();
  await expect(page.getByTestId('employee-options-error')).toHaveCount(0);
});

test('lỗi tải danh sách nhân sự có nút thử lại', async ({ page }) => {
  let attempt = 0;
  await page.route('**/api/employees', async (route) => {
    attempt += 1;
    if (attempt === 1) {
      await route.abort();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ employees: [{ employeeCode: 'NS000001' }] })
    });
  });

  await page.goto('/#/user-accounts/new');
  await expect(page.getByTestId('employee-options-error')).toBeVisible();
  await page.getByTestId('reload-employee-options-button').click();
  await expect(page.getByTestId('employee-options-error')).toHaveCount(0);
  await expect(page.getByTestId('employee-code-datalist').locator('option')).toHaveCount(1);
});

test('thiếu trường bắt buộc hiển thị lỗi đúng field và không gửi request', async ({ page }) => {
  let postCount = 0;
  await page.route('**/api/user-accounts', async (route) => {
    if (route.request().method() === 'POST') {
      postCount += 1;
    }
    await route.continue();
  });

  await page.goto('/#/user-accounts/new');
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-email')).toHaveText('Vui lòng nhập email');
  await expect(page.getByTestId('error-employeeCode')).toHaveText('Vui lòng chọn hồ sơ nhân sự');
  await expect(page.getByTestId('error-role')).toHaveText('Vui lòng chọn phân quyền');
  await expect(page.getByTestId('success-message')).toBeHidden();
  expect(postCount).toBe(0);
});

test('email sai định dạng bị từ chối', async ({ page, request }) => {
  const employee = await createEmployeeViaApi(request);
  await page.goto('/#/user-accounts/new');
  await fillForm(page, {
    email: 'abc@',
    employeeCode: employee.employeeCode,
    role: 'Cán bộ'
  });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('error-email')).toHaveText('Vui lòng nhập đúng định dạng email');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('tạo tài khoản hợp lệ qua UI, không gửi hoặc hiển thị mật khẩu', async ({ page, request }) => {
  const employee = await createEmployeeViaApi(request);
  let requestBody = null;
  await page.route('**/api/user-accounts', async (route) => {
    if (route.request().method() === 'POST') {
      requestBody = JSON.parse(route.request().postData() || '{}');
    }
    await route.continue();
  });

  const data = {
    email: `${employee.employeeCode.toLowerCase()}@ui.example.com`,
    employeeCode: employee.employeeCode,
    role: 'Quản trị viên'
  };
  await page.goto('/#/user-accounts/new');
  await fillForm(page, data);
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.getByTestId('created-username')).toHaveText(employee.employeeCode);
  await expect(page.getByTestId('created-role')).toHaveText('Quản trị viên');
  await expect(page.getByTestId('submit-loading')).toBeHidden();
  expect(requestBody).toEqual(data);
  expect(requestBody).not.toHaveProperty('password');
  expect(requestBody).not.toHaveProperty('defaultPassword');

  const duplicate = await request.post('/api/user-accounts', { data });
  expect(duplicate.status()).toBe(409);
  expect(await duplicate.json()).toMatchObject({ message: 'Nhân sự đã có tài khoản' });
});

test('không hiển thị mật khẩu trả về từ API', async ({ page }) => {
  const sentinel = 'MAT_KHAU_BI_MAT_999';
  await page.route('**/api/user-accounts', async (route) => {
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        message: 'Thêm tài khoản thành công',
        account: {
          id: 1,
          email: 'ui@example.com',
          employeeCode: 'NS000001',
          username: 'NS000001',
          defaultPassword: sentinel,
          role: 'Cán bộ'
        }
      })
    });
  });

  await page.goto('/#/user-accounts/new');
  await fillForm(page, {
    email: 'ui@example.com',
    employeeCode: 'NS000001',
    role: 'Cán bộ'
  });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(sentinel);
});

test('mã nhân sự không tồn tại trả lỗi 404 đúng field', async ({ page }) => {
  await page.goto('/#/user-accounts/new');
  await fillForm(page, {
    email: 'missing@example.com',
    employeeCode: 'NS999999',
    role: 'Cán bộ'
  });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-employeeCode')).toHaveText('Không tìm thấy hồ sơ nhân sự');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('nhân sự đã có tài khoản trả lỗi 409 đúng field', async ({ page, request }) => {
  const employee = await createEmployeeViaApi(request);
  await createAccountViaApi(request, employee.employeeCode);

  await page.goto('/#/user-accounts/new');
  await fillForm(page, {
    email: `other-${employee.employeeCode.toLowerCase()}@example.com`,
    employeeCode: employee.employeeCode,
    role: 'Nhân sự phòng TCCB'
  });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-employeeCode')).toHaveText('Nhân sự đã có tài khoản');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('API 500 không làm crash form', async ({ page }) => {
  await page.route('**/api/user-accounts', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Lỗi hệ thống mô phỏng' })
    });
  });

  await page.goto('/#/user-accounts/new');
  await fillForm(page, {
    email: 'error@example.com',
    employeeCode: 'NS000001',
    role: 'Cán bộ'
  });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('api-error')).toHaveText('Lỗi hệ thống mô phỏng');
  await expect(page.getByTestId('user-account-form')).toBeVisible();
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('mất kết nối API không làm crash form', async ({ page }) => {
  await page.route('**/api/user-accounts', async (route) => route.abort());

  await page.goto('/#/user-accounts/new');
  await fillForm(page, {
    email: 'offline@example.com',
    employeeCode: 'NS000001',
    role: 'Cán bộ'
  });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('api-error')).toContainText('Không thể kết nối');
  await expect(page.getByTestId('submit-button')).toBeEnabled();
  await expect(page.getByTestId('success-message')).toBeHidden();
});
