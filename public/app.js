const appRoot = document.getElementById('app');
const API_BASE = '/api/employees';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;

let renderVersion = 0;
const state = { submitting: false };
const formState = { workHistories: [], degrees: [], degreeFiles: [] };

function beginRender() {
  renderVersion += 1;
  return renderVersion;
}

function isCurrent(token) {
  return token === renderVersion;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function errorTestId(field) {
  return `error-${field.replace(/[^A-Za-z0-9]+/g, '-')}`;
}

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

function parseDate(value) {
  if (typeof value !== 'string') {
    return null;
  }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) {
    return null;
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day) {
    return null;
  }
  return date;
}

function dateAtStartOfToday() {
  const today = new Date();
  return new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
}

function hasValidAge(birthDate) {
  const today = dateAtStartOfToday();
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
  const birthdayNotReached =
    today.getUTCMonth() < birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() &&
      today.getUTCDate() < birthDate.getUTCDate());
  if (birthdayNotReached) {
    age -= 1;
  }
  return age >= 18;
}

function hasNoSpecialCharacters(value) {
  return /^[\p{L}\p{M}\p{N}\s]+$/u.test(value);
}

function showLoading(container) {
  container.innerHTML = '<div class="state" data-testid="loading-state">Đang tải dữ liệu...</div>';
}

function renderErrorState(container, message, options = {}) {
  const action = options.action || 'reload-list';
  const label = options.label || 'Thử lại';
  const testId = options.testId || 'reload-button';
  container.innerHTML = `
    <div class="state" data-testid="error-state">
      <p>${escapeHtml(message)}</p>
      <button type="button" data-action="${action}" data-testid="${testId}">${escapeHtml(label)}</button>
    </div>
  `;
}

async function renderList() {
  const token = beginRender();
  appRoot.innerHTML = `
    <section class="page">
      <div class="page-header">
        <h1>Danh sách nhân sự</h1>
        <div class="actions">
          <button type="button" data-action="reload-list" data-testid="reload-button">Tải lại</button>
          <button type="button" class="primary" data-action="add-employee" data-testid="add-employee-button">Thêm nhân sự</button>
        </div>
      </div>
      <div data-testid="employee-list"></div>
    </section>
  `;
  const container = appRoot.querySelector('[data-testid="employee-list"]');
  showLoading(container);

  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error(`API trả về HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!isCurrent(token)) {
      return;
    }

    const employees = Array.isArray(data.employees) ? data.employees : [];
    if (employees.length === 0) {
      container.innerHTML = '<div class="state" data-testid="empty-state">Chưa có hồ sơ nhân sự nào.</div>';
      return;
    }

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Mã nhân sự</th>
            <th>Họ tên</th>
            <th>Email</th>
            <th>Điện thoại</th>
            <th>Hợp đồng</th>
            <th>Làm việc</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${employees.map((employee) => `
            <tr data-testid="employee-row" data-id="${escapeHtml(employee.id)}">
              <td data-testid="list-employee-code">${escapeHtml(employee.employeeCode)}</td>
              <td>${escapeHtml(employee.fullName)}</td>
              <td>${escapeHtml(employee.email)}</td>
              <td>${escapeHtml(employee.phone)}</td>
              <td>${escapeHtml(employee.contractStatus)}</td>
              <td>${escapeHtml(employee.workStatus)}</td>
              <td>
                <button type="button" data-action="view-detail" data-id="${escapeHtml(employee.id)}" data-testid="view-detail-button">Xem chi tiết</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    if (isCurrent(token)) {
      renderErrorState(container, 'Không thể tải danh sách nhân sự.');
    }
  }
}

