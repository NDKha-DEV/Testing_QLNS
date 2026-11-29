const NAME_100 = 'A'.repeat(100);
const NAME_100_NL = NAME_100 + '\n';
const NAME_101 = 'A'.repeat(101);
const SPACES_5 = ' '.repeat(5);
const SPACES_100_TAB = ' '.repeat(100) + '\t';
const SPACES_101 = ' '.repeat(101);
const CODE_20 = 'A'.repeat(20);
const CODE_21 = 'A'.repeat(21);
const EMAIL_100 = 'a'.repeat(50) + '@' + 'b'.repeat(45) + '.com';
const EMAIL_101 = 'a'.repeat(51) + '@' + 'b'.repeat(45) + '.com';
const EMAIL_BAD_101 = 'a'.repeat(101);
const EMAIL_SPACE_101 = 'a'.repeat(50) + ' ' + '@' + 'b'.repeat(45) + '.com';
const WEBSITE_2048 = 'https://example.com/' + 'a'.repeat(2028);
const WEBSITE_2049 = 'https://example.com/' + 'a'.repeat(2029);
const WEBSITE_BAD_2049 = 'a'.repeat(2049);
const SPACES_201 = ' '.repeat(201);
const SPACES_2049 = ' '.repeat(2049);
const ADDRESS_200 = 'A'.repeat(200);
const ADDRESS_201 = 'A'.repeat(201);

const DUPLICATE_CODE = 'DV_001';

