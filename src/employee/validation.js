const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;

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

function fileFor(files, fieldName) {
  return files.find((file) => file.fieldname === fieldName);
}

function validateFile(file, fieldName, type, errors) {
  if (!file) {
    errors.push({ field: fieldName, message: 'Không được để trống' });
    return;
  }

  const extension = file.originalname.toLowerCase().split('.').pop();
  const isImage = type === 'image';
  const allowedExtension = isImage
    ? ['png', 'jpg', 'jpeg'].includes(extension)
    : extension === 'pdf';
  const isPng = file.buffer.subarray(0, 8).equals(
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  );
  const isJpeg = file.buffer[0] === 0xff && file.buffer[1] === 0xd8 &&
    file.buffer[2] === 0xff;
  const isPdf = file.buffer.subarray(0, 5).toString() === '%PDF-';
  const validContent = isImage
    ? (extension === 'png' ? isPng : isJpeg)
    : isPdf;

  if (!allowedExtension || !validContent) {
    errors.push({
      field: fieldName,
      message: isImage
        ? 'Định dạng ảnh không hợp lệ. Chỉ chấp nhận PNG, JPG hoặc JPEG.'
        : 'Định dạng file không hợp lệ. Chỉ chấp nhận PDF.'
    });
    return;
  }

  const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_DOCUMENT_SIZE;
  if (file.size >= maxSize) {
    errors.push({
      field: fieldName,
      message: isImage
        ? 'Dung lượng ảnh phải nhỏ hơn 5MB.'
        : 'Dung lượng file phải nhỏ hơn 10MB.'
    });
  }
}

function validateEmployee(employee, files) {
  const errors = [];
  const value = employee || {};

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
    if (typeof value[field] !== 'string' || isEmpty(value[field])) {
      errors.push({ field, message });
    }
  }

  if (!isEmpty(value.fullName) &&
      (typeof value.fullName !== 'string' ||
        !/^[\p{L}\p{M} ]+$/u.test(value.fullName))) {
    errors.push({
      field: 'fullName',
      message: 'Họ tên không hợp lệ, chỉ được chứa chữ cái và khoảng trắng.'
    });
  }

  if (!isEmpty(value.gender) && !['Nam', 'Nữ'].includes(value.gender)) {
    errors.push({ field: 'gender', message: 'Giá trị giới tính không hợp lệ.' });
  }

  const birthDate = parseDate(value.birthDate);
  if (!isEmpty(value.birthDate) && !birthDate) {
    errors.push({ field: 'birthDate', message: 'Ngày sinh không đúng định dạng DD/MM/YYYY.' });
  } else if (birthDate && !hasValidAge(birthDate)) {
    errors.push({ field: 'birthDate', message: 'Nhân sự phải đủ 18 tuổi.' });
  }

  if (!isEmpty(value.email) &&
      (typeof value.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email))) {
    errors.push({ field: 'email', message: 'Email không đúng định dạng.' });
  }

  if (!isEmpty(value.phone) &&
      (typeof value.phone !== 'string' || !/^\d{10}$/.test(value.phone))) {
    errors.push({ field: 'phone', message: 'Số điện thoại phải gồm 10 chữ số.' });
  }

  if (!isEmpty(value.nationalId) && typeof value.nationalId !== 'string') {
    errors.push({ field: 'nationalId', message: 'CCCD phải gồm 12 chữ số.' });
  } else if (!isEmpty(value.nationalId) && /\s/.test(value.nationalId)) {
    errors.push({ field: 'nationalId', message: 'CCCD không được chứa khoảng trắng.' });
  } else if (!isEmpty(value.nationalId) && !/^\d{12}$/.test(value.nationalId)) {
    errors.push({ field: 'nationalId', message: 'CCCD phải gồm 12 chữ số.' });
  }

  validateFile(fileFor(files, 'portrait'), 'portrait', 'image', errors);

  const workHistories = Array.isArray(value.workHistories) ? value.workHistories : [];
  if (value.workHistories !== undefined && !Array.isArray(value.workHistories)) {
    errors.push({ field: 'workHistories', message: 'Quá trình công tác không hợp lệ.' });
  }

  workHistories.forEach((history, index) => {
    const prefix = `workHistories[${index}]`;
    if (!history || typeof history !== 'object' || Array.isArray(history)) {
      errors.push({ field: prefix, message: 'Thông tin quá trình công tác không hợp lệ.' });
      return;
    }

    if (typeof history.workplace !== 'string' || isEmpty(history.workplace)) {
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

  const degrees = Array.isArray(value.degrees) ? value.degrees : [];
  if (value.degrees !== undefined && !Array.isArray(value.degrees)) {
    errors.push({ field: 'degrees', message: 'Danh sách bằng cấp không hợp lệ.' });
  }

  degrees.forEach((entry, index) => {
    const prefix = `degrees[${index}]`;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      errors.push({ field: prefix, message: 'Thông tin bằng cấp không hợp lệ.' });
      return;
    }

    if (typeof entry.name !== 'string' || isEmpty(entry.name)) {
      errors.push({ field: `${prefix}.name`, message: 'Không được để trống' });
    } else if (!hasNoSpecialCharacters(entry.name)) {
      errors.push({
        field: `${prefix}.name`,
        message: 'Tên bằng không được chứa ký tự đặc biệt.'
      });
    }

    if (typeof entry.issuer !== 'string' || isEmpty(entry.issuer)) {
      errors.push({ field: `${prefix}.issuer`, message: 'Nơi cấp không được để trống.' });
    } else if (!hasNoSpecialCharacters(entry.issuer)) {
      errors.push({
        field: `${prefix}.issuer`,
        message: 'Nơi cấp không được chứa ký tự đặc biệt.'
      });
    }

    validateFile(
      fileFor(files, `${prefix}.file`),
      `${prefix}.file`,
      'pdf',
      errors
    );
  });

  return errors;
}

module.exports = {
  MAX_DOCUMENT_SIZE,
  MAX_IMAGE_SIZE,
  parseDate,
  validateEmployee
};
