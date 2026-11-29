const MB = 1024 * 1024;

const SIGNATURES = {
  png: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  jpeg: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]),
  pdf: Buffer.from('%PDF-1.4\n'),
  mp4: Buffer.from('ftypisom'),
  docx: Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00])
};

const MIME_TYPES = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  pdf: 'application/pdf',
  mp4: 'video/mp4',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

const FILE_SPECS = {
  avatarMin: { name: 'avatar_min.png', type: 'png', size: 1024 },
  avatarJpg: { name: 'avatar.jpg', type: 'jpeg', size: 2 * MB },
  avatarMax: { name: 'avatar_max.jpeg', type: 'jpeg', size: 5 * MB - 1 },
  emptyPng: { name: 'empty.png', type: 'png', size: 0 },
  avatar5Mb: { name: 'avatar_5mb.jpg', type: 'jpeg', size: 5 * MB },
  documentPdf: { name: 'document.pdf', type: 'pdf', size: 1 * MB },
  video5Mb: { name: 'video.mp4', type: 'mp4', size: 5 * MB },
  degreeMin: { name: 'bang_cap_min.pdf', type: 'pdf', size: 1024 },
  degree3Mb: { name: 'bang_cap.pdf', type: 'pdf', size: 3 * MB },
  degreeMax: { name: 'bang_cap_max.pdf', type: 'pdf', size: 10 * MB - 1 },
  emptyPdf: { name: 'empty.pdf', type: 'pdf', size: 0 },
  degree10Mb: { name: 'bang_cap_10mb.pdf', type: 'pdf', size: 10 * MB },
  degreeDocx: { name: 'bang_cap.docx', type: 'docx', size: 2 * MB },
  degreeJpg: { name: 'bang_cap.jpg', type: 'jpeg', size: 10 * MB }
};

function bufferFor(type, size) {
  if (size === 0) {
    return Buffer.alloc(0);
  }
  const signature = SIGNATURES[type] || Buffer.alloc(0);
  if (size <= signature.length) {
    return Buffer.alloc(size);
  }
  return Buffer.concat([signature, Buffer.alloc(size - signature.length)]);
}

function materializeFile(spec) {
  if (!spec) {
    return null;
  }
  return {
    name: spec.name,
    mimeType: MIME_TYPES[spec.type] || 'application/octet-stream',
    buffer: bufferFor(spec.type, spec.size)
  };
}

module.exports = {
  MB,
  FILE_SPECS,
  materializeFile,
  bufferFor
};