function renderWorkRows() {
  const container = appRoot.querySelector('[data-testid="work-histories"]');
  container.innerHTML = formState.workHistories.map((row, index) => `
    <div class="repeater-row" data-testid="work-history-row" data-index="${index}">
      <div class="field">
        <label for="workplace-${index}">Nơi công tác</label>
        <input id="workplace-${index}" data-testid="workplace-input" data-group="work"
          data-row-index="${index}" data-field="workplace" value="${escapeHtml(row.workplace)}">
        <div class="field-error" data-testid="${errorTestId(`workHistories[${index}].workplace`)}"></div>
      </div>
      <div class="field">
        <label for="from-date-${index}">Từ ngày</label>
        <input id="from-date-${index}" data-testid="from-date-input" data-group="work"
          data-row-index="${index}" data-field="fromDate" placeholder="DD/MM/YYYY"
          value="${escapeHtml(row.fromDate)}">
        <div class="field-error" data-testid="${errorTestId(`workHistories[${index}].fromDate`)}"></div>
      </div>
      <div class="field">
        <label for="to-date-${index}">Đến ngày</label>
        <input id="to-date-${index}" data-testid="to-date-input" data-group="work"
          data-row-index="${index}" data-field="toDate" placeholder="DD/MM/YYYY"
          value="${escapeHtml(row.toDate)}">
        <div class="field-error" data-testid="${errorTestId(`workHistories[${index}].toDate`)}"></div>
      </div>
      <button type="button" class="danger" data-action="remove-work-history"
        data-index="${index}" data-testid="remove-work-history-button">Xóa</button>
    </div>
  `).join('');
}

function renderDegreeRows() {
  const container = appRoot.querySelector('[data-testid="degrees"]');
  container.innerHTML = formState.degrees.map((row, index) => `
    <div class="repeater-row degree-row" data-testid="degree-row" data-index="${index}">
      <div class="field">
        <label for="degree-name-${index}">Tên bằng</label>
        <input id="degree-name-${index}" data-testid="degree-name-input" data-group="degree"
          data-row-index="${index}" data-field="name" value="${escapeHtml(row.name)}">
        <div class="field-error" data-testid="${errorTestId(`degrees[${index}].name`)}"></div>
      </div>
      <div class="field">
        <label for="degree-issuer-${index}">Nơi cấp</label>
        <input id="degree-issuer-${index}" data-testid="degree-issuer-input" data-group="degree"
          data-row-index="${index}" data-field="issuer" value="${escapeHtml(row.issuer)}">
        <div class="field-error" data-testid="${errorTestId(`degrees[${index}].issuer`)}"></div>
      </div>
      <div class="field">
        <label for="degree-file-${index}">File PDF</label>
        <input id="degree-file-${index}" type="file" accept="application/pdf,.pdf"
          data-testid="degree-file-input" data-degree-index="${index}">
        <div class="field-error" data-testid="${errorTestId(`degrees[${index}].file`)}"></div>
      </div>
      <button type="button" class="danger" data-action="remove-degree"
        data-index="${index}" data-testid="remove-degree-button">Xóa</button>
    </div>
  `).join('');
}

