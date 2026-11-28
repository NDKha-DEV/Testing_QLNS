const { test, expect } = require('@playwright/test');

const pngFile = {
  name: 'portrait.png',
  mimeType: 'image/png',
  buffer: Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00
  ])
};
const pdfFile = {
  name: 'degree.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4\n')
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
    fullName: 'Nguyễn Văn UI',
    gender: 'Nam',
    birthDate: '08/10/1990',
    hometown: 'Hà Nội',
    email: `${stamp}@example.com`,
    phone: `09${randomDigits(8)}`,
    address: 'Số 1, Hà Nội',
    nationalId: randomDigits(12),
    workHistories: [{
      workplace: 'Đơn vị UI',
      fromDate: '01/01/2020',
      toDate: '01/01/2021'
    }],
    degrees: [{ name: 'Cử nhân', issuer: 'Đại học UI' }]
  };
}

async function createViaApi(request, data) {
  const multipart = { employee: JSON.stringify(data), portrait: pngFile };
  data.degrees.forEach((entry, index) => {
    multipart[`degrees[${index}].file`] = pdfFile;
  });
  const response = await request.post('/api/employees', { multipart });
  expect(response.ok()).toBeTruthy();
  return response.json();
}

async function fillForm(page, data, options = {}) {
  await page.getByTestId('full-name-input').fill(data.fullName);
  await page.getByTestId('gender-select').selectOption(data.gender);
  await page.getByTestId('birth-date-input').fill(data.birthDate);
  await page.getByTestId('hometown-input').fill(data.hometown);
  await page.getByTestId('email-input').fill(data.email);
  await page.getByTestId('phone-input').fill(data.phone);
  await page.getByTestId('address-input').fill(data.address);
  await page.getByTestId('national-id-input').fill(data.nationalId);
  await page.getByTestId('portrait-input').setInputFiles(options.portrait || pngFile);

  for (const [index, history] of data.workHistories.entries()) {
    await page.getByTestId('add-work-history-button').click();
    const row = page.getByTestId('work-history-row').nth(index);
    await row.getByTestId('workplace-input').fill(history.workplace);
    await row.getByTestId('from-date-input').fill(history.fromDate);
    await row.getByTestId('to-date-input').fill(history.toDate);
  }

  for (const [index, degree] of data.degrees.entries()) {
    await page.getByTestId('add-degree-button').click();
    const row = page.getByTestId('degree-row').nth(index);
    await row.getByTestId('degree-name-input').fill(degree.name);
    await row.getByTestId('degree-issuer-input').fill(degree.issuer);
    await row.getByTestId('degree-file-input').setInputFiles(options.degreeFile || pdfFile);
  }
}

test('mở được trang ứng dụng', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('app-root')).toBeVisible();
  await expect(page.getByTestId('employee-list')).toBeVisible();
  await expect(page.getByTestId('add-employee-button')).toBeVisible();
});

test('danh sách nhân sự tải dữ liệu thật từ API', async ({ page, request }) => {
  const data = employeeData();
  await createViaApi(request, data);

  await page.goto('/#/employees');
  await expect(page.getByTestId('employee-row').filter({ hasText: data.email }))
    .toBeVisible();
  await expect(page.getByTestId('loading-state')).toHaveCount(0);
});

test('mở được form thêm nhân sự', async ({ page }) => {
  await page.goto('/#/employees/new');

  const selectors = [
    'employee-form',
    'portrait-input',
    'full-name-input',
    'gender-select',
    'birth-date-input',
    'hometown-input',
    'email-input',
    'phone-input',
    'address-input',
    'national-id-input',
    'add-work-history-button',
    'add-degree-button',
    'submit-button'
  ];
  for (const selector of selectors) {
    await expect(page.getByTestId(selector)).toBeVisible();
  }
});

test('tạo hồ sơ hợp lệ qua UI và xem chi tiết', async ({ page }) => {
  const data = employeeData();
  await page.goto('/#/employees/new');
  await fillForm(page, data);

  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.getByTestId('created-employee-code')).toContainText('NS');

  await page.getByTestId('view-created-button').click();
  await expect(page.getByTestId('employee-detail')).toBeVisible();
  await expect(page.getByTestId('detail-full-name')).toHaveText(data.fullName);
  await expect(page.getByTestId('detail-email')).toHaveText(data.email);
  await expect(page.getByTestId('detail-contract-status')).toHaveText('Chưa hợp đồng');
  await expect(page.getByTestId('detail-work-status')).toHaveText('Đang chờ xét');
  await expect(page.getByTestId('detail-work-history-row')).toContainText(data.workHistories[0].workplace);
  await expect(page.getByTestId('detail-degree-row')).toContainText(data.degrees[0].name);
  await expect(page.getByTestId('loading-state')).toHaveCount(0);
});

test('hồ sơ vừa tạo xuất hiện trong danh sách', async ({ page }) => {
  const data = employeeData();
  await page.goto('/#/employees/new');
  await fillForm(page, data);
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('success-message')).toBeVisible();

  await page.getByTestId('back-to-list-from-success-button').click();
  await expect(page.getByTestId('employee-row').filter({ hasText: data.email }))
    .toBeVisible();
});

test('submit thiếu field bắt buộc hiển thị lỗi validation', async ({ page }) => {
  await page.goto('/#/employees/new');
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-fullName')).toContainText('Không được để trống');
  await expect(page.getByTestId('error-portrait')).toContainText('Không được để trống');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('dữ liệu sai định dạng bị từ chối', async ({ page }) => {
  const data = employeeData();
  await page.goto('/#/employees/new');
  await fillForm(page, data);

  await page.getByTestId('birth-date-input').fill('1990-10-08');
  await page.getByTestId('email-input').fill('abc@');
  await page.getByTestId('phone-input').fill('123');
  await page.getByTestId('national-id-input').fill('123');
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-birthDate')).toContainText('DD/MM/YYYY');
  await expect(page.getByTestId('error-email')).toContainText('Email không đúng định dạng');
  await expect(page.getByTestId('error-phone')).toContainText('10 chữ số');
  await expect(page.getByTestId('error-nationalId')).toContainText('12 chữ số');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('upload file không hợp lệ bị từ chối', async ({ page }) => {
  const data = employeeData();
  await page.goto('/#/employees/new');
  await fillForm(page, data, {
    portrait: { name: 'portrait.png', mimeType: 'image/png', buffer: pdfFile.buffer }
  });

  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-portrait'))
    .toContainText('Định dạng ảnh không hợp lệ');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('hiển thị lỗi khi API trả về lỗi', async ({ page }) => {
  const data = employeeData();
  await page.route('**/api/employees', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Lỗi hệ thống mô phỏng' })
      });
      return;
    }
    await route.continue();
  });

  await page.goto('/#/employees/new');
  await fillForm(page, data);
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('api-error')).toBeVisible();
  await expect(page.getByTestId('api-error')).toContainText('Lỗi hệ thống mô phỏng');
  await expect(page.getByTestId('success-message')).toBeHidden();
});
