import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
import {deflateSync, inflateSync} from 'node:zlib';

const WIDTH = 1200;
const HEIGHT = 630;
const PNG_SIGNATURE = Buffer.from('89504e470d0a1a0a', 'hex');
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Resolve `candidate` and reject anything that leaves `root` after normalization. */
export function resolveInsideRoot(root, candidate) {
  if (typeof candidate !== 'string' || candidate.length === 0) throw new Error('path is required');
  const resolvedRoot = path.resolve(root);
  const resolved = path.resolve(resolvedRoot, candidate);
  const prefix = resolvedRoot.endsWith(path.sep) ? resolvedRoot : resolvedRoot + path.sep;
  if (resolved !== resolvedRoot && !resolved.startsWith(prefix)) {
    throw new Error(`path escapes ${resolvedRoot}`);
  }
  return resolved;
}

function decodePng(buffer) {
  if (!buffer.subarray(0, 8).equals(PNG_SIGNATURE)) throw new Error('Expected a PNG source asset.');
  let offset = 8;
  let width;
  let height;
  let bitDepth;
  let colorType;
  let palette;
  let transparency;
  const compressed = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    offset += length + 12;
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'PLTE') palette = data;
    else if (type === 'tRNS') transparency = data;
    else if (type === 'IDAT') compressed.push(data);
    else if (type === 'IEND') break;
  }
  if (bitDepth !== 8 || ![2, 3, 6].includes(colorType)) throw new Error(`Unsupported PNG format: depth ${bitDepth}, color type ${colorType}.`);
  const channels = colorType === 2 ? 3 : colorType === 6 ? 4 : 1;
  const rowLength = width * channels;
  const packed = inflateSync(Buffer.concat(compressed));
  const raw = Buffer.alloc(rowLength * height);
  let sourceOffset = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = packed[sourceOffset++];
    const rowOffset = y * rowLength;
    for (let x = 0; x < rowLength; x += 1) {
      const value = packed[sourceOffset++];
      const left = x >= channels ? raw[rowOffset + x - channels] : 0;
      const up = y > 0 ? raw[rowOffset - rowLength + x] : 0;
      const upLeft = y > 0 && x >= channels ? raw[rowOffset - rowLength + x - channels] : 0;
      let reconstructed = value;
      if (filter === 1) reconstructed += left;
      else if (filter === 2) reconstructed += up;
      else if (filter === 3) reconstructed += Math.floor((left + up) / 2);
      else if (filter === 4) {
        const estimate = left + up - upLeft;
        const leftDistance = Math.abs(estimate - left);
        const upDistance = Math.abs(estimate - up);
        const diagonalDistance = Math.abs(estimate - upLeft);
        reconstructed += leftDistance <= upDistance && leftDistance <= diagonalDistance ? left : upDistance <= diagonalDistance ? up : upLeft;
      } else if (filter !== 0) throw new Error(`Unsupported PNG filter ${filter}.`);
      raw[rowOffset + x] = reconstructed & 0xff;
    }
  }
  const pixels = Buffer.alloc(width * height * 4);
  for (let index = 0; index < width * height; index += 1) {
    const target = index * 4;
    if (colorType === 2) {
      const source = index * 3;
      pixels[target] = raw[source];
      pixels[target + 1] = raw[source + 1];
      pixels[target + 2] = raw[source + 2];
      pixels[target + 3] = 255;
    } else if (colorType === 6) {
      const source = index * 4;
      pixels[target] = raw[source];
      pixels[target + 1] = raw[source + 1];
      pixels[target + 2] = raw[source + 2];
      pixels[target + 3] = raw[source + 3];
    } else {
      const paletteIndex = raw[index] * 3;
      pixels[target] = palette[paletteIndex];
      pixels[target + 1] = palette[paletteIndex + 1];
      pixels[target + 2] = palette[paletteIndex + 2];
      pixels[target + 3] = transparency && raw[index] < transparency.length ? transparency[raw[index]] : 255;
    }
  }
  return {width, height, bitDepth, colorType, pixels};
}

const crcTable = new Uint32Array(256).map((_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBytes, data])), 0);
  return Buffer.concat([length, typeBytes, data, crc]);
}

