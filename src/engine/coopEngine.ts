import type { CoopMessage, CoopPlayerState, CoopTransportMode } from '../types/game';

export interface CoopSignalPacket {
  v: 1;
  kind: 'offer' | 'answer';
  peerId: string;
  callsign: string;
  sdp: string;
}

const SIGNAL_PREFIX = 'NCO1:';
const BROADCAST_CHANNEL_NAME = 'nucleo_cero_coop_v1';
const BLE_SERVICE_UUID = '9c4e0001-7b4b-4c28-9f1a-4c32e0a5c001';
const BLE_CHAR_UUID = '9c4e0002-7b4b-4c28-9f1a-4c32e0a5c001';

interface BleCharacteristicLike {
  writeValueWithoutResponse?: (data: BufferSource) => Promise<void>;
  writeValue: (data: BufferSource) => Promise<void>;
  startNotifications: () => Promise<BleCharacteristicLike>;
  addEventListener: (type: string, listener: (evt: Event) => void) => void;
  value?: DataView;
}

interface BleServiceLike {
  getCharacteristic: (uuid: string) => Promise<BleCharacteristicLike>;
}

interface BleGattServerLike {
  connected: boolean;
  connect: () => Promise<BleGattServerLike>;
  disconnect: () => void;
  getPrimaryService: (uuid: string) => Promise<BleServiceLike>;
}

interface BleDeviceLike {
  name?: string;
  gatt?: BleGattServerLike;
  addEventListener: (type: string, listener: () => void) => void;
}

interface NavigatorBluetoothLike {
  requestDevice: (opts: {
    acceptAllDevices?: boolean;
    optionalServices?: string[];
  }) => Promise<BleDeviceLike>;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeCoopSignal(packet: CoopSignalPacket): string {
  return SIGNAL_PREFIX + toBase64Url(JSON.stringify(packet));
}

export function decodeCoopSignal(raw: string): CoopSignalPacket | null {
  const trimmed = raw.trim();
  // Also allow full URL containing ?coop=NCO1:...
  const match = trimmed.match(/NCO1:[A-Za-z0-9\-_]+/);
  const token = match ? match[0] : trimmed;
  if (!token.startsWith(SIGNAL_PREFIX)) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(token.slice(SIGNAL_PREFIX.length))) as Partial<CoopSignalPacket>;
    if (
      parsed.v !== 1 ||
      (parsed.kind !== 'offer' && parsed.kind !== 'answer') ||
      typeof parsed.peerId !== 'string' ||
      typeof parsed.callsign !== 'string' ||
      typeof parsed.sdp !== 'string'
    ) {
      return null;
    }
    return {
      v: 1,
      kind: parsed.kind,
      peerId: parsed.peerId,
      callsign: parsed.callsign,
      sdp: parsed.sdp,
    };
  } catch {
    return null;
  }
}

export function isValidCoopMessage(raw: unknown): raw is CoopMessage {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as { type?: unknown };
  return (
    obj.type === 'hello' ||
    obj.type === 'state' ||
    obj.type === 'ping' ||
    obj.type === 'reaction'
  );
}

async function waitForIceGathering(pc: RTCPeerConnection, timeoutMs = 800): Promise<void> {
  if (pc.iceGatheringState === 'complete') return;
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', onChange);
      resolve();
    }, timeoutMs);
    const onChange = () => {
      if (pc.iceGatheringState === 'complete') {
        window.clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', onChange);
        resolve();
      }
    };
    pc.addEventListener('icegatheringstatechange', onChange);
  });
}

export class CoopSessionController {
  readonly localPeerId: string;
  private pc: RTCPeerConnection | null = null;
  private dc: RTCDataChannel | null = null;
  private bc: BroadcastChannel | null = null;
  private bleChar: BleCharacteristicLike | null = null;
  private bleDevice: BleDeviceLike | null = null;
  private mode: CoopTransportMode = 'broadcast';
  private onMessageCb: ((msg: CoopMessage, via: CoopTransportMode) => void) | null = null;
  private onStatusCb: ((connected: boolean, label: string, mode: CoopTransportMode) => void) | null = null;

  constructor(peerId?: string) {
    this.localPeerId =
      peerId ?? `nc_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36).slice(-4)}`;
  }

  setListeners(
    onMessage: (msg: CoopMessage, via: CoopTransportMode) => void,
    onStatus: (connected: boolean, label: string, mode: CoopTransportMode) => void,
  ): void {
    this.onMessageCb = onMessage;
    this.onStatusCb = onStatus;
  }

  connectBroadcast(hello: Extract<CoopMessage, { type: 'hello' }>): boolean {
    if (typeof BroadcastChannel === 'undefined') return false;
    if (this.bc) {
      this.bc.close();
    }
    this.mode = 'broadcast';
    this.bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    this.bc.onmessage = (ev: MessageEvent) => {
      if (!isValidCoopMessage(ev.data)) return;
      if ('peerId' in ev.data && ev.data.peerId === this.localPeerId) return;
      if (ev.data.type === 'state' && ev.data.player.peerId === this.localPeerId) return;
      this.onMessageCb?.(ev.data, 'broadcast');
    };
    this.bc.postMessage(hello);
    this.onStatusCb?.(true, 'Broadcast LAN / PWA', 'broadcast');
    return true;
  }