function generatedCode(testId) {
  const value = `${testId}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  return value.toUpperCase().slice(0, 20);
}

const cases = {
  TC01: {
    id: 'TC01', variable: 'Tên đơn vị', description: 'Tên đơn vị để trống',
    technique: 'EP', method: 'UI',
    input: { unitName: '' },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Vui lòng nhập tên đơn vị' }
  },
  TC02: {
    id: 'TC02', variable: 'Tên đơn vị', description: 'Tên đơn vị 1 ký tự',
    technique: 'BVA', method: 'UI',
    input: { unitName: 'A' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC03: {
    id: 'TC03', variable: 'Tên đơn vị', description: 'Tên đơn vị Phòng Kỹ thuật',
    technique: 'EP', method: 'UI',
    input: { unitName: 'Phòng Kỹ thuật' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC04: {
    id: 'TC04', variable: 'Tên đơn vị', description: 'Tên đơn vị đúng 100 ký tự',
    technique: 'BVA', method: 'UI',
    input: { unitName: NAME_100 },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC05: {
    id: 'TC05', variable: 'Tên đơn vị', description: 'Tên đơn vị chứa ký tự xuống dòng',
    technique: 'EP', method: 'API',
    input: { unitName: 'Phòng\nKỹ thuật' },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Thông tin không đúng định dạng' }
  },
  TC06: {
    id: 'TC06', variable: 'Tên đơn vị', description: 'Tên đơn vị 101 ký tự',
    technique: 'BVA', method: 'UI',
    input: { unitName: NAME_101 },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Tên đơn vị không vượt quá 100 ký tự' }
  },
  TC07: {
    id: 'TC07', variable: 'Tên đơn vị', description: '100 ký tự A kèm ký tự xuống dòng',
    technique: 'DT', method: 'API',
    input: { unitName: NAME_100_NL },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Thông tin không đúng định dạng' }
  },
  TC08: {
    id: 'TC08', variable: 'Tên đơn vị', description: 'Tên đơn vị chỉ 5 dấu cách',
    technique: 'EP', method: 'UI',
    input: { unitName: SPACES_5 },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Vui lòng nhập tên đơn vị' }
  },
  TC09: {
    id: 'TC09', variable: 'Tên đơn vị', description: 'Tên đơn vị chỉ gồm dấu cách, tab, xuống dòng',
    technique: 'DT', method: 'API',
    input: { unitName: ' \t\n ' },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Vui lòng nhập tên đơn vị' }
  },
  TC10: {
    id: 'TC10', variable: 'Tên đơn vị', description: 'Tên đơn vị 101 dấu cách',
    technique: 'DT', method: 'UI',
    input: { unitName: SPACES_101 },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Vui lòng nhập tên đơn vị' }
  },
  TC11: {
    id: 'TC11', variable: 'Tên đơn vị', description: '100 dấu cách kèm ký tự tab',
    technique: 'DT', method: 'API',
    input: { unitName: SPACES_100_TAB },
    expected: { valid: false, status: 400, field: 'unitName', message: 'Vui lòng nhập tên đơn vị' }
  },
  TC12: {
    id: 'TC12', variable: 'Mã đơn vị', description: 'Mã đơn vị để trống',
    technique: 'EP', method: 'UI',
    input: { unitCode: '' },
    expected: { valid: false, status: 400, field: 'unitCode', message: 'Vui lòng nhập mã đơn vị' }
  },
  TC13: {
    id: 'TC13', variable: 'Mã đơn vị', description: 'Mã đơn vị 1 ký tự chưa tồn tại',
    technique: 'BVA', method: 'UI',
    input: { unitCode: 'A' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC14: {
    id: 'TC14', variable: 'Mã đơn vị', description: 'Mã đơn vị Phong-KT_01 chưa tồn tại',
    technique: 'EP', method: 'UI',
    input: { unitCode: 'Phong-KT_01' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC15: {
    id: 'TC15', variable: 'Mã đơn vị', description: 'Mã đơn vị đúng 20 ký tự chưa tồn tại',
    technique: 'BVA', method: 'UI',
    input: { unitCode: CODE_20 },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC16: {
    id: 'TC16', variable: 'Mã đơn vị', description: 'Mã đơn vị DV@01 chứa ký tự @',
    technique: 'EP', method: 'UI',
    input: { unitCode: 'DV@01' },
    expected: { valid: false, status: 400, field: 'unitCode', message: 'Thông tin không đúng định dạng' }
  },
  TC17: {
    id: 'TC17', variable: 'Mã đơn vị', description: 'Mã đơn vị DV_001 đã tồn tại',
    technique: 'EP', method: 'UI', precondition: 'duplicate-code',
    input: { unitCode: DUPLICATE_CODE },
    expected: { valid: false, status: 409, field: 'unitCode', message: 'Mã đơn vị đã tồn tại' }
  },
  TC18: {
    id: 'TC18', variable: 'Mã đơn vị', description: 'Mã đơn vị 21 ký tự chưa tồn tại',
    technique: 'BVA', method: 'UI',
    input: { unitCode: CODE_21 },
    expected: { valid: false, status: 400, field: 'unitCode', message: 'Mã đơn vị không vượt quá 20 ký tự' }
  },
  TC19: {
    id: 'TC19', variable: 'Mã đơn vị', description: '20 ký tự A kèm ký tự @',
    technique: 'DT', method: 'UI',
    input: { unitCode: CODE_20 + '@' },
    expected: { valid: false, status: 400, field: 'unitCode', message: 'Mã đơn vị không vượt quá 20 ký tự' }
  },
  TC20: {
    id: 'TC20', variable: 'Loại đơn vị', description: 'Loại đơn vị Khoa',
    technique: 'EP', method: 'UI',
    input: { unitType: 'Khoa' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC21: {
    id: 'TC21', variable: 'Loại đơn vị', description: 'Loại đơn vị để trống',
    technique: 'EP', method: 'UI',
    input: { unitType: '' },
    expected: { valid: false, status: 400, field: 'unitType', message: 'Vui lòng chọn loại đơn vị' }
  },
  TC22: {
    id: 'TC22', variable: 'Loại đơn vị', description: 'Loại đơn vị Trung tâm gửi qua API',
    technique: 'EP', method: 'API',
    input: { unitType: 'Trung tâm' },
    expected: { valid: false, status: 400, field: 'unitType', message: 'Thông tin không đúng định dạng' }
  },
  TC23: {
    id: 'TC23', variable: 'Loại đơn vị', description: 'Loại đơn vị Khoa, Phòng gửi qua API',
    technique: 'EP', method: 'API',
    input: { unitType: 'Khoa, Phòng' },
    expected: { valid: false, status: 400, field: 'unitType', message: 'Thông tin không đúng định dạng' }
  },
  TC24: {
    id: 'TC24', variable: 'Email', description: 'Email để trống',
    technique: 'EP', method: 'UI',
    input: { email: '' },
    expected: { valid: false, status: 400, field: 'email', message: 'Vui lòng nhập email' }
  },
  TC25: {
    id: 'TC25', variable: 'Email', description: 'Email a@b.vn',
    technique: 'EP', method: 'UI',
    input: { email: 'a@b.vn' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC26: {
    id: 'TC26', variable: 'Email', description: 'Email user@gmail.com',
    technique: 'EP', method: 'UI',
    input: { email: 'user@gmail.com' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC27: {
    id: 'TC27', variable: 'Email', description: 'Email hợp lệ đúng 100 ký tự',
    technique: 'BVA', method: 'UI',
    input: { email: EMAIL_100 },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC28: {
    id: 'TC28', variable: 'Email', description: 'Email 101 ký tự',
    technique: 'BVA', method: 'UI',
    input: { email: EMAIL_101 },
    expected: { valid: false, status: 400, field: 'email', message: 'Email không vượt quá 100 ký tự' }
  },
  TC29: {
    id: 'TC29', variable: 'Email', description: 'Email a@b.v thiếu cấu trúc tên miền',
    technique: 'EP', method: 'UI',
    input: { email: 'a@b.v' },
    expected: { valid: false, status: 400, field: 'email', message: 'Thông tin không đúng định dạng' }
  },
  TC30: {
    id: 'TC30', variable: 'Email', description: 'Email usergmail.com thiếu ký tự @',
    technique: 'EP', method: 'UI',
    input: { email: 'usergmail.com' },
    expected: { valid: false, status: 400, field: 'email', message: 'Thông tin không đúng định dạng' }
  },
  TC31: {
    id: 'TC31', variable: 'Email', description: 'Chuỗi 101 ký tự a không có @',
    technique: 'DT', method: 'UI',
    input: { email: EMAIL_BAD_101 },
    expected: { valid: false, status: 400, field: 'email', message: 'Email không vượt quá 100 ký tự' }
  },
  TC32: {
    id: 'TC32', variable: 'Email', description: 'Email user name@gmail.com chứa khoảng trắng',
    technique: 'DT', method: 'UI',
    input: { email: 'user name@gmail.com' },
    expected: { valid: false, status: 400, field: 'email', message: 'Thông tin không đúng định dạng' }
  },
  TC33: {
    id: 'TC33', variable: 'Email', description: 'Email 101 ký tự có khoảng trắng',
    technique: 'DT', method: 'UI',
    input: { email: EMAIL_SPACE_101 },
    expected: { valid: false, status: 400, field: 'email', message: 'Email không vượt quá 100 ký tự' }
  },
  TC34: {
    id: 'TC34', variable: 'Số điện thoại', description: 'Số điện thoại để trống',
    technique: 'EP', method: 'UI',
    input: { phone: '' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Vui lòng nhập số điện thoại' }
  },
  TC35: {
    id: 'TC35', variable: 'Số điện thoại', description: 'Số điện thoại 0912345678',
    technique: 'BVA', method: 'UI',
    input: { phone: '0912345678' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC36: {
    id: 'TC36', variable: 'Số điện thoại', description: 'Số điện thoại chứa chữ cái a',
    technique: 'EP', method: 'UI',
    input: { phone: '091234567a' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC37: {
    id: 'TC37', variable: 'Số điện thoại', description: 'Số điện thoại 9 chữ số',
    technique: 'BVA', method: 'UI',
    input: { phone: '091234567' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC38: {
    id: 'TC38', variable: 'Số điện thoại', description: 'Số điện thoại 11 chữ số',
    technique: 'BVA', method: 'UI',
    input: { phone: '09123456789' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC39: {
    id: 'TC39', variable: 'Số điện thoại', description: '9 ký tự có chữ cái a',
    technique: 'DT', method: 'UI',
    input: { phone: '09123456a' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC40: {
    id: 'TC40', variable: 'Số điện thoại', description: 'Số điện thoại bắt đầu bằng 1',
    technique: 'EP', method: 'UI',
    input: { phone: '1912345678' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC41: {
    id: 'TC41', variable: 'Số điện thoại', description: '10 ký tự bắt đầu 1 và chứa a',
    technique: 'DT', method: 'UI',
    input: { phone: '191234567a' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC42: {
    id: 'TC42', variable: 'Số điện thoại', description: '9 chữ số bắt đầu bằng 1',
    technique: 'DT', method: 'UI',
    input: { phone: '191234567' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC43: {
    id: 'TC43', variable: 'Số điện thoại', description: '9 ký tự bắt đầu 1 và chứa a',
    technique: 'DT', method: 'UI',
    input: { phone: '19123456a' },
    expected: { valid: false, status: 400, field: 'phone', message: 'Thông tin không đúng định dạng' }
  },
  TC44: {
    id: 'TC44', variable: 'Link website', description: 'Website để trống',
    technique: 'EP', method: 'UI',
    input: { website: '' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC45: {
    id: 'TC45', variable: 'Link website', description: 'Website http://a.vn',
    technique: 'EP', method: 'UI',
    input: { website: 'http://a.vn' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC46: {
    id: 'TC46', variable: 'Link website', description: 'Website https://example.com',
    technique: 'EP', method: 'UI',
    input: { website: 'https://example.com' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC47: {
    id: 'TC47', variable: 'Link website', description: 'Website hợp lệ đúng 2048 ký tự',
    technique: 'BVA', method: 'UI',
    input: { website: WEBSITE_2048 },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC48: {
    id: 'TC48', variable: 'Link website', description: 'Website 2049 ký tự',
    technique: 'BVA', method: 'UI',
    input: { website: WEBSITE_2049 },
    expected: { valid: false, status: 400, field: 'website', message: 'Website không vượt quá 2048 ký tự' }
  },
  TC49: {
    id: 'TC49', variable: 'Link website', description: 'Website http://a.v thiếu cấu trúc tên miền',
    technique: 'EP', method: 'UI',
    input: { website: 'http://a.v' },
    expected: { valid: false, status: 400, field: 'website', message: 'Thông tin không đúng định dạng' }
  },
  TC50: {
    id: 'TC50', variable: 'Link website', description: 'Website example-website thiếu giao thức',
    technique: 'EP', method: 'UI',
    input: { website: 'example-website' },
    expected: { valid: false, status: 400, field: 'website', message: 'Thông tin không đúng định dạng' }
  },
  TC51: {
    id: 'TC51', variable: 'Link website', description: 'Chuỗi 2049 ký tự a sai định dạng URL',
    technique: 'DT', method: 'UI',
    input: { website: WEBSITE_BAD_2049 },
    expected: { valid: false, status: 400, field: 'website', message: 'Website không vượt quá 2048 ký tự' }
  },
  TC52: {
    id: 'TC52', variable: 'Link website', description: 'Website chỉ 5 dấu cách',
    technique: 'DT', method: 'UI',
    input: { website: SPACES_5 },
    expected: { valid: false, status: 400, field: 'website', message: 'Thông tin không đúng định dạng' }
  },
  TC53: {
    id: 'TC53', variable: 'Link website', description: 'Website 2049 dấu cách',
    technique: 'DT', method: 'UI',
    input: { website: SPACES_2049 },
    expected: { valid: false, status: 400, field: 'website', message: 'Thông tin không đúng định dạng' }
  },
  TC54: {
    id: 'TC54', variable: 'Địa chỉ', description: 'Địa chỉ để trống',
    technique: 'EP', method: 'UI',
    input: { address: '' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC55: {
    id: 'TC55', variable: 'Địa chỉ', description: 'Địa chỉ A',
    technique: 'BVA', method: 'UI',
    input: { address: 'A' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC56: {
    id: 'TC56', variable: 'Địa chỉ', description: 'Địa chỉ Số 12, Phố Huế, Hà Nội',
    technique: 'EP', method: 'UI',
    input: { address: 'Số 12, Phố Huế, Hà Nội' },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC57: {
    id: 'TC57', variable: 'Địa chỉ', description: 'Địa chỉ đúng 200 ký tự',
    technique: 'BVA', method: 'UI',
    input: { address: ADDRESS_200 },
    expected: { valid: true, status: 201, message: 'Tạo đơn vị thành công' }
  },
  TC58: {
    id: 'TC58', variable: 'Địa chỉ', description: 'Địa chỉ 201 ký tự',
    technique: 'BVA', method: 'UI',
    input: { address: ADDRESS_201 },
    expected: { valid: false, status: 400, field: 'address', message: 'Địa chỉ không vượt quá 200 ký tự' }
  },
  TC59: {
    id: 'TC59', variable: 'Địa chỉ', description: 'Địa chỉ chỉ 5 dấu cách',
    technique: 'EP', method: 'UI',
    input: { address: SPACES_5 },
    expected: { valid: false, status: 400, field: 'address', message: 'Thông tin không đúng định dạng' }
  },
  TC60: {
    id: 'TC60', variable: 'Địa chỉ', description: 'Địa chỉ 201 dấu cách',
    technique: 'DT', method: 'UI',
    input: { address: SPACES_201 },
    expected: { valid: false, status: 400, field: 'address', message: 'Thông tin không đúng định dạng' }
  }
};

function caseUnit(testCase, unitCode = generatedCode(testCase.id)) {
  const emailCode = generatedCode(`${testCase.id}E`).toLowerCase();
  return {
    unitName: 'Phòng Tổ chức Cán bộ',
    unitCode,
    unitType: 'Phòng',
    email: `${emailCode}@example.com`,
    phone: '0912345678',
    website: 'https://example.com',
    address: 'Hà Nội',
    ...testCase.input
  };
}

module.exports = { cases, caseUnit, generatedCode, DUPLICATE_CODE };