function renderForm() {
  beginRender();
  state.submitting = false;
  formState.workHistories = [];
  formState.degrees = [];
  formState.degreeFiles = [];

  appRoot.innerHTML = `
    <section class="page">
      <div class="page-header">
        <h1>Thêm nhân sự</h1>
        <div class="actions">
          <button type="button" data-action="back-to-list" data-testid="back-to-list-button">Về danh sách</button>
        </div>
      </div>
      <div class="alert error hidden" data-testid="api-error"></div>
      <div class="alert success hidden" data-testid="success-message"></div>
      <form data-testid="employee-form" novalidate>
        <div class="alert error hidden" data-testid="validation-error"></div>
        <fieldset>
          <legend>Ảnh chân dung</legend>
          <div class="field">
            <label for="portrait-input">Ảnh PNG/JPG/JPEG (&lt; 5MB)</label>
            <input id="portrait-input" type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg"
              data-testid="portrait-input">
            <div class="field-error" data-testid="${errorTestId('portrait')}"></div>
          </div>
        </fieldset>
        <fieldset>
          <legend>Thông tin cá nhân</legend>
          <div class="grid">
            <div class="field">
              <label for="full-name-input">Họ và tên</label>
              <input id="full-name-input" data-testid="full-name-input">
              <div class="field-error" data-testid="${errorTestId('fullName')}"></div>
            </div>
            <div class="field">
              <label for="gender-select">Giới tính</label>
              <select id="gender-select" data-testid="gender-select">
                <option value="">-- Chọn --</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
              <div class="field-error" data-testid="${errorTestId('gender')}"></div>
            </div>
            <div class="field">
              <label for="birth-date-input">Ngày sinh (DD/MM/YYYY)</label>
              <input id="birth-date-input" data-testid="birth-date-input" placeholder="DD/MM/YYYY">
              <div class="field-error" data-testid="${errorTestId('birthDate')}"></div>
            </div>
            <div class="field">
              <label for="hometown-input">Quê quán</label>
              <input id="hometown-input" data-testid="hometown-input">
              <div class="field-error" data-testid="${errorTestId('hometown')}"></div>
            </div>
            <div class="field">
              <label for="email-input">Email</label>
              <input id="email-input" data-testid="email-input">
              <div class="field-error" data-testid="${errorTestId('email')}"></div>
            </div>
            <div class="field">
              <label for="phone-input">Số điện thoại</label>
              <input id="phone-input" data-testid="phone-input">
              <div class="field-error" data-testid="${errorTestId('phone')}"></div>
            </div>
            <div class="field">
              <label for="address-input">Địa chỉ</label>
              <input id="address-input" data-testid="address-input">
              <div class="field-error" data-testid="${errorTestId('address')}"></div>
            </div>
            <div class="field">
              <label for="national-id-input">CCCD</label>
              <input id="national-id-input" data-testid="national-id-input">
              <div class="field-error" data-testid="${errorTestId('nationalId')}"></div>
            </div>
          </div>
        </fieldset>
        <fieldset>
          <legend>Quá trình công tác</legend>
          <div data-testid="work-histories"></div>
          <button type="button" data-action="add-work-history" data-testid="add-work-history-button">+ Thêm dòng công tác</button>
        </fieldset>
        <fieldset>
          <legend>Bằng cấp</legend>
          <div data-testid="degrees"></div>
          <button type="button" data-action="add-degree" data-testid="add-degree-button">+ Thêm bằng cấp</button>
        </fieldset>
        <div class="actions">
          <button type="submit" class="primary" data-testid="submit-button">Lưu hồ sơ</button>
          <span class="hidden" data-testid="submit-loading">Đang lưu...</span>
        </div>
      </form>
    </section>
  `;

  renderWorkRows();
  renderDegreeRows();
  appRoot.querySelector('[data-testid="employee-form"]').addEventListener('submit', handleSubmit);
}

function clearMessages() {
  const summary = appRoot.querySelector('[data-testid="validation-error"]');
  summary.innerHTML = '';
  summary.classList.add('hidden');
  appRoot.querySelectorAll('.field-error').forEach((element) => {
    element.textContent = '';
  });
  appRoot.querySelector('[data-testid="api-error"]').classList.add('hidden');
  appRoot.querySelector('[data-testid="success-message"]').classList.add('hidden');
}

function showErrors(errors, fallbackMessage) {
  if (!errors || errors.length === 0) {
    showApiError(fallbackMessage || 'Dữ liệu không hợp lệ.');
    return;
  }
  const summary = appRoot.querySelector('[data-testid="validation-error"]');
  summary.innerHTML = `
    <strong>Vui lòng kiểm tra dữ liệu:</strong>
    <ul class="validation-summary">
      ${errors.map((error) => `
        <li data-testid="validation-error-item">
          ${escapeHtml(error.field)}: ${escapeHtml(error.message)}
        </li>
      `).join('')}
    </ul>
  `;
  summary.classList.remove('hidden');

  for (const error of errors) {
    const slot = appRoot.querySelector(`.field-error[data-testid="${errorTestId(error.field)}"]`);
    if (slot) {
      slot.textContent = error.message;
    }
  }
}

