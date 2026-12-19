/**
 * Compact zero-dependency QR Code Matrix generator (ISO/IEC 18004 Byte Mode, Level L)
 * producing scannable SVG QR matrices offline for WiFi / Bluetooth Co-Op invite codes.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(ecCount: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount);
  const res = [...data, ...new Array<number>(ecCount).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

interface QrVersionSpec {
  version: number;
  size: number;
  dataBytes: number;
  ecBytesPerBlock: number;
  blocks: number;
  alignPos: number[];
}

// ISO/IEC 18004 Level L specs supporting up to 1,732 bytes for WebRTC SDP / WiFi / BT invites
const VERSION_SPECS: QrVersionSpec[] = [
  { version: 2, size: 25, dataBytes: 34, ecBytesPerBlock: 10, blocks: 1, alignPos: [6, 18] },
  { version: 4, size: 33, dataBytes: 80, ecBytesPerBlock: 20, blocks: 1, alignPos: [6, 26] },
  { version: 6, size: 41, dataBytes: 136, ecBytesPerBlock: 18, blocks: 2, alignPos: [6, 34] },
  { version: 9, size: 53, dataBytes: 232, ecBytesPerBlock: 30, blocks: 2, alignPos: [6, 26, 46] },
  { version: 12, size: 65, dataBytes: 370, ecBytesPerBlock: 24, blocks: 4, alignPos: [6, 32, 58] },
  { version: 16, size: 81, dataBytes: 589, ecBytesPerBlock: 24, blocks: 6, alignPos: [6, 26, 50, 74] },
  { version: 20, size: 97, dataBytes: 861, ecBytesPerBlock: 28, blocks: 8, alignPos: [6, 34, 62, 90] },
  { version: 25, size: 117, dataBytes: 1276, ecBytesPerBlock: 26, blocks: 12, alignPos: [6, 32, 58, 84, 110] },
  { version: 30, size: 137, dataBytes: 1735, ecBytesPerBlock: 30, blocks: 15, alignPos: [6, 26, 52, 78, 104, 130] },
];

function computeBchVersionInfo(version: number): number {
  let rem = version << 12;
  const poly = 0x1f25;
  for (let bit = 17; bit >= 12; bit--) {
    if ((rem >> bit) & 1) {
      rem ^= poly << (bit - 12);
    }
  }
  return (version << 12) | rem;
}

export function generateQrMatrix(text: string): boolean[][] | null {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec = VERSION_SPECS.find((s) => bytes.length + 3 <= s.dataBytes);
  if (!spec) return null;

  // Build bit stream: Mode 0100 (Byte) + Count (8 bits v2-v9, 16 bits v10+) + Bytes + Terminator
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4);
  pushBits(bytes.length, spec.version >= 10 ? 16 : 8);
  for (const b of bytes) pushBits(b, 8);

  const totalDataBits = spec.dataBytes * 8;
  const termLen = Math.min(4, totalDataBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  let padToggle = true;
  while (bits.length < totalDataBits) {
    pushBits(padToggle ? 0xec : 0x11, 8);
    padToggle = !padToggle;
  }

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }

  // Split into blocks & compute Reed-Solomon ECC
  const baseBlockLen = Math.floor(spec.dataBytes / spec.blocks);
  const extraBlocks = spec.dataBytes % spec.blocks;
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (let b = 0; b < spec.blocks; b++) {
    const len = baseBlockLen + (b >= spec.blocks - extraBlocks ? 1 : 0);
    const slice = codewords.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEc(slice, spec.ecBytesPerBlock));
  }

  const interleaved: number[] = [];
  const maxDataLen = baseBlockLen + (extraBlocks > 0 ? 1 : 0);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecBytesPerBlock; i++) {
    for (const ec of ecBlocks) {
      interleaved.push(ec[i]);
    }
  }

  const streamBits: number[] = [];
  for (const byte of interleaved) {
    for (let i = 7; i >= 0; i--) streamBits.push((byte >> i) & 1);
  }

  const N = spec.size;
  const modules: number[][] = Array.from({ length: N }, () => new Array<number>(N).fill(-1));
  const reserved: boolean[][] = Array.from({ length: N }, () => new Array<boolean>(N).fill(false));

  const setModule = (r: number, c: number, dark: boolean, isReserved = true) => {
    if (r < 0 || r >= N || c < 0 || c >= N) return;
    modules[r][c] = dark ? 1 : 0;
    if (isReserved) reserved[r][c] = true;
  };

  const drawFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
        const isBorder = r === -1 || r === 7 || c === -1 || c === 7;
        const isRing = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setModule(rr, cc, !isBorder && (isRing || isCenter), true);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, N - 7);
  drawFinder(N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    setModule(6, i, i % 2 === 0, true);
    setModule(i, 6, i % 2 === 0, true);
  }

  // Alignment patterns (skip only the 3 corner finder zones)
  for (const r of spec.alignPos) {
    for (const c of spec.alignPos) {
      if ((r <= 8 && c <= 8) || (r <= 8 && c >= N - 9) || (r >= N - 9 && c <= 8)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(r + dr, c + dc, dark, true);
        }
      }
    }
  }

  // Reserve format info + dark module
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][N - 1 - i] = true;
    reserved[N - 1 - i][8] = true;
  }
  setModule(N - 8, 8, true, true);

  // Version info for >= 7
  if (spec.version >= 7) {
    const vBits = computeBchVersionInfo(spec.version);
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = N - 11 + (i % 3);
      setModule(r, c, bit, true);
      setModule(c, r, bit, true);
    }
  }

  // Place data bits with mask pattern 0: (r + c) % 2 === 0
  let bitIdx = 0;
  let dirUp = true;
  for (let col = N - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < N; step++) {
      const r = dirUp ? N - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (!reserved[r][c]) {
          const bit = bitIdx < streamBits.length ? streamBits[bitIdx++] === 1 : false;
          const masked = (r + c) % 2 === 0 ? !bit : bit;
          modules[r][c] = masked ? 1 : 0;
        }
      }
    }
    dirUp = !dirUp;
  }

  // Write format string for Level L (01) + Mask 0 (000) -> 01000 masked with 101010000010010 -> 111011111000100
  const fmt = 0b111011111000100;
  for (let i = 0; i < 15; i++) {
    const dark = ((fmt >> i) & 1) === 1;
    if (i < 6) modules[i][8] = dark ? 1 : 0;
    else if (i < 8) modules[i + 1][8] = dark ? 1 : 0;
    else modules[N - 15 + i][8] = dark ? 1 : 0;

    if (i < 8) modules[8][N - 1 - i] = dark ? 1 : 0;
    else if (i < 9) modules[8][15 - i] = dark ? 1 : 0;
    else modules[8][14 - i] = dark ? 1 : 0;
  }

  return modules.map((row) => row.map((v) => v === 1));
}
