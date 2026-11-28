const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const test = require('node:test');
const { createApp } = require('../src/app');
const {
  MAX_DOCUMENT_SIZE,
  MAX_IMAGE_SIZE,
  parseDate,
  validateEmployee
} = require('../src/employee/validation');

const pngContent = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00
]);
const jpegContent = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]);
const pdfContent = Buffer.from('%PDF-1.4\n');
const TODAY = new Date();

function formatDate(date) {
  return [
    String(date.getDate()).padStart(2, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    date.getFullYear()
  ].join('/');
}

function relativeDate({ years = 0, days = 0 } = {}) {
  const date = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  date.setFullYear(date.getFullYear() + years);
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

function upload(fieldname, originalname, content, size = content.length) {
  return { fieldname, originalname, buffer: content, size };
}

function employeeFiles(employee) {
  const files = [upload('portrait', 'portrait.png', pngContent)];
  (employee.degrees || []).forEach((entry, index) => {
    files.push(upload(`degrees[${index}].file`, 'degree.pdf', pdfContent));
  });
  return files;
}

function replaceUpload(files, fieldname, replacement) {
  const remaining = files.filter((file) => file.fieldname !== fieldname);
  if (replacement) {
    remaining.push(replacement);
  }
  return remaining;
}

function validEmployee(overrides = {}) {
  return {
    fullName: 'Nguyễn Văn An',
    gender: 'Nam',
    birthDate: '08/10/1990',
    hometown: 'Hà Nội',
    email: 'an@example.com',
    phone: '0912345678',
    address: 'Số 1, Hà Nội',
    nationalId: '123456789012',
    workHistories: [{
      workplace: 'Đơn vị A',
      fromDate: '01/01/2020',
      toDate: '01/01/2021'
    }],
    degrees: [{ name: 'Cử nhân', issuer: 'Đại học A' }],
    ...overrides
  };
}

function filedBuffer(content, size) {
  const buffer = Buffer.alloc(size);
  content.copy(buffer);
  return buffer;
}

function formRequest(employee, files = {}) {
  const form = new FormData();
  form.append('employee', JSON.stringify(employee));
  const portraitName = files.portraitName || 'portrait.png';
  const lowerPortraitName = portraitName.toLowerCase();
  const portraitMimeType = lowerPortraitName.endsWith('.png')
    ? 'image/png'
    : lowerPortraitName.endsWith('.jpg') || lowerPortraitName.endsWith('.jpeg')
      ? 'image/jpeg'
      : 'application/octet-stream';
  form.append(
    'portrait',
    new Blob([files.portrait || pngContent], { type: portraitMimeType }),
    portraitName
  );

  (employee.degrees || []).forEach((entry, index) => {
    const fieldName = `degrees[${index}].file`;
    const file = (files.otherFiles || {})[fieldName] || pdfContent;
    form.append(fieldName, new Blob([file], { type: 'application/pdf' }), 'degree.pdf');
  });

  return form;
}

function postEmployee(baseUrl, employee, files = {}) {
  return fetch(`${baseUrl}/api/employees`, {
    method: 'POST',
    body: formRequest(employee, files)
  });
}

async function withServer(run) {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'qlns-test-'));
  const app = createApp({
    databasePath: path.join(temporaryDirectory, 'test.sqlite'),
    uploadsDirectory: path.join(temporaryDirectory, 'uploads')
  });
  const server = app.listen(0);
  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    await run({ app, baseUrl });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
    app.locals.database.close();
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

test('accepts the baseline payload and ignores fields outside the use case', () => {
  const employee = validEmployee({
    taxCode: 'invalid',
    socialInsuranceNumber: 'invalid',
    healthInsuranceNumber: 'invalid',
    isForeignWorker: true,
    passportNumber: 'x',
    familyMembers: [{ name: 'Bad 123', relationship: 'Khác' }],
    bankName: '',
    partyJoinDate: 'invalid',
    educationLevel: '',
    academicTitle: '',
    certificates: [{ name: '', issuer: '' }]
  });

  assert.deepEqual(validateEmployee(employee, employeeFiles(employee)), []);
});

test('parseDate rejects impossible calendar dates', () => {
  assert.ok(parseDate('29/02/2024'));
  assert.equal(parseDate('29/02/2023'), null);
  assert.equal(parseDate('31/04/2024'), null);
  assert.equal(parseDate('2024-01-01'), null);
});

test('validates required personal fields and their formats', () => {
  const requiredFields = [
    'fullName', 'gender', 'birthDate', 'hometown',
    'email', 'phone', 'address', 'nationalId'
  ];
  const emptyValues = Object.fromEntries(requiredFields.map((field) => [field, '']));
  const emptyErrors = validateEmployee(
    validEmployee(emptyValues),
    employeeFiles(validEmployee())
  );
  for (const field of requiredFields) {
    assert.ok(emptyErrors.some((error) => error.field === field), `${field} is required`);
  }

  const cases = [
    ['fullName', { fullName: 'Nguyễn Văn 123' }, /chỉ được chứa chữ cái/],
    ['gender', { gender: 'Khác' }, /Giá trị giới tính không hợp lệ/],
    ['birthDate', { birthDate: '08-10-1990' }, /DD\/MM\/YYYY/],
    ['birthDate', { birthDate: '31/02/1990' }, /DD\/MM\/YYYY/],
    ['birthDate', { birthDate: relativeDate({ years: -17 }) }, /đủ 18 tuổi/],
    ['email', { email: 'abc@' }, /Email không đúng định dạng/],
    ['phone', { phone: '123456789' }, /10 chữ số/],
    ['phone', { phone: '09123456789' }, /10 chữ số/],
    ['nationalId', { nationalId: '12345678901' }, /12 chữ số/],
    ['nationalId', { nationalId: '123 45678901' }, /không được chứa khoảng trắng/]
  ];

  for (const [field, overrides, message] of cases) {
    const employee = validEmployee(overrides);
    const error = validateEmployee(employee, employeeFiles(employee))
      .find((item) => item.field === field);
    assert.ok(error, `${field} should reject ${JSON.stringify(overrides)}`);
    assert.match(error.message, message);
  }

  const specialCharactersAllowed = validEmployee({
    hometown: 'Hà Nội; Phường 1',
    address: 'Số 1, Quận 1 - Hà Nội'
  });
  assert.deepEqual(
    validateEmployee(specialCharactersAllowed, employeeFiles(specialCharactersAllowed)),
    []
  );
});

test('accepts a person exactly 18 years old today', () => {
  const employee = validEmployee({ birthDate: relativeDate({ years: -18 }) });
  assert.deepEqual(validateEmployee(employee, employeeFiles(employee)), []);
});

test('validates portrait presence, format and size boundary', () => {
  const employee = validEmployee();
  const files = employeeFiles(employee);

  const missing = validateEmployee(
    employee,
    files.filter((file) => file.fieldname !== 'portrait')
  );
  assert.ok(missing.some((error) =>
    error.field === 'portrait' && /Không được để trống/.test(error.message)));

  const wrongExtension = validateEmployee(employee, replaceUpload(
    files, 'portrait', upload('portrait', 'portrait.pdf', pdfContent)
  ));
  assert.ok(wrongExtension.some((error) =>
    error.field === 'portrait' && /Định dạng ảnh không hợp lệ/.test(error.message)));

  const wrongContent = validateEmployee(employee, replaceUpload(
    files, 'portrait', upload('portrait', 'portrait.png', pdfContent)
  ));
  assert.ok(wrongContent.some((error) =>
    error.field === 'portrait' && /Định dạng ảnh không hợp lệ/.test(error.message)));

  const justUnder = validateEmployee(employee, replaceUpload(
    files, 'portrait', upload('portrait', 'portrait.jpeg', jpegContent, MAX_IMAGE_SIZE - 1)
  ));
  assert.ok(!justUnder.some((error) => error.field === 'portrait'));

  const exactBoundary = validateEmployee(employee, replaceUpload(
    files, 'portrait', upload('portrait', 'portrait.png', pngContent, MAX_IMAGE_SIZE)
  ));
  assert.ok(exactBoundary.some((error) =>
    error.field === 'portrait' && /nhỏ hơn 5MB/.test(error.message)));
});

test('validates work history fields and date order', () => {
  const notArray = validateEmployee(
    validEmployee({ workHistories: 'invalid' }),
    employeeFiles(validEmployee())
  );
  assert.ok(notArray.some((error) => error.field === 'workHistories'));

  const invalidEntry = validateEmployee(
    validEmployee({ workHistories: [null] }),
    employeeFiles(validEmployee())
  );
  assert.ok(invalidEntry.some((error) => error.field === 'workHistories[0]'));

  const missing = validEmployee({
    workHistories: [{ workplace: '', fromDate: '', toDate: '' }]
  });
  const missingErrors = validateEmployee(missing, employeeFiles(missing));
  for (const field of [
    'workHistories[0].workplace',
    'workHistories[0].fromDate',
    'workHistories[0].toDate'
  ]) {
    assert.ok(missingErrors.some((error) => error.field === field), `${field} is required`);
  }

  const fromAfterTo = validEmployee({
    workHistories: [{
      workplace: 'Đơn vị A',
      fromDate: '02/01/2020',
      toDate: '01/01/2020'
    }]
  });
  const orderError = validateEmployee(fromAfterTo, employeeFiles(fromAfterTo))
    .find((error) => error.field === 'workHistories[0].fromDate');
  assert.match(orderError.message, /nhỏ hơn hoặc bằng/);

  const futureToDate = validEmployee({
    workHistories: [{
      workplace: 'Đơn vị A',
      fromDate: relativeDate({ days: -1 }),
      toDate: relativeDate()
    }]
  });
  const futureError = validateEmployee(futureToDate, employeeFiles(futureToDate))
    .find((error) => error.field === 'workHistories[0].toDate');
  assert.match(futureError.message, /Đến ngày phải nhỏ hơn ngày hiện tại/);

  const sameDay = validEmployee({
    workHistories: [{
      workplace: 'Đơn vị A',
      fromDate: '01/01/2020',
      toDate: '01/01/2020'
    }]
  });
  assert.deepEqual(validateEmployee(sameDay, employeeFiles(sameDay)), []);

  const noHistory = validEmployee({ workHistories: [] });
  assert.deepEqual(validateEmployee(noHistory, employeeFiles(noHistory)), []);
});

test('validates degree fields, PDF uploads and size boundary', () => {
  const notArray = validateEmployee(
    validEmployee({ degrees: 'invalid' }),
    employeeFiles(validEmployee())
  );
  assert.ok(notArray.some((error) => error.field === 'degrees'));

  const invalidEntry = validateEmployee(
    validEmployee({ degrees: [null] }),
    employeeFiles(validEmployee())
  );
  assert.ok(invalidEntry.some((error) => error.field === 'degrees[0]'));

  const missing = validEmployee({ degrees: [{ name: '', issuer: '' }] });
  const missingErrors = validateEmployee(missing, employeeFiles(missing));
  assert.ok(missingErrors.some((error) =>
    error.field === 'degrees[0].name' && /Không được để trống/.test(error.message)));
  assert.ok(missingErrors.some((error) =>
    error.field === 'degrees[0].issuer' && /không được để trống/i.test(error.message)));

  const specialCharacters = validEmployee({
    degrees: [{ name: 'Cử nhân@', issuer: 'Đại học #1' }]
  });
  const specialErrors = validateEmployee(specialCharacters, employeeFiles(specialCharacters));
  assert.ok(specialErrors.some((error) => error.field === 'degrees[0].name'));
  assert.ok(specialErrors.some((error) => error.field === 'degrees[0].issuer'));

  const employee = validEmployee();
  const files = employeeFiles(employee);
  const missingFile = validateEmployee(
    employee,
    files.filter((file) => file.fieldname !== 'degrees[0].file')
  );
  assert.ok(missingFile.some((error) =>
    error.field === 'degrees[0].file' && /Không được để trống/.test(error.message)));

  const wrongFormat = validateEmployee(employee, replaceUpload(
    files, 'degrees[0].file', upload('degrees[0].file', 'degree.jpg', pngContent)
  ));
  assert.ok(wrongFormat.some((error) =>
    error.field === 'degrees[0].file' && /Chỉ chấp nhận PDF/.test(error.message)));

  const justUnder = validateEmployee(employee, replaceUpload(
    files,
    'degrees[0].file',
    upload('degrees[0].file', 'degree.pdf', pdfContent, MAX_DOCUMENT_SIZE - 1)
  ));
  assert.ok(!justUnder.some((error) => error.field === 'degrees[0].file'));

  const exactBoundary = validateEmployee(employee, replaceUpload(
    files,
    'degrees[0].file',
    upload('degrees[0].file', 'degree.pdf', pdfContent, MAX_DOCUMENT_SIZE)
  ));
  assert.ok(exactBoundary.some((error) =>
    error.field === 'degrees[0].file' && /nhỏ hơn 10MB/.test(error.message)));

  const noDegree = validEmployee({ degrees: [] });
  assert.deepEqual(validateEmployee(noDegree, employeeFiles(noDegree)), []);

  const multipleDegrees = validEmployee({
    degrees: [
      { name: 'Cử nhân', issuer: 'Đại học A' },
      { name: 'Thạc sĩ', issuer: 'Đại học B' }
    ]
  });
  assert.deepEqual(
    validateEmployee(multipleDegrees, employeeFiles(multipleDegrees)),
    []
  );
});

test('creates an employee with generated code, defaults and baseline-only records', async () => {
  await withServer(async ({ app, baseUrl }) => {
    const response = await postEmployee(baseUrl, validEmployee());
    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.message, 'Thêm mới hồ sơ nhân sự thành công.');
    assert.deepEqual(body.employee, {
      id: 1,
      employeeCode: 'NS000001',
      contractStatus: 'Chưa hợp đồng',
      workStatus: 'Đang chờ xét'
    });

    const database = app.locals.database;
    const saved = database.prepare(`
      SELECT full_name AS fullName, contract_status AS contractStatus,
        work_status AS workStatus, tax_code AS taxCode,
        social_insurance_number AS socialInsuranceNumber,
        health_insurance_number AS healthInsuranceNumber,
        is_foreign_worker AS isForeignWorker, portrait_path AS portraitPath
      FROM employee WHERE id = 1
    `).get();
    assert.equal(saved.fullName, 'Nguyễn Văn An');
    assert.equal(saved.contractStatus, 'Chưa hợp đồng');
    assert.equal(saved.workStatus, 'Đang chờ xét');
    assert.equal(saved.taxCode, null);
    assert.equal(saved.socialInsuranceNumber, null);
    assert.equal(saved.healthInsuranceNumber, null);
    assert.equal(saved.isForeignWorker, 0);
    assert.ok(saved.portraitPath.endsWith('.png'));

    assert.equal(
      database.prepare('SELECT COUNT(*) AS count FROM employee_history').get().count,
      1
    );
    assert.deepEqual(
      database.prepare(`
        SELECT workplace, from_date AS fromDate, to_date AS toDate
        FROM employee_work_history
      `).all(),
      [{ workplace: 'Đơn vị A', fromDate: '01/01/2020', toDate: '01/01/2021' }]
    );
    assert.deepEqual(
      database.prepare('SELECT name, issuer FROM employee_degree').all(),
      [{ name: 'Cử nhân', issuer: 'Đại học A' }]
    );

    const files = database.prepare('SELECT storage_path FROM employee_file').all();
    assert.equal(files.length, 2);
    assert.ok(files.every((file) => fs.existsSync(file.storage_path)));

    for (const table of [
      'employee_family',
      'employee_bank',
      'employee_membership',
      'employee_education',
      'employee_certificate',
      'employee_foreign_worker'
    ]) {
      assert.equal(
        database.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count,
        0,
        `${table} should stay empty`
      );
    }

    const detailResponse = await fetch(`${baseUrl}/api/employees/1`);
    assert.equal(detailResponse.status, 200);
    const details = (await detailResponse.json()).employee;
    assert.equal(details.fullName, 'Nguyễn Văn An');
    assert.equal(details.workHistories[0].workplace, 'Đơn vị A');
    assert.equal(details.degrees[0].name, 'Cử nhân');
  });
});