function showApiError(message) {
  const element = appRoot.querySelector('[data-testid="api-error"]');
  element.textContent = message;
  element.classList.remove('hidden');
}

function showSuccess(body) {
  const created = body.employee || {};
  const element = appRoot.querySelector('[data-testid="success-message"]');
  element.innerHTML = `
    <strong>${escapeHtml(body.message || 'Thêm mới hồ sơ nhân sự thành công.')}</strong>
    <div>Mã nhân sự: <span data-testid="created-employee-code">${escapeHtml(created.employeeCode)}</span></div>
    <div class="actions">
      <button type="button" data-action="view-created" data-id="${escapeHtml(created.id)}" data-testid="view-created-button">Xem chi tiết</button>
      <button type="button" data-action="back-to-list-from-success" data-testid="back-to-list-from-success-button">Về danh sách</button>
    </div>
  `;
  element.classList.remove('hidden');
}

function setSubmitting(submitting) {
  const button = appRoot.querySelector('[data-testid="submit-button"]');
  const loading = appRoot.querySelector('[data-testid="submit-loading"]');
  if (button) {
    button.disabled = submitting;
  }
  if (loading) {
    loading.classList.toggle('hidden', !submitting);
  }
}

function collectPayload() {
  const value = (testId) => appRoot.querySelector(`[data-testid="${testId}"]`).value;
  return {
    fullName: value('full-name-input'),
    gender: value('gender-select'),
    birthDate: value('birth-date-input'),
    hometown: value('hometown-input'),
    email: value('email-input'),
    phone: value('phone-input'),
    address: value('address-input'),
    nationalId: value('national-id-input'),
    workHistories: formState.workHistories.map((row) => ({
      workplace: row.workplace,
      fromDate: row.fromDate,
      toDate: row.toDate
    })),
    degrees: formState.degrees.map((row) => ({
      name: row.name,
      issuer: row.issuer
    }))
  };
}

