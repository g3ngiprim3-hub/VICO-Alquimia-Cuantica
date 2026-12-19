import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeCoopSignal,
  encodeCoopSignal,
  isSameCoopPlayerFresh,
  isValidCoopMessage,
} from './coopEngine';
import { generateQrMatrix } from './qrSvg';

test('encodeCoopSignal and decodeCoopSignal roundtrip standalone and URL tokens', () => {
  const rawToken = encodeCoopSignal({
    v: 1,
    kind: 'offer',
    peerId: 'nc_host1',
    callsign: 'Kael-01',
    sdp: 'v=0\r\no=- 123 2 IN IP4 127.0.0.1\r\n',
  });
  assert.ok(rawToken.startsWith('NCO1:'));

  const decodedDirect = decodeCoopSignal(rawToken);
  assert.ok(decodedDirect);
  assert.equal(decodedDirect.kind, 'offer');
  assert.equal(decodedDirect.peerId, 'nc_host1');
  assert.equal(decodedDirect.callsign, 'Kael-01');

  const decodedFromUrl = decodeCoopSignal(`https://nucleocero.app/?coop=${rawToken}`);
  assert.ok(decodedFromUrl);
  assert.equal(decodedFromUrl.sdp, 'v=0\r\no=- 123 2 IN IP4 127.0.0.1\r\n');

  assert.equal(decodeCoopSignal('invalid-token'), null);
});

test('isValidCoopMessage and isSameCoopPlayerFresh validate frames cleanly', () => {
  assert.equal(
    isValidCoopMessage({
      type: 'hello',
      peerId: 'p2',
      callsign: 'Lyra',
      avatarId: 'lyra',
      levelId: 16,
    }),
    true,
  );
  assert.equal(isValidCoopMessage({ type: 'unknown' }), false);
  assert.equal(isValidCoopMessage(null), false);

  const now = 1_000_000;
  assert.equal(
    isSameCoopPlayerFresh(
      {
        peerId: 'p2',
        callsign: 'Lyra',
        avatarId: 'lyra',
        levelId: 16,
        x: 0.4,
        y: 0.6,
        facing: 1,
        walkPhase: 0,
        speed: 0,
        updatedAt: now - 2000,
      },
      now,
    ),
    true,
  );
  assert.equal(
    isSameCoopPlayerFresh(
      {
        peerId: 'p2',
        callsign: 'Lyra',
        avatarId: 'lyra',
        levelId: 16,
        x: 0.4,
        y: 0.6,
        facing: 1,
        walkPhase: 0,
        speed: 0,
        updatedAt: now - 15000,
      },
      now,
    ),
    false,
  );
});

test('generateQrMatrix produces valid square matrix with three 7x7 finder patterns', () => {
  const matrix = generateQrMatrix('NCO1:TEST_SIGNAL_PAYLOAD');
  assert.ok(matrix);
  const n = matrix.length;
  assert.ok(n >= 21);
  assert.ok(matrix.every((row) => row.length === n));

  // Top-left, top-right, bottom-left finder corners are dark
  assert.equal(matrix[0][0], true);
  assert.equal(matrix[3][3], true);
  assert.equal(matrix[0][n - 1], true);
  assert.equal(matrix[n - 1][0], true);

  // Large WebRTC SDP payload (>950 chars) should also encode cleanly
  const bigPayload = 'NCO1:' + 'A'.repeat(960);
  const bigMatrix = generateQrMatrix(bigPayload);
  assert.ok(bigMatrix);
  assert.ok(bigMatrix.length >= 97);
});