test('returns validation errors and does not save invalid employees', async () => {
  await withServer(async ({ app, baseUrl }) => {
    const employee = validEmployee({
      fullName: 'Nguyễn Văn 123',
      gender: 'Khác',
      birthDate: relativeDate({ years: -17 }),
      address: '',
      phone: '123456789',
      nationalId: '123 45678901',
      workHistories: [{
        workplace: '',
        fromDate: '02/01/2020',
        toDate: '01/01/2020'
      }],
      degrees: [{ name: 'Cử nhân@', issuer: '' }]
    });
    const response = await postEmployee(baseUrl, employee);
    assert.equal(response.status, 400);
    const fields = (await response.json()).errors.map((error) => error.field);
    for (const field of [
      'fullName',
      'gender',
      'birthDate',
      'address',
      'phone',
      'nationalId',
      'workHistories[0].workplace',
      'workHistories[0].fromDate',
      'degrees[0].name',
      'degrees[0].issuer'
    ]) {
      assert.ok(fields.includes(field), `${field} should be reported`);
    }

    const database = app.locals.database;
    assert.equal(database.prepare('SELECT COUNT(*) AS count FROM employee').get().count, 0);
    assert.equal(database.prepare('SELECT COUNT(*) AS count FROM employee_file').get().count, 0);
  });
});