function validateClient(payload, portraitFile, degreeFiles) {
  const errors = [];
  const requiredFields = [
    ['fullName', 'Không được để trống'],
    ['gender', 'Giới tính không được để trống.'],
    ['birthDate', 'Ngày sinh không được để trống.'],
    ['hometown', 'Không được để trống'],
    ['email', 'Email không được để trống.'],
    ['phone', 'Số điện thoại không được để trống.'],
    ['address', 'Không được để trống'],
    ['nationalId', 'CCCD không được để trống.']
  ];

  for (const [field, message] of requiredFields) {
    if (isEmpty(payload[field])) {
      errors.push({ field, message });
    }
  }

  if (!isEmpty(payload.fullName) && !/^[\p{L}\p{M} ]+$/u.test(payload.fullName)) {
    errors.push({
      field: 'fullName',
      message: 'Họ tên không hợp lệ, chỉ được chứa chữ cái và khoảng trắng.'
    });
  }
  if (!isEmpty(payload.gender) && !['Nam', 'Nữ'].includes(payload.gender)) {
    errors.push({ field: 'gender', message: 'Giá trị giới tính không hợp lệ.' });
  }

  const birthDate = parseDate(payload.birthDate);
  if (!isEmpty(payload.birthDate) && !birthDate) {
    errors.push({ field: 'birthDate', message: 'Ngày sinh không đúng định dạng DD/MM/YYYY.' });
  } else if (birthDate && !hasValidAge(birthDate)) {
    errors.push({ field: 'birthDate', message: 'Nhân sự phải đủ 18 tuổi.' });
  }

  if (!isEmpty(payload.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    errors.push({ field: 'email', message: 'Email không đúng định dạng.' });
  }
  if (!isEmpty(payload.phone) && !/^\d{10}$/.test(payload.phone)) {
    errors.push({ field: 'phone', message: 'Số điện thoại phải gồm 10 chữ số.' });
  }
  if (!isEmpty(payload.nationalId) && /\s/.test(payload.nationalId)) {
    errors.push({ field: 'nationalId', message: 'CCCD không được chứa khoảng trắng.' });
  } else if (!isEmpty(payload.nationalId) && !/^\d{12}$/.test(payload.nationalId)) {
    errors.push({ field: 'nationalId', message: 'CCCD phải gồm 12 chữ số.' });
  }

  if (!portraitFile) {
    errors.push({ field: 'portrait', message: 'Không được để trống' });
  } else {
    const extension = portraitFile.name.toLowerCase().split('.').pop();
    if (!['png', 'jpg', 'jpeg'].includes(extension)) {
      errors.push({
        field: 'portrait',
        message: 'Định dạng ảnh không hợp lệ. Chỉ chấp nhận PNG, JPG hoặc JPEG.'
      });
    } else if (portraitFile.size >= MAX_IMAGE_SIZE) {
      errors.push({ field: 'portrait', message: 'Dung lượng ảnh phải nhỏ hơn 5MB.' });
    }
  }

  payload.workHistories.forEach((history, index) => {
    const prefix = `workHistories[${index}]`;
    if (isEmpty(history.workplace)) {
      errors.push({ field: `${prefix}.workplace`, message: 'Nơi công tác không được để trống.' });
    }
    let fromDate = null;
    if (isEmpty(history.fromDate)) {
      errors.push({ field: `${prefix}.fromDate`, message: 'Không được để trống' });
    } else {
      fromDate = parseDate(history.fromDate);
      if (!fromDate) {
        errors.push({
          field: `${prefix}.fromDate`,
          message: 'Từ ngày không đúng định dạng DD/MM/YYYY.'
        });
      }
    }
    let toDate = null;
    if (isEmpty(history.toDate)) {
      errors.push({ field: `${prefix}.toDate`, message: 'Không được để trống' });
    } else {
      toDate = parseDate(history.toDate);
      if (!toDate) {
        errors.push({
          field: `${prefix}.toDate`,
          message: 'Đến ngày không đúng định dạng DD/MM/YYYY.'
        });
      }
    }
    if (fromDate && toDate && fromDate > toDate) {
      errors.push({
        field: `${prefix}.fromDate`,
        message: 'Từ ngày phải nhỏ hơn hoặc bằng Đến ngày.'
      });
    }
    if (toDate && toDate >= dateAtStartOfToday()) {
      errors.push({
        field: `${prefix}.toDate`,
        message: 'Đến ngày phải nhỏ hơn ngày hiện tại.'
      });
    }
  });

  payload.degrees.forEach((degree, index) => {
    const prefix = `degrees[${index}]`;
    if (isEmpty(degree.name)) {
      errors.push({ field: `${prefix}.name`, message: 'Không được để trống' });
    } else if (!hasNoSpecialCharacters(degree.name)) {
      errors.push({ field: `${prefix}.name`, message: 'Tên bằng không được chứa ký tự đặc biệt.' });
    }
    if (isEmpty(degree.issuer)) {
      errors.push({ field: `${prefix}.issuer`, message: 'Nơi cấp không được để trống.' });
    } else if (!hasNoSpecialCharacters(degree.issuer)) {
      errors.push({ field: `${prefix}.issuer`, message: 'Nơi cấp không được chứa ký tự đặc biệt.' });
    }
    const file = degreeFiles[index];
    if (!file) {
      errors.push({ field: `${prefix}.file`, message: 'Không được để trống' });
    } else {
      const extension = file.name.toLowerCase().split('.').pop();
      if (extension !== 'pdf') {
        errors.push({ field: `${prefix}.file`, message: 'Định dạng file không hợp lệ. Chỉ chấp nhận PDF.' });
      } else if (file.size >= MAX_DOCUMENT_SIZE) {
        errors.push({ field: `${prefix}.file`, message: 'Dung lượng file phải nhỏ hơn 10MB.' });
      }
    }
  });

  return errors;
}

function buildFormData(payload, portraitFile, degreeFiles) {
  const body = new FormData();
  body.append('employee', JSON.stringify(payload));
  if (portraitFile) {
    body.append('portrait', portraitFile, portraitFile.name);
  }
  degreeFiles.forEach((file, index) => {
    if (file) {
      body.append(`degrees[${index}].file`, file, file.name);
    }
  });
  return body;
}

async function handleSubmit(event) {
  event.preventDefault();
  if (state.submitting) {
    return;
  }

  const token = renderVersion;
  clearMessages();

  const payload = collectPayload();
  const portraitFile = appRoot.querySelector('[data-testid="portrait-input"]').files[0] || null;
  const clientErrors = validateClient(payload, portraitFile, formState.degreeFiles);
  if (clientErrors.length > 0) {
    showErrors(clientErrors);
    return;
  }

  state.submitting = true;
  setSubmitting(true);
  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      body: buildFormData(payload, portraitFile, formState.degreeFiles)
    });
    let body = {};
    try {
      body = await response.json();
    } catch (error) {
      body = {};
    }

    if (!isCurrent(token)) {
      return;
    }
    if (!response.ok) {
      if (Array.isArray(body.errors) && body.errors.length > 0) {
        showErrors(body.errors, body.message);
      } else {
        showApiError(body.message || 'Có lỗi xảy ra khi lưu hồ sơ.');
      }
      return;
    }
    showSuccess(body);
  } catch (error) {
    if (isCurrent(token)) {
      showApiError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
    }
  } finally {
    state.submitting = false;
    if (isCurrent(token)) {
      setSubmitting(false);
    }
  }
}