function encodePng(width, height, pixels, level = 9) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const rowLength = width * 4;
  const raw = Buffer.alloc((rowLength + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const targetRow = y * (rowLength + 1);
    raw[targetRow] = 0;
    pixels.copy(raw, targetRow + 1, y * rowLength, (y + 1) * rowLength);
  }
  const idat = deflateSync(raw, {level});
  return Buffer.concat([PNG_SIGNATURE, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

const canvas = Buffer.alloc(WIDTH * HEIGHT * 4);

function setPixel(x, y, red, green, blue, alpha = 255) {
  if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT || alpha <= 0) return;
  const index = (y * WIDTH + x) * 4;
  if (alpha >= 255) {
    canvas[index] = red;
    canvas[index + 1] = green;
    canvas[index + 2] = blue;
    canvas[index + 3] = 255;
    return;
  }
  const srcA = alpha / 255;
  const invA = 1 - srcA;
  canvas[index] = Math.round(red * srcA + canvas[index] * invA);
  canvas[index + 1] = Math.round(green * srcA + canvas[index + 1] * invA);
  canvas[index + 2] = Math.round(blue * srcA + canvas[index + 2] * invA);
  canvas[index + 3] = 255;
}

function fillRect(x, y, width, height, color) {
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      setPixel(x + column, y + row, ...color);
    }
  }
}

function roundedRect(x, y, width, height, radius, color) {
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const dx = column < radius ? radius - column : column >= width - radius ? column - (width - radius - 1) : 0;
      const dy = row < radius ? radius - row : row >= height - radius ? row - (height - radius - 1) : 0;
      if (dx * dx + dy * dy <= radius * radius) setPixel(x + column, y + row, ...color);
    }
  }
}

// Area-average (box filter) resampling, so downscaled report text stays legible.
function drawResampled(image, x, y, width, height) {
  for (let row = 0; row < height; row += 1) {
    const y0 = row * image.height / height;
    const y1 = (row + 1) * image.height / height;
    for (let column = 0; column < width; column += 1) {
      const x0 = column * image.width / width;
      const x1 = (column + 1) * image.width / width;
      let red = 0; let green = 0; let blue = 0; let alpha = 0; let weight = 0;
      for (let sy = Math.floor(y0); sy < Math.min(image.height, Math.ceil(y1)); sy += 1) {
        const wy = Math.min(y1, sy + 1) - Math.max(y0, sy);
        for (let sx = Math.floor(x0); sx < Math.min(image.width, Math.ceil(x1)); sx += 1) {
          const w = wy * (Math.min(x1, sx + 1) - Math.max(x0, sx));
          const offset = (sy * image.width + sx) * 4;
          const a = image.pixels[offset + 3] * w;
          red += image.pixels[offset] * a; green += image.pixels[offset + 1] * a; blue += image.pixels[offset + 2] * a;
          alpha += a; weight += w;
        }
      }
      if (alpha > 0) setPixel(x + column, y + row, Math.round(red / alpha), Math.round(green / alpha), Math.round(blue / alpha), Math.round(alpha / weight));
    }
  }
}

function drawScaledContain(image, x, y, width, height, background) {
  fillRect(x, y, width, height, background);
  const scale = Math.min(width / image.width, height / image.height);
  const scaledWidth = Math.round(image.width * scale);
  const scaledHeight = Math.round(image.height * scale);
  drawResampled(
    image,
    x + Math.floor((width - scaledWidth) / 2),
    y + Math.floor((height - scaledHeight) / 2),
    scaledWidth,
    scaledHeight,
  );
}

