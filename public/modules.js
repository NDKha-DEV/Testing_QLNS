(function () {
  const appRoot = document.getElementById('app');
  const EMPLOYEE_API = '/api/employees';
  const ORGANIZATION_UNIT_API = '/api/organization-units';
  const SALARY_COEFFICIENT_API = '/api/salary-coefficients';
  const USER_ACCOUNT_API = '/api/user-accounts';

  let renderVersion = 0;
  let employeeOptionsVersion = 0;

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

  function readValue(testId) {
    const element = appRoot.querySelector(`[data-testid="${testId}"]`);
    return element ? element.value : '';
  }

  function showLoading(container) {
    container.innerHTML = '<div class="state" data-testid="loading-state">Đang tải dữ liệu...</div>';
  }

  function clearMessages() {
    const summary = appRoot.querySelector('[data-testid="validation-error"]');
    if (summary) {
      summary.innerHTML = '';
      summary.classList.add('hidden');
    }
    appRoot.querySelectorAll('.field-error').forEach((element) => {
      element.textContent = '';
    });
    const apiError = appRoot.querySelector('[data-testid="api-error"]');
    if (apiError) {
      apiError.textContent = '';
      apiError.classList.add('hidden');
    }
    const success = appRoot.querySelector('[data-testid="success-message"]');
    if (success) {
      success.classList.add('hidden');
    }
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

    errors.forEach((error) => {
      const slot = appRoot.querySelector(`.field-error[data-testid="${errorTestId(error.field)}"]`);
      if (slot) {
        slot.textContent = error.message;
      }
    });
  }

  function showApiError(message) {
    const element = appRoot.querySelector('[data-testid="api-error"]');
    element.textContent = message;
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

  async function submitCreate(url, payload, token, showSuccess) {
    clearMessages();
    setSubmitting(true);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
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
          showApiError(body.message || 'Có lỗi xảy ra khi lưu dữ liệu.');
        }
        return;
      }
      showSuccess(body);
    } catch (error) {
      if (isCurrent(token)) {
        showApiError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
      }
    } finally {
      if (isCurrent(token)) {
        setSubmitting(false);
      }
    }
  }

  function fieldHtml(options) {
    const fullClass = options.full ? ' class="field full"' : ' class="field"';
    return `
      <div${fullClass}>
        <label for="${options.id}">${options.label}</label>
        ${options.control}
        <div class="field-error" data-testid="${errorTestId(options.field)}"></div>
      </div>
    `;
  }

  function pageShell(title, formTestId, formHtml) {
    appRoot.innerHTML = `
      <section class="page">
        <div class="page-header">
          <h1>${escapeHtml(title)}</h1>
        </div>
        <div class="alert error hidden" data-testid="api-error"></div>
        <div class="alert success hidden" data-testid="success-message"></div>
        <form data-testid="${formTestId}" novalidate>
          <div class="alert error hidden" data-testid="validation-error"></div>
          ${formHtml}
          <div class="actions">
            <button type="submit" class="primary" data-testid="submit-button">${title}</button>
            <span class="hidden" data-testid="submit-loading">Đang lưu...</span>
          </div>
        </form>
      </section>
    `;
  }

  function isHttpUrl(value) {
    try {
      const url = new URL(value);
      return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
    } catch (error) {
      return false;
    }
  }

  const UNIT_TYPES = ['Khoa', 'Phòng', 'Ban', 'Bộ môn'];

  function validateOrganizationUnit(payload) {
    const errors = [];

    if (isEmpty(payload.unitName)) {
      errors.push({ field: 'unitName', message: 'Vui lòng nhập tên đơn vị' });
    } else if (/[\p{Cc}]/u.test(payload.unitName)) {
      errors.push({ field: 'unitName', message: 'Thông tin không đúng định dạng' });
    } else if (Array.from(payload.unitName).length > 100) {
      errors.push({ field: 'unitName', message: 'Tên đơn vị không vượt quá 100 ký tự' });
    }

    if (isEmpty(payload.unitCode)) {
      errors.push({ field: 'unitCode', message: 'Vui lòng nhập mã đơn vị' });
    } else if (Array.from(payload.unitCode).length > 20) {
      errors.push({ field: 'unitCode', message: 'Mã đơn vị không vượt quá 20 ký tự' });
    } else if (!/^[a-zA-Z0-9_-]+$/.test(payload.unitCode)) {
      errors.push({ field: 'unitCode', message: 'Thông tin không đúng định dạng' });
    }

    if (isEmpty(payload.unitType)) {
      errors.push({ field: 'unitType', message: 'Vui lòng chọn loại đơn vị' });
    } else if (!UNIT_TYPES.includes(payload.unitType)) {
      errors.push({ field: 'unitType', message: 'Thông tin không đúng định dạng' });
    }

    if (isEmpty(payload.email)) {
      errors.push({ field: 'email', message: 'Vui lòng nhập email' });
    } else if (Array.from(payload.email).length > 100) {
      errors.push({ field: 'email', message: 'Email không vượt quá 100 ký tự' });
    } else if (/\s/.test(payload.email) ||
        !/^[^@]+@[^@.]+(?:\.[^@.]+)+$/.test(payload.email)) {
      errors.push({ field: 'email', message: 'Thông tin không đúng định dạng' });
    }

    if (isEmpty(payload.phone)) {
      errors.push({ field: 'phone', message: 'Vui lòng nhập số điện thoại' });
    } else if (!/^0\d{9}$/.test(payload.phone)) {
      errors.push({ field: 'phone', message: 'Thông tin không đúng định dạng' });
    }

    if (payload.website !== '') {
      if (/\s/.test(payload.website) || payload.website.trim() === '') {
        errors.push({ field: 'website', message: 'Thông tin không đúng định dạng' });
      } else if (Array.from(payload.website).length > 2048) {
        errors.push({ field: 'website', message: 'Website không vượt quá 2048 ký tự' });
      } else if (!isHttpUrl(payload.website)) {
        errors.push({ field: 'website', message: 'Thông tin không đúng định dạng' });
      }
    }

    if (payload.address !== '') {
      if (payload.address.trim() === '') {
        errors.push({ field: 'address', message: 'Thông tin không đúng định dạng' });
      } else if (Array.from(payload.address).length > 200) {
        errors.push({ field: 'address', message: 'Địa chỉ không vượt quá 200 ký tự' });
      }
    }

    const parentUnitId = payload.parentUnitId;
    if (parentUnitId !== undefined && parentUnitId !== null && parentUnitId !== '' &&
        (!Number.isInteger(Number(parentUnitId)) || Number(parentUnitId) <= 0)) {
      errors.push({ field: 'parentUnitId', message: 'Đơn vị cha không hợp lệ' });
    }

    return errors;
  }

  function collectOrganizationUnit() {
    const payload = {
      unitName: readValue('unit-name-input'),
      unitCode: readValue('unit-code-input'),
      unitType: readValue('unit-type-select'),
      email: readValue('unit-email-input'),
      phone: readValue('unit-phone-input'),
      website: readValue('unit-website-input'),
      address: readValue('unit-address-input')
    };
    const parentUnitId = readValue('unit-parent-id-input');
    if (parentUnitId !== '') {
      payload.parentUnitId = parentUnitId;
    }
    return payload;
  }

  function renderOrganizationUnitForm() {
    const token = beginRender();
    pageShell('Thêm mới đơn vị tổ chức', 'organization-unit-form', `
      <fieldset>
        <legend>Thông tin đơn vị</legend>
        <div class="grid">
          ${fieldHtml({
            field: 'unitName', id: 'unit-name-input', label: 'Tên đơn vị',
            control: '<input id="unit-name-input" data-testid="unit-name-input">'
          })}
          ${fieldHtml({
            field: 'unitCode', id: 'unit-code-input', label: 'Mã đơn vị',
            control: '<input id="unit-code-input" data-testid="unit-code-input">'
          })}
          ${fieldHtml({
            field: 'unitType', id: 'unit-type-select', label: 'Loại đơn vị',
            control: `<select id="unit-type-select" data-testid="unit-type-select">
              <option value="">-- Chọn --</option>
              ${UNIT_TYPES.map((type) => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join('')}
            </select>`
          })}
          ${fieldHtml({
            field: 'email', id: 'unit-email-input', label: 'Email',
            control: '<input id="unit-email-input" data-testid="unit-email-input">'
          })}
          ${fieldHtml({
            field: 'phone', id: 'unit-phone-input', label: 'Số điện thoại (0 + 9 chữ số)',
            control: '<input id="unit-phone-input" data-testid="unit-phone-input">'
          })}
          ${fieldHtml({
            field: 'website', id: 'unit-website-input', label: 'Website (http/https, không bắt buộc)',
            control: '<input id="unit-website-input" data-testid="unit-website-input">'
          })}
          ${fieldHtml({
            field: 'address', id: 'unit-address-input', label: 'Địa chỉ (không bắt buộc)',
            control: '<input id="unit-address-input" data-testid="unit-address-input">'
          })}
          ${fieldHtml({
            field: 'parentUnitId', id: 'unit-parent-id-input', label: 'ID đơn vị cha (không bắt buộc)',
            control: '<input id="unit-parent-id-input" data-testid="unit-parent-id-input" inputmode="numeric">'
          })}
        </div>
      </fieldset>
    `);

    appRoot.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (!isCurrent(token)) {
        return;
      }
      const payload = collectOrganizationUnit();
      const errors = validateOrganizationUnit(payload);
      if (errors.length > 0) {
        clearMessages();
        showErrors(errors);
        return;
      }
      const requestToken = renderVersion;
      submitCreate(ORGANIZATION_UNIT_API, payload, requestToken, (body) => {
        const unit = body.unit || {};
        const success = appRoot.querySelector('[data-testid="success-message"]');
        success.innerHTML = `
          <strong>${escapeHtml(body.message || 'Tạo đơn vị thành công')}</strong>
          <div>Mã đơn vị: <span data-testid="created-unit-code">${escapeHtml(unit.unitCode)}</span></div>
          <div>Tên đơn vị: <span data-testid="created-unit-name">${escapeHtml(unit.unitName)}</span></div>
          <div>Trạng thái: <span data-testid="created-unit-status">${escapeHtml(unit.status)}</span></div>
        `;
        success.classList.remove('hidden');
      });
    });
  }

  function parseNumber(value) {
    if (typeof value !== 'number' && typeof value !== 'string') {
      return null;
    }
    if (typeof value === 'string' && value.trim() === '') {
      return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function validateSalaryCoefficient(payload) {
    const errors = [];

    if (isEmpty(payload.coefficientCode)) {
      errors.push({ field: 'coefficientCode', message: 'Mã hệ số lương không được để trống' });
    }
    if (isEmpty(payload.civilServantRank)) {
      errors.push({ field: 'civilServantRank', message: 'Vui lòng điền ngạch viên chức' });
    }

    if (isEmpty(payload.salaryStep)) {
      errors.push({ field: 'salaryStep', message: 'Vui lòng điền bậc lương' });
    } else {
      const salaryStep = parseNumber(payload.salaryStep);
      if (salaryStep === null || !Number.isInteger(salaryStep)) {
        errors.push({ field: 'salaryStep', message: 'Bậc lương phải là số nguyên' });
      }
    }

    if (isEmpty(payload.coefficient)) {
      errors.push({ field: 'coefficient', message: 'Hệ số lương không được để trống' });
    } else {
      const coefficient = parseNumber(payload.coefficient);
      if (coefficient === null || coefficient <= 0) {
        errors.push({ field: 'coefficient', message: 'Hệ số lương phải là số thực lớn hơn 0' });
      }
    }

    return errors;
  }

  function collectSalaryCoefficient() {
    return {
      coefficientCode: readValue('coefficient-code-input'),
      civilServantRank: readValue('civil-servant-rank-input'),
      salaryStep: readValue('salary-step-input'),
      coefficient: readValue('coefficient-input')
    };
  }

  function renderSalaryCoefficientForm() {
    const token = beginRender();
    pageShell('Thêm mới hệ số lương', 'salary-coefficient-form', `
      <fieldset>
        <legend>Thông tin hệ số lương</legend>
        <div class="grid">
          ${fieldHtml({
            field: 'coefficientCode', id: 'coefficient-code-input', label: 'Mã hệ số lương',
            control: '<input id="coefficient-code-input" data-testid="coefficient-code-input">'
          })}
          ${fieldHtml({
            field: 'civilServantRank', id: 'civil-servant-rank-input', label: 'Ngạch viên chức',
            control: '<input id="civil-servant-rank-input" data-testid="civil-servant-rank-input">'
          })}
          ${fieldHtml({
            field: 'salaryStep', id: 'salary-step-input', label: 'Bậc lương (số nguyên)',
            control: '<input id="salary-step-input" data-testid="salary-step-input" inputmode="numeric">'
          })}
          ${fieldHtml({
            field: 'coefficient', id: 'coefficient-input', label: 'Hệ số (số thực lớn hơn 0)',
            control: '<input id="coefficient-input" data-testid="coefficient-input" inputmode="decimal">'
          })}
        </div>
      </fieldset>
    `);

    appRoot.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (!isCurrent(token)) {
        return;
      }
      const payload = collectSalaryCoefficient();
      const errors = validateSalaryCoefficient(payload);
      if (errors.length > 0) {
        clearMessages();
        showErrors(errors);
        return;
      }
      const requestToken = renderVersion;
      submitCreate(SALARY_COEFFICIENT_API, payload, requestToken, (body) => {
        const created = body.salaryCoefficient || {};
        const success = appRoot.querySelector('[data-testid="success-message"]');
        success.innerHTML = `
          <strong>${escapeHtml(body.message || 'Hệ số lương đã được thêm thành công')}</strong>
          <div>Mã hệ số lương: <span data-testid="created-coefficient-code">${escapeHtml(created.coefficientCode)}</span></div>
          <div>Ngạch viên chức: <span data-testid="created-rank">${escapeHtml(created.civilServantRank)}</span></div>
          <div>Bậc lương: <span data-testid="created-salary-step">${escapeHtml(created.salaryStep)}</span></div>
          <div>Hệ số: <span data-testid="created-coefficient">${escapeHtml(created.coefficient)}</span></div>
        `;
        success.classList.remove('hidden');
      });
    });
  }

  const ROLE_SUGGESTIONS = ['Cán bộ', 'Quản trị viên', 'Nhân sự phòng TCCB'];

  function validateUserAccount(payload) {
    const errors = [];

    if (isEmpty(payload.email)) {
      errors.push({ field: 'email', message: 'Vui lòng nhập email' });
    } else if (/\s/.test(payload.email) ||
        !/^[^@]+@[^@.]+(?:\.[^@.]+)+$/.test(payload.email)) {
      errors.push({ field: 'email', message: 'Vui lòng nhập đúng định dạng email' });
    }
    if (isEmpty(payload.employeeCode)) {
      errors.push({ field: 'employeeCode', message: 'Vui lòng chọn hồ sơ nhân sự' });
    }
    if (isEmpty(payload.role)) {
      errors.push({ field: 'role', message: 'Vui lòng chọn phân quyền' });
    }

    return errors;
  }

  function collectUserAccount() {
    return {
      email: readValue('account-email-input'),
      employeeCode: readValue('employee-code-input'),
      role: readValue('role-input')
    };
  }

  async function loadEmployeeOptions() {
    const token = ++employeeOptionsVersion;
    const container = appRoot.querySelector('[data-testid="employee-options"]');
    if (!container) {
      return;
    }
    showLoading(container);

    const emptyDatalist = '<datalist id="employee-code-options" data-testid="employee-code-datalist"></datalist>';
    try {
      const response = await fetch(EMPLOYEE_API);
      if (!response.ok) {
        throw new Error(`API trả về HTTP ${response.status}`);
      }
      const data = await response.json();
      if (token !== employeeOptionsVersion || !container.isConnected) {
        return;
      }
      const employees = Array.isArray(data.employees) ? data.employees : [];
      if (employees.length === 0) {
        container.innerHTML = `
          <div class="state" data-testid="employee-options-empty">Chưa có hồ sơ nhân sự nào.</div>
          ${emptyDatalist}
        `;
        return;
      }
      container.innerHTML = `
        ${emptyDatalist.replace('></datalist>', `>${employees.map((employee) =>
          `<option value="${escapeHtml(employee.employeeCode)}"></option>`).join('')}</datalist>`)}
      `;
    } catch (error) {
      if (token === employeeOptionsVersion && container.isConnected) {
        container.innerHTML = `
          <div class="state" data-testid="employee-options-error">
            <p>Không thể tải danh sách nhân sự.</p>
            <button type="button" data-module-action="reload-employee-options"
              data-testid="reload-employee-options-button">Thử lại</button>
          </div>
          ${emptyDatalist}
        `;
      }
    }
  }

  function renderUserAccountForm() {
    const token = beginRender();
    pageShell('Thêm mới tài khoản người dùng', 'user-account-form', `
      <fieldset>
        <legend>Thông tin tài khoản</legend>
        <div class="grid">
          ${fieldHtml({
            field: 'email', id: 'account-email-input', label: 'Email',
            control: '<input id="account-email-input" data-testid="account-email-input">'
          })}
          ${fieldHtml({
            field: 'employeeCode', id: 'employee-code-input', label: 'Mã hồ sơ nhân sự',
            control: '<input id="employee-code-input" data-testid="employee-code-input" list="employee-code-options" autocomplete="off">'
          })}
          ${fieldHtml({
            field: 'role', id: 'role-input', label: 'Phân quyền',
            control: `<input id="role-input" data-testid="role-input" list="role-options" autocomplete="off">
              <datalist id="role-options">
                ${ROLE_SUGGESTIONS.map((role) => `<option value="${escapeHtml(role)}"></option>`).join('')}
              </datalist>`
          })}
        </div>
        <div data-testid="employee-options"></div>
        <p>Mật khẩu mặc định do hệ thống tạo sau khi lưu; không cần nhập ở đây.</p>
      </fieldset>
    `);

    loadEmployeeOptions();

    appRoot.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (!isCurrent(token)) {
        return;
      }
      const payload = collectUserAccount();
      const errors = validateUserAccount(payload);
      if (errors.length > 0) {
        clearMessages();
        showErrors(errors);
        return;
      }
      const requestToken = renderVersion;
      submitCreate(USER_ACCOUNT_API, payload, requestToken, (body) => {
        const account = body.account || {};
        const success = appRoot.querySelector('[data-testid="success-message"]');
        success.innerHTML = `
          <strong>${escapeHtml(body.message || 'Thêm tài khoản thành công')}</strong>
          <div>Tên đăng nhập: <span data-testid="created-username">${escapeHtml(account.username)}</span></div>
          <div>Phân quyền: <span data-testid="created-role">${escapeHtml(account.role)}</span></div>
        `;
        success.classList.remove('hidden');
      });
    });
  }

  appRoot.addEventListener('click', (event) => {
    const target = event.target.closest('[data-module-action]');
    if (!target || target.dataset.moduleAction !== 'reload-employee-options') {
      return;
    }
    loadEmployeeOptions();
  });

  window.QLNSModuleRoutes = {
    render(hash) {
      if (hash === '#/organization-units' || hash === '#/organization-units/new') {
        renderOrganizationUnitForm();
        return true;
      }
      if (hash === '#/salary-coefficients' || hash === '#/salary-coefficients/new') {
        renderSalaryCoefficientForm();
        return true;
      }
      if (hash === '#/user-accounts' || hash === '#/user-accounts/new') {
        renderUserAccountForm();
        return true;
      }
      return false;
    }
  };
})();