async function renderDetail(id) {
  const token = beginRender();
  appRoot.innerHTML = `
    <section class="page">
      <div class="page-header">
        <h1>Chi tiết hồ sơ nhân sự</h1>
        <div class="actions">
          <button type="button" data-action="back-to-list" data-testid="back-to-list-button">Về danh sách</button>
          <button type="button" class="primary" data-action="add-employee" data-testid="add-employee-button">Thêm nhân sự</button>
        </div>
      </div>
      <div data-testid="detail-container"></div>
    </section>
  `;
  const container = appRoot.querySelector('[data-testid="detail-container"]');
  showLoading(container);

  try {
    const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`);
    if (!response.ok) {
      throw new Error(`API trả về HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!isCurrent(token)) {
      return;
    }
    const employee = data.employee || {};
    const workHistories = Array.isArray(employee.workHistories) ? employee.workHistories : [];
    const degrees = Array.isArray(employee.degrees) ? employee.degrees : [];

    container.innerHTML = `
      <div class="panel" data-testid="employee-detail">
        <dl class="detail-grid">
          <dt>Mã nhân sự</dt>
          <dd data-testid="detail-employee-code">${escapeHtml(employee.employeeCode)}</dd>
          <dt>Họ tên</dt>
          <dd data-testid="detail-full-name">${escapeHtml(employee.fullName)}</dd>
          <dt>Giới tính</dt>
          <dd data-testid="detail-gender">${escapeHtml(employee.gender)}</dd>
          <dt>Ngày sinh</dt>
          <dd data-testid="detail-birth-date">${escapeHtml(employee.birthDate)}</dd>
          <dt>Quê quán</dt>
          <dd data-testid="detail-hometown">${escapeHtml(employee.hometown)}</dd>
          <dt>Email</dt>
          <dd data-testid="detail-email">${escapeHtml(employee.email)}</dd>
          <dt>Số điện thoại</dt>
          <dd data-testid="detail-phone">${escapeHtml(employee.phone)}</dd>
          <dt>Địa chỉ</dt>
          <dd data-testid="detail-address">${escapeHtml(employee.address)}</dd>
          <dt>CCCD</dt>
          <dd data-testid="detail-national-id">${escapeHtml(employee.nationalId)}</dd>
          <dt>Trạng thái hợp đồng</dt>
          <dd data-testid="detail-contract-status">${escapeHtml(employee.contractStatus)}</dd>
          <dt>Trạng thái làm việc</dt>
          <dd data-testid="detail-work-status">${escapeHtml(employee.workStatus)}</dd>
        </dl>
        <h2>Quá trình công tác</h2>
        ${workHistories.length === 0
          ? '<div class="state" data-testid="detail-work-history-empty">Chưa có quá trình công tác.</div>'
          : workHistories.map((history) => `
              <div class="repeater-row" data-testid="detail-work-history-row">
                <div>${escapeHtml(history.workplace)}</div>
                <div>${escapeHtml(history.fromDate)}</div>
                <div>${escapeHtml(history.toDate)}</div>
              </div>
            `).join('')}
        <h2>Bằng cấp</h2>
        ${degrees.length === 0
          ? '<div class="state" data-testid="detail-degree-empty">Chưa có bằng cấp.</div>'
          : degrees.map((degree) => `
              <div class="repeater-row" data-testid="detail-degree-row">
                <div>${escapeHtml(degree.name)}</div>
                <div>${escapeHtml(degree.issuer)}</div>
              </div>
            `).join('')}
      </div>
    `;
  } catch (error) {
    if (isCurrent(token)) {
      renderErrorState(container, 'Không thể tải chi tiết hồ sơ.', {
        action: 'back-to-list',
        label: 'Về danh sách',
        testId: 'back-to-list-button'
      });
    }
  }
}

