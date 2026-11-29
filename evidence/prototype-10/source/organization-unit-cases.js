function generatedCode(testId) {
  const value = `${testId}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  return value.toUpperCase().slice(0, 20);
}

const DUPLICATE_CODE = 'DV_001';

const cases = {
  TC01: {
    id: 'TC01',
    title: 'Tên đơn vị để trống',
    method: 'UI',
    input: { unitName: '' },
    expected: { valid: false, field: 'unitName', message: 'Vui lòng nhập tên đơn vị' }
  },
  TC02: {
    id: 'TC02',
    title: 'Tên đơn vị 1 ký tự A',
    method: 'UI',
    input: { unitName: 'A' },
    expected: { valid: true }
  },
  TC04: {
    id: 'TC04',
    title: 'Tên đơn vị đúng 100 ký tự',
    method: 'UI',
    input: { unitName: 'A'.repeat(100) },
    expected: { valid: true }
  },
  TC06: {
    id: 'TC06',
    title: 'Tên đơn vị 101 ký tự',
    method: 'UI',
    input: { unitName: 'A'.repeat(101) },
    expected: { valid: false, field: 'unitName', message: 'Tên đơn vị không vượt quá 100 ký tự' }
  },
  TC13: {
    id: 'TC13',
    title: 'Mã đơn vị 1 ký tự, chưa tồn tại',
    method: 'UI',
    input: {},
    expected: { valid: true }
  },
  TC17: {
    id: 'TC17',
    title: 'Mã đơn vị DV_001 đã tồn tại',
    method: 'UI',
    input: { unitCode: DUPLICATE_CODE },
    expected: { valid: false, field: 'unitCode', message: 'Mã đơn vị đã tồn tại' }
  },
  TC22: {
    id: 'TC22',
    title: 'Loại đơn vị Trung tâm không hợp lệ',
    method: 'API',
    input: { unitType: 'Trung tâm' },
    expected: { valid: false, status: 400, field: 'unitType', message: 'Thông tin không đúng định dạng' }
  },
  TC25: {
    id: 'TC25',
    title: 'Email a@b.vn',
    method: 'UI',
    input: { email: 'a@b.vn' },
    expected: { valid: true }
  },
  TC37: {
    id: 'TC37',
    title: 'Số điện thoại 9 chữ số 091234567',
    method: 'UI',
    input: { phone: '091234567' },
    expected: { valid: false, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC45: {
    id: 'TC45',
    title: 'Website http://a.vn',
    method: 'UI',
    input: { website: 'http://a.vn' },
    expected: { valid: true }
  }
};

function caseUnit(testCase, unitCode = generatedCode(testCase.id)) {
  return {
    unitName: 'Phòng Tổ chức Cán bộ',
    unitCode,
    unitType: 'Phòng',
    email: `${unitCode.toLowerCase()}@example.com`,
    phone: '0912345678',
    website: 'https://example.com',
    address: 'Hà Nội',
    ...testCase.input
  };
}

module.exports = { cases, caseUnit, generatedCode, DUPLICATE_CODE };