test('rejects duplicate email, phone and CCCD', async () => {
  await withServer(async ({ app, baseUrl }) => {
    const first = await postEmployee(baseUrl, validEmployee());
    assert.equal(first.status, 201);

    const cases = [
      [{ email: 'an@example.com', phone: '0912345679', nationalId: '123456789013' },
        /Email đã tồn tại/],
      [{ email: 'phone@example.com', phone: '0912345678', nationalId: '123456789013' },
        /Số điện thoại đã tồn tại/],
      [{ email: 'national@example.com', phone: '0912345679', nationalId: '123456789012' },
        /CCCD đã tồn tại/]
    ];

    for (const [overrides, message] of cases) {
      const response = await postEmployee(baseUrl, validEmployee(overrides));
      assert.equal(response.status, 409);
      assert.match((await response.json()).message, message);
    }

    assert.throws(() => {
      app.locals.database.prepare(`
        INSERT INTO employee (
          full_name, gender, birth_date, hometown, email, phone, address,
          national_id, portrait_path
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'Test', 'Nam', '1990-10-08', 'Hà Nội', 'an@example.com',
        '0912345680', 'Hà Nội', '123456789014', 'none'
      );
    }, { code: 'SQLITE_CONSTRAINT_UNIQUE' });
  });
});

test('enforces the portrait size boundary through the API', async () => {
  await withServer(async ({ baseUrl }) => {
    const justUnder = Buffer.concat([
      jpegContent,
      Buffer.alloc(MAX_IMAGE_SIZE - jpegContent.length - 1)
    ]);
    const accepted = await postEmployee(baseUrl, validEmployee(), {
      portrait: justUnder,
      portraitName: 'portrait.jpg'
    });
    assert.equal(accepted.status, 201);

    const exactBoundary = await postEmployee(baseUrl, validEmployee({
      email: 'boundary@example.com',
      phone: '0912345679',
      nationalId: '123456789013'
    }), {
      portrait: filedBuffer(pngContent, MAX_IMAGE_SIZE)
    });
    assert.equal(exactBoundary.status, 400);
    assert.match((await exactBoundary.json()).message, /nhỏ hơn 5MB/);

    const wrongFormat = await postEmployee(baseUrl, validEmployee({
      email: 'format@example.com',
      phone: '0912345680',
      nationalId: '123456789014'
    }), {
      portrait: pdfContent,
      portraitName: 'portrait.pdf'
    });
    assert.equal(wrongFormat.status, 400);
    assert.match((await wrongFormat.json()).message, /Định dạng ảnh không hợp lệ/);
  });
});

test('enforces the degree PDF size boundary through the API', async () => {
  await withServer(async ({ baseUrl }) => {
    const justUnder = Buffer.alloc(MAX_DOCUMENT_SIZE - pdfContent.length - 1);
    pdfContent.copy(justUnder);
    const accepted = await postEmployee(baseUrl, validEmployee(), {
      otherFiles: { 'degrees[0].file': justUnder }
    });
    assert.equal(accepted.status, 201);

    const exactBoundary = await postEmployee(baseUrl, validEmployee({
      email: 'pdf@example.com',
      phone: '0912345679',
      nationalId: '123456789013'
    }), {
      otherFiles: { 'degrees[0].file': filedBuffer(pdfContent, MAX_DOCUMENT_SIZE) }
    });
    assert.equal(exactBoundary.status, 400);
    assert.match((await exactBoundary.json()).message, /nhỏ hơn 10MB/);
  });
});

test('enforces work history date rules through the API', async () => {
  await withServer(async ({ baseUrl }) => {
    const rejected = await postEmployee(baseUrl, validEmployee({
      workHistories: [{
        workplace: 'Đơn vị A',
        fromDate: relativeDate({ days: -1 }),
        toDate: relativeDate()
      }]
    }));
    assert.equal(rejected.status, 400);
    assert.ok((await rejected.json()).errors.some(
      (error) => error.field === 'workHistories[0].toDate'
    ));

    const accepted = await postEmployee(baseUrl, validEmployee({
      email: 'history@example.com',
      phone: '0912345679',
      nationalId: '123456789013'
    }));
    assert.equal(accepted.status, 201);
  });
});
