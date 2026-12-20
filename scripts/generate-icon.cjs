const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function renderIconPng(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const s = (n) => Math.round((n / 256) * size);

  function setPixel(x, y, r, g, b, a = 255) {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const idx = (y * size + x) * 4;
    pixels[idx] = r;
    pixels[idx + 1] = g;
    pixels[idx + 2] = b;
    pixels[idx + 3] = a;
  }

  function fillRect(x0, y0, w, h, r, g, b, a = 255) {
    const sx0 = s(x0);
    const sy0 = s(y0);
    const sw = Math.max(1, s(w));
    const sh = Math.max(1, s(h));
    for (let y = sy0; y < sy0 + sh; y++) {
      for (let x = sx0; x < sx0 + sw; x++) {
        setPixel(x, y, r, g, b, a);
      }
    }
  }

  const radius = s(36);
  const edge = Math.max(2, s(8));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let inside = true;
      const dx = x < radius ? radius - x : x >= size - radius ? x - (size - radius - 1) : 0;
      const dy = y < radius ? radius - y : y >= size - radius ? y - (size - radius - 1) : 0;
      if (dx > 0 && dy > 0 && dx * dx + dy * dy > radius * radius) {
        inside = false;
      }
      if (!inside) {
        setPixel(x, y, 0, 0, 0, 0);
        continue;
      }
      const nearEdge =
        x < edge || y < edge || x >= size - edge || y >= size - edge ||
        (dx > 0 && dy > 0 && dx * dx + dy * dy > (radius - edge + 1) * (radius - edge + 1));
      if (nearEdge) {
        setPixel(x, y, 39, 43, 54, 255);
      } else {
        setPixel(x, y, 14, 16, 21, 255);
      }
    }
  }

  // Top emerald accent bar
  fillRect(42, 40, 172, 8, 16, 185, 129, 255);

  // Monogram K
  const fg = [244, 244, 245];
  fillRect(46, 74, 20, 114, ...fg);
  for (let i = 0; i < 56; i++) {
    fillRect(66 + i, 124 - i, 18, 16, ...fg);
    fillRect(66 + i, 124 + i, 18, 16, ...fg);
  }

  // Monogram R
  fillRect(142, 74, 20, 114, ...fg);
  fillRect(162, 74, 38, 18, ...fg);
  fillRect(162, 122, 36, 18, ...fg);
  fillRect(190, 84, 18, 46, ...fg);
  for (let i = 0; i < 48; i++) {
    fillRect(162 + Math.floor(i * 0.85), 140 + i, 19, 12, ...fg);
  }

  // Bottom steel bar
  fillRect(42, 208, 172, 6, 63, 63, 70, 255);

  const rawRows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    rawRows[y * (size * 4 + 1)] = 0;
    pixels.copy(rawRows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(rawRows)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const png256 = renderIconPng(256);
const png192 = renderIconPng(192);
const png512 = renderIconPng(512);

// Windows ICO wrapper using 256x256 PNG
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
icoHeader[6] = 0;
icoHeader[7] = 0;
icoHeader[8] = 0;
icoHeader[9] = 0;
icoHeader.writeUInt16LE(1, 10);
icoHeader.writeUInt16LE(32, 12);
icoHeader.writeUInt32LE(png256.length, 14);
icoHeader.writeUInt32LE(22, 18);
const ico = Buffer.concat([icoHeader, png256]);

const buildDir = path.join(__dirname, '..', 'build');
const publicIconsDir = path.join(__dirname, '..', 'public', 'icons');
fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(publicIconsDir, { recursive: true });

fs.writeFileSync(path.join(buildDir, 'icon.png'), png256);
fs.writeFileSync(path.join(buildDir, 'icon.ico'), ico);
fs.writeFileSync(path.join(publicIconsDir, 'icon-192.png'), png192);
fs.writeFileSync(path.join(publicIconsDir, 'icon-512.png'), png512);
console.log('Generated Electron (build/) and PWA (public/icons/) icons.');
