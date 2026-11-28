const { test, expect } = require('@playwright/test');

function uniqueCode(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`.toUpperCase();
}

function validCoefficient(code, rank = 'Cán bộ') {
  return {
    coefficientCode: code,
    civilServantRank: rank,
    salaryStep: '1',
    coefficient: '2.34'
  };
}

async function fillForm(page, data, options = {}) {
  await page.getByTestId('coefficient-code-input').fill(options.coefficientCode ?? data.coefficientCode);
  await page.getByTestId('civil-servant-rank-input').fill(options.civilServantRank ?? data.civilServantRank);
  await page.getByTestId('salary-step-input').fill(options.salaryStep ?? data.salaryStep);
  await page.getByTestId('coefficient-input').fill(options.coefficient ?? data.coefficient);
}

async function createViaApi(request, data) {
  const response = await request.post('/api/salary-coefficients', { data });
  expect(response.status()).toBe(201);
  return response.json();
}

test('mở form hệ số lương qua navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('nav-salary-coefficient').click();

  await expect(page).toHaveURL(/#\/salary-coefficients\/new$/);
  for (const testId of [
    'salary-coefficient-form', 'coefficient-code-input',
    'civil-servant-rank-input', 'salary-step-input',
    'coefficient-input', 'submit-button'
  ]) {
    await expect(page.getByTestId(testId)).toBeVisible();
  }
});

test('tạo hệ số lương hợp lệ qua UI và lưu vào API', async ({ page, request }) => {
  const data = validCoefficient(uniqueCode('HSL'));
  await page.goto('/#/salary-coefficients/new');
  await fillForm(page, data);
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.getByTestId('created-coefficient-code')).toHaveText(data.coefficientCode);
  await expect(page.getByTestId('created-rank')).toHaveText(data.civilServantRank);
  await expect(page.getByTestId('created-salary-step')).toHaveText('1');
  await expect(page.getByTestId('created-coefficient')).toHaveText('2.34');
  await expect(page.getByTestId('submit-loading')).toBeHidden();

  const duplicate = await request.post('/api/salary-coefficients', { data });
  expect(duplicate.status()).toBe(409);
  expect(await duplicate.json()).toMatchObject({ message: 'Mã hệ số lương đã tồn tại' });
});

test('thiếu trường bắt buộc hiển thị lỗi đúng field và không gửi request', async ({ page }) => {
  let postCount = 0;
  await page.route('**/api/salary-coefficients', async (route) => {
    if (route.request().method() === 'POST') {
      postCount += 1;
    }
    await route.continue();
  });

  await page.goto('/#/salary-coefficients/new');
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-coefficientCode')).toHaveText('Mã hệ số lương không được để trống');
  await expect(page.getByTestId('error-civilServantRank')).toHaveText('Vui lòng điền ngạch viên chức');
  await expect(page.getByTestId('error-salaryStep')).toHaveText('Vui lòng điền bậc lương');
  await expect(page.getByTestId('error-coefficient')).toHaveText('Hệ số lương không được để trống');
  await expect(page.getByTestId('success-message')).toBeHidden();
  expect(postCount).toBe(0);
});

test('sai kiểu dữ liệu bị từ chối theo validation backend', async ({ page }) => {
  const data = validCoefficient(uniqueCode('HSL'));
  await page.goto('/#/salary-coefficients/new');
  await fillForm(page, data, { salaryStep: '1.5', coefficient: 'abc' });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('error-salaryStep')).toHaveText('Bậc lương phải là số nguyên');
  await expect(page.getByTestId('error-coefficient')).toHaveText('Hệ số lương phải là số thực lớn hơn 0');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('giá trị biên đúng quy định backend', async ({ page }) => {
  await page.goto('/#/salary-coefficients/new');

  await fillForm(page, validCoefficient(uniqueCode('HSL')), {
    salaryStep: '0', coefficient: '0'
  });
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('error-coefficient')).toHaveText('Hệ số lương phải là số thực lớn hơn 0');
  await expect(page.getByTestId('error-salaryStep')).toHaveCount(1);
  await expect(page.getByTestId('error-salaryStep')).toHaveText('');

  await fillForm(page, validCoefficient(uniqueCode('HSL'), 'Ngạch biên'), {
    salaryStep: '0', coefficient: '0.0001'
  });
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.getByTestId('created-salary-step')).toHaveText('0');
  await expect(page.getByTestId('created-coefficient')).toHaveText('0.0001');

  await page.goto('/#/salary-coefficients/new');
  await fillForm(page, validCoefficient(uniqueCode('HSL'), 'Ngạch lớn'), {
    salaryStep: '-1', coefficient: '1000000'
  });
  await page.getByTestId('submit-button').click();
  await expect(page.getByTestId('success-message')).toBeVisible();
  await expect(page.getByTestId('created-coefficient')).toHaveText('1000000');
});

test('mã hệ số lương trùng hiển thị lỗi 409 đúng field', async ({ page, request }) => {
  const data = validCoefficient(uniqueCode('HSL'), `Ngạch ${Date.now()}`);
  await createViaApi(request, data);

  await page.goto('/#/salary-coefficients/new');
  await fillForm(page, data);
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-coefficientCode')).toHaveText('Mã hệ số lương đã tồn tại');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('bậc lương trùng trong cùng ngạch hiển thị lỗi 409 đúng field', async ({ page, request }) => {
  const data = validCoefficient(uniqueCode('HSL'), `Ngạch ${Date.now()}`);
  await createViaApi(request, data);

  await page.goto('/#/salary-coefficients/new');
  await fillForm(page, data, { coefficientCode: uniqueCode('HSL') });
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('validation-error')).toBeVisible();
  await expect(page.getByTestId('error-salaryStep'))
    .toHaveText('Bậc lương đã tồn tại trong ngạch viên chức');
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('API 500 không làm crash form', async ({ page }) => {
  await page.route('**/api/salary-coefficients', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Lỗi hệ thống mô phỏng' })
    });
  });

  await page.goto('/#/salary-coefficients/new');
  await fillForm(page, validCoefficient(uniqueCode('HSL')));
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('api-error')).toHaveText('Lỗi hệ thống mô phỏng');
  await expect(page.getByTestId('salary-coefficient-form')).toBeVisible();
  await expect(page.getByTestId('success-message')).toBeHidden();
});

test('mất kết nối API không làm crash form', async ({ page }) => {
  await page.route('**/api/salary-coefficients', async (route) => route.abort());

  await page.goto('/#/salary-coefficients/new');
  await fillForm(page, validCoefficient(uniqueCode('HSL')));
  await page.getByTestId('submit-button').click();

  await expect(page.getByTestId('api-error')).toContainText('Không thể kết nối');
  await expect(page.getByTestId('submit-button')).toBeEnabled();
  await expect(page.getByTestId('success-message')).toBeHidden();
});