// LP-09 layout: Dual-brand Automatest Open-Source Hub (ChaosEngine + SHAFT Engine)
// using pre-rendered bitmaps in design/social-card/ and official automatest-wordmark-clean.png
// on a #FFFFFF plate with >= 1h clear space so output bytes stay 100% OS-deterministic.
async function generateCard(output) {
  const resolvedRoot = path.resolve(repoRoot);
  const cardPath = path.resolve(resolvedRoot, output);
  if (!cardPath.startsWith(`${resolvedRoot}${path.sep}`)) {
    throw new Error(`path escapes ${resolvedRoot}`);
  }
  const sources = path.join(repoRoot, 'design', 'social-card');
  const wordmark = decodePng(await readFile(path.join(repoRoot, 'static', 'img', 'brand', 'automatest-wordmark-clean.png')));
  const headline = decodePng(await readFile(path.join(sources, 'headline.png')));
  const siteUrl = decodePng(await readFile(path.join(sources, 'url.png')));
  const chaosCard = decodePng(await readFile(path.join(sources, 'chaos-tui-card.png')));
  const reportDashboard = decodePng(await readFile(path.join(sources, 'allure-passed-card.png')));

  fillRect(0, 0, WIDTH, HEIGHT, [15, 23, 42, 255]);
  fillRect(0, 0, 14, 315, [196, 22, 42, 255]);
  fillRect(0, 315, 14, 315, [0, 85, 150, 255]);
  fillRect(14, 0, 4, 315, [82, 99, 120, 220]);
  fillRect(14, 315, 4, 315, [0, 51, 92, 220]);

  // Automatest Caliber v2.0 #FFFFFF Calm Canvas plate with #CBD5E1 keyline
  roundedRect(51, 41, 244, 80, 15, [203, 213, 225, 255]);
  roundedRect(52, 42, 242, 78, 14, [255, 255, 255, 255]);
  drawResampled(wordmark, 71, 59, 204, 44);

  drawResampled(headline, 314, 32, headline.width, headline.height);
  drawResampled(siteUrl, WIDTH - 52 - siteUrl.width, 52, siteUrl.width, siteUrl.height);

  // Left: ChaosEngine Live Plan TUI & 5-Stage Hook Gates
  roundedRect(58, 184, 534, 404, 14, [0, 51, 92, 180]);
  drawScaledContain(chaosCard, 52, 178, 534, 404, [15, 23, 42, 255]);

  // Right: SHAFT Allure 3 & ExecutionSummary v2 Evidence
  roundedRect(620, 184, 534, 404, 14, [0, 51, 92, 180]);
  drawScaledContain(reportDashboard, 614, 178, 534, 404, [0, 51, 92, 255]);

  await writeFile(cardPath, encodePng(WIDTH, HEIGHT, canvas));
}

const isDirectRun = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  const [mode, ...args] = process.argv.slice(2);
  if (mode === '--inspect') {
    const imagePath = path.resolve(repoRoot, args[0]);
    if (!imagePath.startsWith(`${path.resolve(repoRoot)}${path.sep}`)) throw new Error('path escapes repository');
    const image = decodePng(await readFile(imagePath));
    process.stdout.write(JSON.stringify({
      width: image.width,
      height: image.height,
      bitDepth: image.bitDepth,
      colorType: image.colorType,
      pixelHash: createHash('sha256').update(image.pixels).digest('hex'),
    }));
  } else if (mode === '--reencode') {
    const sourcePath = path.resolve(repoRoot, args[0]);
    const targetPath = path.resolve(repoRoot, args[1]);
    const rootPrefix = `${path.resolve(repoRoot)}${path.sep}`;
    if (!sourcePath.startsWith(rootPrefix) || !targetPath.startsWith(rootPrefix)) throw new Error('path escapes repository');
    const image = decodePng(await readFile(sourcePath));
    await writeFile(targetPath, encodePng(image.width, image.height, image.pixels, Number(args[2])));
  } else if (mode === '--mutate-first-pixel') {
    const sourcePath = path.resolve(repoRoot, args[0]);
    const targetPath = path.resolve(repoRoot, args[1]);
    const rootPrefix = `${path.resolve(repoRoot)}${path.sep}`;
    if (!sourcePath.startsWith(rootPrefix) || !targetPath.startsWith(rootPrefix)) throw new Error('path escapes repository');
    const image = decodePng(await readFile(sourcePath));
    image.pixels[0] ^= 1;
    await writeFile(targetPath, encodePng(image.width, image.height, image.pixels));
  } else {
    await generateCard(mode ? mode : path.join(repoRoot, 'static', 'img', 'shaft-social-card.png'));
  }
}
