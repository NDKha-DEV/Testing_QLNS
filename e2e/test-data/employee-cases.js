const { FILE_SPECS } = require('../fixtures/employee-files');

const SPACES_5 = '     ';
const RUN_STAMP = Date.now() % 100000000;
const ACCEPTED = { valid: true, message: 'Hợp lệ — Chấp nhận' };

function caseNumber(id) {
  return Number(id.slice(2));
}

function emailFor(id) {
  return `${id.toLowerCase()}-${RUN_STAMP}@example.com`;
}

function phoneFor(id) {
  const suffix = (RUN_STAMP + caseNumber(id) * 7919) % 100000000;
  return `09${String(suffix).padStart(8, '0')}`;
}

function nationalIdFor(id) {
  return `0012${String(caseNumber(id)).padStart(4, '0')}${String(RUN_STAMP % 10000).padStart(4, '0')}`;
}

function baseInput(id, overrides = {}) {
  return {
    portrait: FILE_SPECS.avatarMin,
    fullName: 'Nguyễn Văn An',
    gender: 'Nam',
    birthDate: '08/10/1990',
    hometown: 'Hà Nội',
    email: emailFor(id),
    phone: phoneFor(id),
    address: 'Số 1 Hà Nội',
    nationalId: nationalIdFor(id),
    degree: {
      name: 'Cử nhân',
      issuer: 'Đại học Bách khoa',
      file: FILE_SPECS.degreeMin
    },
    ...overrides
  };
}

function rejected(message, field, aspects) {
  return { valid: false, message, field, aspects };
}

function makeCase(id, variable, rule, input, expected, extra = {}) {
  return {
    id,
    variable,
    rule,
    input,
    expected,
    method: 'UI',
    ...extra
  };
}