function renderRoute() {
  const hash = window.location.hash;
  if (window.QLNSModuleRoutes && window.QLNSModuleRoutes.render(hash)) {
    return;
  }
  if (hash === '' || hash === '#/' || hash === '#/employees') {
    renderList();
    return;
  }
  if (hash === '#/employees/new') {
    renderForm();
    return;
  }
  const match = /^#\/employees\/(\d+)$/.exec(hash);
  if (match) {
    renderDetail(match[1]);
    return;
  }
  renderList();
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) {
    return;
  }
  const action = target.dataset.action;
  if (action === 'add-employee') {
    window.location.hash = '#/employees/new';
  } else if (action === 'reload-list') {
    renderList();
  } else if (action === 'view-detail' || action === 'view-created') {
    window.location.hash = `#/employees/${target.dataset.id}`;
  } else if (action === 'back-to-list' || action === 'back-to-list-from-success') {
    window.location.hash = '#/employees';
  } else if (action === 'add-work-history') {
    formState.workHistories.push({ workplace: '', fromDate: '', toDate: '' });
    renderWorkRows();
  } else if (action === 'remove-work-history') {
    formState.workHistories.splice(Number(target.dataset.index), 1);
    renderWorkRows();
  } else if (action === 'add-degree') {
    formState.degrees.push({ name: '', issuer: '' });
    formState.degreeFiles.push(null);
    renderDegreeRows();
  } else if (action === 'remove-degree') {
    const index = Number(target.dataset.index);
    formState.degrees.splice(index, 1);
    formState.degreeFiles.splice(index, 1);
    renderDegreeRows();
  }
});

document.addEventListener('input', (event) => {
  const element = event.target;
  if (!element.dataset.rowIndex) {
    return;
  }
  const index = Number(element.dataset.rowIndex);
  const field = element.dataset.field;
  if (element.dataset.group === 'work') {
    formState.workHistories[index][field] = element.value;
  } else if (element.dataset.group === 'degree') {
    formState.degrees[index][field] = element.value;
  }
});

document.addEventListener('change', (event) => {
  const element = event.target;
  if (element.dataset.testid === 'degree-file-input') {
    formState.degreeFiles[Number(element.dataset.degreeIndex)] = element.files[0] || null;
  }
});

window.addEventListener('hashchange', renderRoute);
renderRoute();