  async createWifiHostOffer(callsign: string): Promise<string> {
    if (typeof RTCPeerConnection === 'undefined') {
      throw new Error('WebRTC not supported in this runtime');
    }
    this.closePeer();
    this.mode = 'wifi_webrtc';
    const pc = new RTCPeerConnection({ iceServers: [] });
    this.pc = pc;
    const dc = pc.createDataChannel('nucleo-coop', { ordered: false, maxRetransmits: 2 });
    this.attachDataChannel(dc);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await waitForIceGathering(pc, 750);

    const finalDesc = pc.localDescription?.sdp ?? offer.sdp ?? '';
    return encodeCoopSignal({
      v: 1,
      kind: 'offer',
      peerId: this.localPeerId,
      callsign,
      sdp: finalDesc,
    });
  }

  async acceptWifiOfferAndCreateAnswer(offerCode: string, callsign: string): Promise<string> {
    if (typeof RTCPeerConnection === 'undefined') {
      throw new Error('WebRTC not supported in this runtime');
    }
    const packet = decodeCoopSignal(offerCode);
    if (!packet || packet.kind !== 'offer') {
      throw new Error('Invalid Host Offer code');
    }
    this.closePeer();
    this.mode = 'wifi_webrtc';
    const pc = new RTCPeerConnection({ iceServers: [] });
    this.pc = pc;
    pc.ondatachannel = (ev) => {
      this.attachDataChannel(ev.channel);
    };

    await pc.setRemoteDescription({ type: 'offer', sdp: packet.sdp });
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await waitForIceGathering(pc, 750);

    const finalDesc = pc.localDescription?.sdp ?? answer.sdp ?? '';
    return encodeCoopSignal({
      v: 1,
      kind: 'answer',
      peerId: this.localPeerId,
      callsign,
      sdp: finalDesc,
    });
  }

  async completeWifiHostHandshake(answerCode: string): Promise<void> {
    if (!this.pc) throw new Error('No active host offer');
    const packet = decodeCoopSignal(answerCode);
    if (!packet || packet.kind !== 'answer') {
      throw new Error('Invalid Guest Answer code');
    }
    await this.pc.setRemoteDescription({ type: 'answer', sdp: packet.sdp });
  }

  async scanAndConnectBluetooth(hello: Extract<CoopMessage, { type: 'hello' }>): Promise<string> {
    const nav = navigator as unknown as { bluetooth?: NavigatorBluetoothLike };
    if (!nav.bluetooth || typeof nav.bluetooth.requestDevice !== 'function') {
      throw new Error('Web Bluetooth unavailable');
    }
    const device = await nav.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [BLE_SERVICE_UUID],
    });
    this.bleDevice = device;
    this.mode = 'bluetooth_ble';
    const label = device.name || 'BLE Peer';

    device.addEventListener('gattserverdisconnected', () => {
      this.bleChar = null;
      this.onStatusCb?.(false, 'Disconnected', 'bluetooth_ble');
    });

    if (device.gatt) {
      try {
        const server = await device.gatt.connect();
        const service = await server.getPrimaryService(BLE_SERVICE_UUID);
        const ch = await service.getCharacteristic(BLE_CHAR_UUID);
        this.bleChar = ch;
        await ch.startNotifications();
        ch.addEventListener('characteristicvaluechanged', () => {
          if (!ch.value) return;
          try {
            const text = new TextDecoder().decode(ch.value);
            const parsed = JSON.parse(text) as unknown;
            if (isValidCoopMessage(parsed)) {
              this.onMessageCb?.(parsed, 'bluetooth_ble');
            }
          } catch {
            // ignore malformed frame
          }
        });
        this.send(hello);
      } catch {
        // Connected at BLE hardware selection level without custom GATT service: still report paired hardware name
      }
    }

    this.onStatusCb?.(true, `BT: ${label}`, 'bluetooth_ble');
    return label;
  }

  private attachDataChannel(dc: RTCDataChannel): void {
    this.dc = dc;
    dc.onopen = () => {
      this.onStatusCb?.(true, 'WiFi Direct P2P', 'wifi_webrtc');
    };
    dc.onclose = () => {
      this.onStatusCb?.(false, 'WiFi Closed', 'wifi_webrtc');
    };
    dc.onmessage = (ev: MessageEvent) => {
      if (typeof ev.data !== 'string') return;
      try {
        const parsed = JSON.parse(ev.data) as unknown;
        if (isValidCoopMessage(parsed)) {
          this.onMessageCb?.(parsed, 'wifi_webrtc');
        }
      } catch {
        // ignore invalid payload
      }
    };
  }

  send(msg: CoopMessage): void {
    if (this.dc && this.dc.readyState === 'open') {
      try {
        this.dc.send(JSON.stringify(msg));
      } catch {
        // ignore send errors
      }
    }
    if (this.bc) {
      try {
        this.bc.postMessage(msg);
      } catch {
        // ignore
      }
    }
    if (this.bleChar) {
      const encoded = new TextEncoder().encode(JSON.stringify(msg));
      try {
        if (this.bleChar.writeValueWithoutResponse) {
          void this.bleChar.writeValueWithoutResponse(encoded);
        } else {
          void this.bleChar.writeValue(encoded);
        }
      } catch {
        // ignore BLE busy
      }
    }
  }

  private closePeer(): void {
    if (this.dc) {
      this.dc.close();
      this.dc = null;
    }
    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }
  }

  disconnectAll(): void {
    this.closePeer();
    if (this.bc) {
      this.bc.close();
      this.bc = null;
    }
    if (this.bleDevice?.gatt?.connected) {
      this.bleDevice.gatt.disconnect();
    }
    this.bleDevice = null;
    this.bleChar = null;
    this.onStatusCb?.(false, 'Disconnected', this.mode);
  }
}

export function isSameCoopPlayerFresh(player: CoopPlayerState, nowMs = Date.now()): boolean {
  return nowMs - player.updatedAt < 8000;
}