const cases = {
  TC01: makeCase(
    'TC01', 'Ảnh chân dung', 'R1',
    baseInput('TC01', { portrait: null }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'portrait', ['required'])
  ),
  TC02: makeCase(
    'TC02', 'Ảnh chân dung', 'R2',
    baseInput('TC02', { portrait: FILE_SPECS.avatarMin }),
    ACCEPTED
  ),
  TC03: makeCase(
    'TC03', 'Ảnh chân dung', 'R2',
    baseInput('TC03', { portrait: FILE_SPECS.avatarJpg }),
    ACCEPTED
  ),
  TC04: makeCase(
    'TC04', 'Ảnh chân dung', 'R2',
    baseInput('TC04', { portrait: FILE_SPECS.avatarMax }),
    ACCEPTED
  ),
  TC05: makeCase(
    'TC05', 'Ảnh chân dung', 'R3',
    baseInput('TC05', { portrait: FILE_SPECS.emptyPng }),
    rejected(
      'Không hợp lệ — Báo lỗi dung lượng file không hợp lệ / file rỗng',
      'portrait',
      ['emptyFile']
    )
  ),
  TC06: makeCase(
    'TC06', 'Ảnh chân dung', 'R3',
    baseInput('TC06', { portrait: FILE_SPECS.avatar5Mb }),
    rejected('Không hợp lệ — Báo lỗi dung lượng file phải nhỏ hơn 5MB', 'portrait', ['fileSizeImage'])
  ),
  TC07: makeCase(
    'TC07', 'Ảnh chân dung', 'R4',
    baseInput('TC07', { portrait: FILE_SPECS.documentPdf }),
    rejected('Không hợp lệ — Báo lỗi sai định dạng file', 'portrait', ['fileFormatImage'])
  ),
  TC08: makeCase(
    'TC08', 'Ảnh chân dung', 'R5',
    baseInput('TC08', { portrait: FILE_SPECS.video5Mb }),
    rejected(
      'Không hợp lệ — Báo lỗi sai định dạng file và dung lượng file không hợp lệ',
      'portrait',
      ['fileFormatImage', 'fileSizeImage']
    )
  ),
  TC09: makeCase(
    'TC09', 'Họ tên', 'Hợp lệ (RB 1, 2)',
    baseInput('TC09', { fullName: 'Nguyễn Văn An' }),
    ACCEPTED
  ),
  TC10: makeCase(
    'TC10', 'Họ tên', 'Không hợp lệ (RB 1)',
    baseInput('TC10', { fullName: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'fullName', ['required'])
  ),
  TC11: makeCase(
    'TC11', 'Họ tên', 'Không hợp lệ (RB 1, 2)',
    baseInput('TC11', { fullName: SPACES_5 }),
    rejected('Không hợp lệ — Báo lỗi không được để trống / chỉ chứa khoảng trắng', 'fullName', ['requiredOrWhitespace'])
  ),
  TC12: makeCase(
    'TC12', 'Họ tên', 'Không hợp lệ (RB 2)',
    baseInput('TC12', { fullName: 'Nguyễn Văn A1' }),
    rejected('Không hợp lệ — Báo lỗi chỉ được sử dụng ký tự chữ và khoảng trắng', 'fullName', ['lettersOnly'])
  ),
  TC13: makeCase(
    'TC13', 'Giới tính', 'Hợp lệ (RB 1, 2)',
    baseInput('TC13', { gender: 'Nam' }),
    ACCEPTED
  ),
  TC14: makeCase(
    'TC14', 'Giới tính', 'Không hợp lệ (RB 1)',
    baseInput('TC14', { gender: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'gender', ['required'])
  ),
  TC15: makeCase(
    'TC15', 'Giới tính', 'Không hợp lệ (RB 2)',
    baseInput('TC15', { gender: 'Khác' }),
    rejected('Không hợp lệ — Báo lỗi giá trị không thuộc danh sách cho phép (Nam, Nữ)', 'gender', ['genderAllowed']),
    {
      method: 'API',
      apiReason: 'Select UI chỉ có Nam/Nữ, không thể chọn giá trị "Khác" để kiểm tra server reject.',
      expectStatus: 400
    }
  ),
  TC16: makeCase(
    'TC16', 'Giới tính', 'Không hợp lệ (RB 2)',
    baseInput('TC16', { gender: 'Nam, Nữ' }),
    rejected('Không hợp lệ — Báo lỗi chỉ được chọn 1 giá trị', 'gender', ['genderSingle']),
    {
      method: 'API',
      apiReason: 'Select UI là single-value, không thể gửi đồng thời "Nam, Nữ" để kiểm tra server reject.',
      expectStatus: 400
    }
  ),
  TC17: makeCase(
    'TC17', 'Ngày sinh', 'R1',
    baseInput('TC17', { birthDate: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'birthDate', ['required'])
  ),
  TC18: makeCase(
    'TC18', 'Ngày sinh', 'R2',
    baseInput('TC18', { birthDate: '28/11/2008' }),
    ACCEPTED
  ),
  TC19: makeCase(
    'TC19', 'Ngày sinh', 'R2',
    baseInput('TC19', { birthDate: '15/05/2000' }),
    ACCEPTED
  ),
  TC20: makeCase(
    'TC20', 'Ngày sinh', 'R3',
    baseInput('TC20', { birthDate: '29/11/2008' }),
    rejected('Không hợp lệ — Báo lỗi nhân sự chưa đủ 18 tuổi', 'birthDate', ['age18']),
    { sourceConflict: 'Tại ngày 29/11/2026 nhân sự đã tròn 18 tuổi.' }
  ),
  TC21: makeCase(
    'TC21', 'Ngày sinh', 'R4',
    baseInput('TC21', { birthDate: '2000-05-15' }),
    rejected('Không hợp lệ — Báo lỗi sai định dạng DD/MM/YYYY', 'birthDate', ['dateFormat'])
  ),
  TC22: makeCase(
    'TC22', 'Ngày sinh', 'R4',
    baseInput('TC22', { birthDate: '30/02/2000' }),
    rejected('Không hợp lệ — Báo lỗi ngày không hợp lệ', 'birthDate', ['invalidCalendarDate'])
  ),
  TC23: makeCase(
    'TC23', 'Quê quán', 'Hợp lệ (RB 1, 2)',
    baseInput('TC23', { hometown: 'Thanh Xuân Hà Nội' }),
    ACCEPTED
  ),
  TC24: makeCase(
    'TC24', 'Quê quán', 'Không hợp lệ (RB 1)',
    baseInput('TC24', { hometown: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'hometown', ['required'])
  ),
  TC25: makeCase(
    'TC25', 'Quê quán', 'Không hợp lệ (RB 1)',
    baseInput('TC25', { hometown: SPACES_5 }),
    rejected('Không hợp lệ — Báo lỗi không được để trống / chỉ chứa khoảng trắng', 'hometown', ['requiredOrWhitespace'])
  ),
  TC26: makeCase(
    'TC26', 'Quê quán', 'Không hợp lệ (RB 2)',
    baseInput('TC26', { hometown: 'Hà Nội@#' }),
    rejected('Không hợp lệ — Báo lỗi không được chứa ký tự đặc biệt', 'hometown', ['specialChars']),
    { sourceConflict: 'Đặc tả mới chỉ yêu cầu Quê quán không được để trống.' }
  ),
  TC27: makeCase(
    'TC27', 'Email', 'R1',
    baseInput('TC27', { email: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'email', ['required'])
  ),
  TC28: makeCase(
    'TC28', 'Email', 'R2',
    baseInput('TC28', { email: 'nguyenvanan@gmail.com' }),
    ACCEPTED
  ),
  TC29: makeCase(
    'TC29', 'Email', 'R3',
    baseInput('TC29', { email: 'admin@gmail.com' }),
    rejected('Không hợp lệ — Báo lỗi email đã tồn tại trong hệ thống', 'email', ['duplicate']),
    { precondition: 'duplicate-email' }
  ),
  TC30: makeCase(
    'TC30', 'Email', 'R4',
    baseInput('TC30', { email: 'nguyenvanangmail.com' }),
    rejected('Không hợp lệ — Báo lỗi sai định dạng email', 'email', ['emailFormat'])
  ),
  TC31: makeCase(
    'TC31', 'Số điện thoại', 'R1',
    baseInput('TC31', { phone: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'phone', ['required'])
  ),
  TC32: makeCase(
    'TC32', 'Số điện thoại', 'R2',
    baseInput('TC32', { phone: '0912345678' }),
    ACCEPTED
  ),
  TC33: makeCase(
    'TC33', 'Số điện thoại', 'R3',
    baseInput('TC33', { phone: '0987654321' }),
    rejected('Không hợp lệ — Báo lỗi số điện thoại đã tồn tại', 'phone', ['duplicate']),
    { precondition: 'duplicate-phone' }
  ),
  TC34: makeCase(
    'TC34', 'Số điện thoại', 'R4',
    baseInput('TC34', { phone: '091234567' }),
    rejected('Không hợp lệ — Báo lỗi phải gồm đúng 10 chữ số', 'phone', ['phoneLength'])
  ),
  TC35: makeCase(
    'TC35', 'Số điện thoại', 'R4',
    baseInput('TC35', { phone: '09123456789' }),
    rejected('Không hợp lệ — Báo lỗi phải gồm đúng 10 chữ số', 'phone', ['phoneLength'])
  ),
  TC36: makeCase(
    'TC36', 'Số điện thoại', 'R4',
    baseInput('TC36', { phone: '091234567a' }),
    rejected('Không hợp lệ — Báo lỗi phải gồm đúng 10 chữ số', 'phone', ['phoneLength'])
  ),
  TC37: makeCase(
    'TC37', 'Địa chỉ', 'Hợp lệ (RB 1, 2)',
    baseInput('TC37', { address: '12 Phố Huế Hà Nội' }),
    ACCEPTED
  ),
  TC38: makeCase(
    'TC38', 'Địa chỉ', 'Không hợp lệ (RB 1)',
    baseInput('TC38', { address: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'address', ['required'])
  ),
  TC39: makeCase(
    'TC39', 'Địa chỉ', 'Không hợp lệ (RB 1)',
    baseInput('TC39', { address: SPACES_5 }),
    rejected('Không hợp lệ — Báo lỗi không được để trống / chỉ chứa khoảng trắng', 'address', ['requiredOrWhitespace'])
  ),
  TC40: makeCase(
    'TC40', 'Địa chỉ', 'Không hợp lệ (RB 2)',
    baseInput('TC40', { address: '12 Phố Huế @#!' }),
    rejected('Không hợp lệ — Báo lỗi không được chứa ký tự đặc biệt', 'address', ['specialChars']),
    { sourceConflict: 'Đặc tả mới chỉ yêu cầu Địa chỉ không được để trống.' }
  ),
  TC41: makeCase(
    'TC41', 'CCCD', 'R1',
    baseInput('TC41', { nationalId: '' }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'nationalId', ['required'])
  ),
  TC42: makeCase(
    'TC42', 'CCCD', 'R2',
    baseInput('TC42', { nationalId: '001200012345' }),
    ACCEPTED
  ),
  TC43: makeCase(
    'TC43', 'CCCD', 'R3',
    baseInput('TC43', { nationalId: '001099012345' }),
    rejected('Không hợp lệ — Báo lỗi số CCCD đã tồn tại', 'nationalId', ['duplicate']),
    { precondition: 'duplicate-nationalId' }
  ),
  TC44: makeCase(
    'TC44', 'CCCD', 'R6',
    baseInput('TC44', { nationalId: '00120001234' }),
    rejected('Không hợp lệ — Báo lỗi phải gồm đúng 12 chữ số', 'nationalId', ['nationalIdLength'])
  ),
  TC45: makeCase(
    'TC45', 'CCCD', 'R6',
    baseInput('TC45', { nationalId: '0012000123456' }),
    rejected('Không hợp lệ — Báo lỗi phải gồm đúng 12 chữ số', 'nationalId', ['nationalIdLength'])
  ),
  TC46: makeCase(
    'TC46', 'CCCD', 'R6',
    baseInput('TC46', { nationalId: '00120001234a' }),
    rejected('Không hợp lệ — Báo lỗi phải gồm đúng 12 chữ số', 'nationalId', ['nationalIdLength'])
  ),
  TC47: makeCase(
    'TC47', 'CCCD', 'R8',
    baseInput('TC47', { nationalId: '001200 01234' }),
    rejected('Không hợp lệ — Báo lỗi phải gồm đúng 12 chữ số và không được chứa khoảng trắng', 'nationalId', ['nationalIdLength', 'nationalIdSpace'])
  ),
  TC48: makeCase(
    'TC48', 'Tên nơi công tác', 'Hợp lệ (RB 1, 2)',
    baseInput('TC48', {
      work: {
        workplace: 'Công ty Cổ phần Công nghệ ABC',
        fromDate: '01/01/2025',
        toDate: '01/06/2025'
      }
    }),
    ACCEPTED
  ),
  TC49: makeCase(
    'TC49', 'Tên nơi công tác', 'Không hợp lệ (RB 1, 2)',
    baseInput('TC49', {
      work: { workplace: '', fromDate: '01/01/2025', toDate: '01/06/2025' }
    }),
    rejected('Không hợp lệ — Báo lỗi bắt buộc nhập, không được để trống', 'workHistories[0].workplace', ['required'])
  ),
  TC50: makeCase(
    'TC50', 'Tên nơi công tác', 'Không hợp lệ (RB 2)',
    baseInput('TC50', {
      work: { workplace: SPACES_5, fromDate: '01/01/2025', toDate: '01/06/2025' }
    }),
    rejected('Không hợp lệ — Báo lỗi không được để trống / chỉ chứa khoảng trắng', 'workHistories[0].workplace', ['requiredOrWhitespace'])
  ),
  TC51: makeCase(
    'TC51', 'Từ ngày – Đến ngày', 'R1',
    baseInput('TC51', {
      work: {
        workplace: 'Công ty Cổ phần Công nghệ ABC',
        fromDate: '01/01/2025',
        toDate: '01/06/2025'
      }
    }),
    ACCEPTED
  ),
  TC52: makeCase(
    'TC52', 'Từ ngày – Đến ngày', 'R1',
    baseInput('TC52', {
      work: {
        workplace: 'Công ty Cổ phần Công nghệ ABC',
        fromDate: '15/06/2025',
        toDate: '15/06/2025'
      }
    }),
    ACCEPTED
  ),
  TC53: makeCase(
    'TC53', 'Từ ngày – Đến ngày', 'R1',
    baseInput('TC53', {
      work: {
        workplace: 'Công ty Cổ phần Công nghệ ABC',
        fromDate: '27/11/2026',
        toDate: '30/11/2026'
      }
    }),
    ACCEPTED,
    { sourceConflict: 'Đến ngày 30/11/2026 không nhỏ hơn ngày thực thi 29/11/2026.' }
  ),
  TC54: makeCase(
    'TC54', 'Từ ngày – Đến ngày', 'R2',
    baseInput('TC54', {
      work: {
        workplace: 'Công ty Cổ phần Công nghệ ABC',
        fromDate: '28/11/2026',
        toDate: '30/11/2026'
      }
    }),
    rejected('Không hợp lệ — Báo lỗi Từ ngày phải nhỏ hơn ngày hiện tại', 'workHistories[0].fromDate', ['workFromToday']),
    { sourceConflict: 'Tại 29/11/2026, từ ngày 28/11/2026 đã nhỏ hơn hiện tại; lỗi thực tế có thể đến từ Đến ngày 30/11/2026.' }
  ),
  TC55: makeCase(
    'TC55', 'Từ ngày – Đến ngày', 'R3',
    baseInput('TC55', {
      work: {
        workplace: 'Công ty Cổ phần Công nghệ ABC',
        fromDate: '16/06/2025',
        toDate: '15/06/2025'
      }
    }),
    rejected('Không hợp lệ — Báo lỗi Từ ngày phải nhỏ hơn hoặc bằng Đến ngày', 'workHistories[0].fromDate', ['workFromBeforeTo'])
  ),
  TC56: makeCase(
    'TC56', 'Từ ngày – Đến ngày', 'R4',
    baseInput('TC56', {
      work: {
        workplace: 'Công ty Cổ phần Công nghệ ABC',
        fromDate: '28/11/2026',
        toDate: '27/11/2026'
      }
    }),
    rejected(
      'Không hợp lệ — Báo lỗi Từ ngày phải nhỏ hơn hoặc bằng Đến ngày và nhỏ hơn ngày hiện tại',
      'workHistories[0].fromDate',
      ['workFromBeforeTo', 'workFromToday']
    ),
    { sourceConflict: 'Tại 29/11/2026, từ ngày 28/11/2026 không bằng ngày hiện tại.' }
  ),
  TC57: makeCase(
    'TC57', 'Tên bằng cấp', 'Hợp lệ (RB 1, 2)',
    baseInput('TC57', {
      degree: { name: 'Cử nhân Công nghệ thông tin', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeMin }
    }),
    ACCEPTED
  ),
  TC58: makeCase(
    'TC58', 'Tên bằng cấp', 'Không hợp lệ (RB 1)',
    baseInput('TC58', {
      degree: { name: '', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeMin }
    }),
    rejected('Không hợp lệ — Báo lỗi không được để trống', 'degrees[0].name', ['required'])
  ),
  TC59: makeCase(
    'TC59', 'Tên bằng cấp', 'Không hợp lệ (RB 1)',
    baseInput('TC59', {
      degree: { name: SPACES_5, issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeMin }
    }),
    rejected('Không hợp lệ — Báo lỗi không được để trống / chỉ chứa khoảng trắng', 'degrees[0].name', ['requiredOrWhitespace'])
  ),
  TC60: makeCase(
    'TC60', 'Tên bằng cấp', 'Không hợp lệ (RB 2)',
    baseInput('TC60', {
      degree: { name: 'Cử nhân CNTT@#!', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeMin }
    }),
    rejected('Không hợp lệ — Báo lỗi nội dung không hợp lệ theo yêu cầu của trường', 'degrees[0].name', ['specialChars'])
  ),
  TC61: makeCase(
    'TC61', 'Nơi cấp', 'Hợp lệ (RB 1, 2, 3)',
    baseInput('TC61', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa Hà Nội', file: FILE_SPECS.degreeMin }
    }),
    ACCEPTED
  ),
  TC62: makeCase(
    'TC62', 'Nơi cấp', 'Không hợp lệ (RB 1, 2)',
    baseInput('TC62', {
      degree: { name: 'Cử nhân', issuer: '', file: FILE_SPECS.degreeMin }
    }),
    rejected('Không hợp lệ — Báo lỗi bắt buộc nhập, không được để trống', 'degrees[0].issuer', ['required'])
  ),
  TC63: makeCase(
    'TC63', 'Nơi cấp', 'Không hợp lệ (RB 2)',
    baseInput('TC63', {
      degree: { name: 'Cử nhân', issuer: SPACES_5, file: FILE_SPECS.degreeMin }
    }),
    rejected('Không hợp lệ — Báo lỗi không được để trống / chỉ chứa khoảng trắng', 'degrees[0].issuer', ['requiredOrWhitespace'])
  ),
  TC64: makeCase(
    'TC64', 'Nơi cấp', 'Không hợp lệ (RB 3)',
    baseInput('TC64', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa@#!', file: FILE_SPECS.degreeMin }
    }),
    rejected('Không hợp lệ — Báo lỗi không được chứa ký tự đặc biệt', 'degrees[0].issuer', ['specialChars'])
  ),
  TC65: makeCase(
    'TC65', 'File bằng cấp', 'R1',
    baseInput('TC65', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: null }
    }),
    ACCEPTED,
    { sourceConflict: 'Đặc tả mới yêu cầu file PDF bằng cấp bắt buộc.' }
  ),
  TC66: makeCase(
    'TC66', 'File bằng cấp', 'R2',
    baseInput('TC66', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeMin }
    }),
    ACCEPTED
  ),
  TC67: makeCase(
    'TC67', 'File bằng cấp', 'R2',
    baseInput('TC67', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degree3Mb }
    }),
    ACCEPTED
  ),
  TC68: makeCase(
    'TC68', 'File bằng cấp', 'R2',
    baseInput('TC68', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeMax }
    }),
    ACCEPTED
  ),
  TC69: makeCase(
    'TC69', 'File bằng cấp', 'R3',
    baseInput('TC69', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: FILE_SPECS.emptyPdf }
    }),
    rejected(
      'Không hợp lệ — Báo lỗi dung lượng file không hợp lệ / file rỗng',
      'degrees[0].file',
      ['emptyFile']
    )
  ),
  TC70: makeCase(
    'TC70', 'File bằng cấp', 'R3',
    baseInput('TC70', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degree10Mb }
    }),
    rejected('Không hợp lệ — Báo lỗi dung lượng file phải nhỏ hơn 10MB', 'degrees[0].file', ['fileSizeDoc'])
  ),
  TC71: makeCase(
    'TC71', 'File bằng cấp', 'R4',
    baseInput('TC71', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeDocx }
    }),
    rejected('Không hợp lệ — Báo lỗi sai định dạng file, chỉ chấp nhận PDF', 'degrees[0].file', ['fileFormatDoc'])
  ),
  TC72: makeCase(
    'TC72', 'File bằng cấp', 'R5',
    baseInput('TC72', {
      degree: { name: 'Cử nhân', issuer: 'Đại học Bách khoa', file: FILE_SPECS.degreeJpg }
    }),
    rejected(
      'Không hợp lệ — Báo lỗi sai định dạng file và dung lượng file không hợp lệ',
      'degrees[0].file',
      ['fileFormatDoc', 'fileSizeDoc']
    )
  )
};

function buildEmployeeCase(testCase) {
  const input = testCase.input;
  const employee = {
    fullName: input.fullName,
    gender: input.gender,
    birthDate: input.birthDate,
    hometown: input.hometown,
    email: input.email,
    phone: input.phone,
    address: input.address,
    nationalId: input.nationalId,
    workHistories: input.work ? [{ ...input.work }] : [],
    degrees: [{
      name: input.degree.name,
      issuer: input.degree.issuer
    }]
  };
  return {
    employee,
    portrait: materializeInputFile(input.portrait),
    degreeFile: materializeInputFile(input.degree.file)
  };
}

function materializeInputFile(spec) {
  if (!spec) {
    return null;
  }
  const { materializeFile } = require('../fixtures/employee-files');
  return materializeFile(spec);
}

module.exports = {
  cases,
  buildEmployeeCase,
  emailFor,
  phoneFor,
  nationalIdFor,
  RUN_STAMP
};
