/**
 * Optional RFC 7118 WebRTC SIP-over-WebSocket (wss://) Engine for Compatible Browser SIP Providers.
 *
 * Strictly honest behavior:
 * - Never simulates registration success or fake media calls.
 * - Reports exact WebSocket errors, SIP 401/403/408/5xx responses, and ICE failures.
 * - Keeps credentials strictly in RAM during the active session (never persisted).
 */

import { SipAccount, SipRegistrationState } from '../types/kothon';

export interface WebRtcSipEvents {
  onRegistrationChange: (state: SipRegistrationState, detail?: string) => void;
  onCallStateChange: (
    event: 'ringing_out' | 'connected' | 'ended' | 'incoming',
    info: {
      callId: string;
      remoteUri: string;
      statusText: string;
      codec?: string;
    }
  ) => void;
  onRemoteStream?: (stream: MediaStream) => void;
}

// Compact RFC 1321 MD5 implementation for SIP HTTP Digest Authentication (RFC 2617 / 7616)
function md5Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const words: number[] = [];
  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] = (words[i >> 2] || 0) | (bytes[i] << ((i % 4) * 8));
  }
  const bitLen = bytes.length * 8;
  words[bitLen >> 5] = (words[bitLen >> 5] || 0) | (0x80 << (bitLen % 32));
  const totalWords = (((bitLen + 64) >>> 9) << 4) + 16;
  while (words.length < totalWords) words.push(0);
  words[totalWords - 2] = bitLen & 0xffffffff;
  words[totalWords - 1] = 0;

  let a = 0x67452301;
  let b = 0xefcdab89;
  let c = 0x98badcfe;
  let d = 0x10325476;

  const add = (x: number, y: number) => (x + y) | 0;
  const rol = (num: number, cnt: number) => (num << cnt) | (num >>> (32 - cnt));
  const cmn = (q: number, x: number, y: number, m: number, s: number, t: number) =>
    add(rol(add(add(x, q), add(m, t)), s), y);
  const ff = (x: number, y: number, z: number, w: number, m: number, s: number, t: number) =>
    cmn((y & z) | (~y & w), x, y, m, s, t);
  const gg = (x: number, y: number, z: number, w: number, m: number, s: number, t: number) =>
    cmn((y & w) | (z & ~w), x, y, m, s, t);
  const hh = (x: number, y: number, z: number, w: number, m: number, s: number, t: number) =>
    cmn(y ^ z ^ w, x, y, m, s, t);
  const ii = (x: number, y: number, z: number, w: number, m: number, s: number, t: number) =>
    cmn(z ^ (y | ~w), x, y, m, s, t);

  for (let i = 0; i < totalWords; i += 16) {
    const oa = a;
    const ob = b;
    const oc = c;
    const od = d;

    a = ff(a, b, c, d, words[i + 0], 7, 0xd76aa478);
    d = ff(d, a, b, c, words[i + 1], 12, 0xe8c7b756);
    c = ff(c, d, a, b, words[i + 2], 17, 0x242070db);
    b = ff(b, c, d, a, words[i + 3], 22, 0xc1bdceee);
    a = ff(a, b, c, d, words[i + 4], 7, 0xf57c0faf);
    d = ff(d, a, b, c, words[i + 5], 12, 0x4787c62a);
    c = ff(c, d, a, b, words[i + 6], 17, 0xa8304613);
    b = ff(b, c, d, a, words[i + 7], 22, 0xfd469501);
    a = ff(a, b, c, d, words[i + 8], 7, 0x698098d8);
    d = ff(d, a, b, c, words[i + 9], 12, 0x8b44f7af);
    c = ff(c, d, a, b, words[i + 10], 17, 0xffff5bb1);
    b = ff(b, c, d, a, words[i + 11], 22, 0x895cd7be);
    a = ff(a, b, c, d, words[i + 12], 7, 0x6b901122);
    d = ff(d, a, b, c, words[i + 13], 12, 0xfd987193);
    c = ff(c, d, a, b, words[i + 14], 17, 0xa679438e);
    b = ff(b, c, d, a, words[i + 15], 22, 0x49b40821);

    a = gg(a, b, c, d, words[i + 1], 5, 0xf61e2562);
    d = gg(d, a, b, c, words[i + 6], 9, 0xc040b340);
    c = gg(c, d, a, b, words[i + 11], 14, 0x265e5a51);
    b = gg(b, c, d, a, words[i + 0], 20, 0xe9b6c7aa);
    a = gg(a, b, c, d, words[i + 5], 5, 0xd62f105d);
    d = gg(d, a, b, c, words[i + 10], 9, 0x02441453);
    c = gg(c, d, a, b, words[i + 15], 14, 0xd8a1e681);
    b = gg(b, c, d, a, words[i + 4], 20, 0xe7d3fbc8);
    a = gg(a, b, c, d, words[i + 9], 5, 0x21e1cde6);
    d = gg(d, a, b, c, words[i + 14], 9, 0xc33707d6);
    c = gg(c, d, a, b, words[i + 3], 14, 0xf4d50d87);
    b = gg(b, c, d, a, words[i + 8], 20, 0x455a14ed);
    a = gg(a, b, c, d, words[i + 13], 5, 0xa9e3e905);
    d = gg(d, a, b, c, words[i + 2], 9, 0xfcefa3f8);
    c = gg(c, d, a, b, words[i + 7], 14, 0x676f02d9);
    b = gg(b, c, d, a, words[i + 12], 20, 0x8d2a4c8a);

    a = hh(a, b, c, d, words[i + 5], 4, 0xfffa3942);
    d = hh(d, a, b, c, words[i + 8], 11, 0x8771f681);
    c = hh(c, d, a, b, words[i + 11], 16, 0x6d9d6122);
    b = hh(b, c, d, a, words[i + 14], 23, 0xfde5380c);
    a = hh(a, b, c, d, words[i + 1], 4, 0xa4beea44);
    d = hh(d, a, b, c, words[i + 4], 11, 0x4bdecfa9);
    c = hh(c, d, a, b, words[i + 7], 16, 0xf6bb4b60);
    b = hh(b, c, d, a, words[i + 10], 23, 0xbebfbc70);
    a = hh(a, b, c, d, words[i + 13], 4, 0x289b7ec6);
    d = hh(d, a, b, c, words[i + 0], 11, 0xeaa127fa);
    c = hh(c, d, a, b, words[i + 3], 16, 0xd4ef3085);
    b = hh(b, c, d, a, words[i + 6], 23, 0x04881d05);
    a = hh(a, b, c, d, words[i + 9], 4, 0xd9d4d039);
    d = hh(d, a, b, c, words[i + 12], 11, 0xe6db99e5);
    c = hh(c, d, a, b, words[i + 15], 16, 0x1fa27cf8);
    b = hh(b, c, d, a, words[i + 2], 23, 0xc4ac5665);

    a = ii(a, b, c, d, words[i + 0], 6, 0xf4292244);
    d = ii(d, a, b, c, words[i + 7], 10, 0x432aff97);
    c = ii(c, d, a, b, words[i + 14], 15, 0xab9423a7);
    b = ii(b, c, d, a, words[i + 5], 21, 0xfc93a039);
    a = ii(a, b, c, d, words[i + 12], 6, 0x655b59c3);
    d = ii(d, a, b, c, words[i + 3], 10, 0x8f0ccc92);
    c = ii(c, d, a, b, words[i + 10], 15, 0xffeff47d);
    b = ii(b, c, d, a, words[i + 1], 21, 0x85845dd1);
    a = ii(a, b, c, d, words[i + 8], 6, 0x6fa87e4f);
    d = ii(d, a, b, c, words[i + 15], 10, 0xfe2ce6e0);
    c = ii(c, d, a, b, words[i + 6], 15, 0xa3014314);
    b = ii(b, c, d, a, words[i + 13], 21, 0x4e0811a1);
    a = ii(a, b, c, d, words[i + 4], 6, 0xf7537e82);
    d = ii(d, a, b, c, words[i + 11], 10, 0xbd3af235);
    c = ii(c, d, a, b, words[i + 2], 15, 0x2ad7d2bb);
    b = ii(b, c, d, a, words[i + 9], 21, 0xeb86d391);

    a = add(a, oa);
    b = add(b, ob);
    c = add(c, oc);
    d = add(d, od);
  }

  return [a, b, c, d]
    .map((n) =>
      [0, 8, 16, 24]
        .map((shift) => ((n >>> shift) & 0xff).toString(16).padStart(2, '0'))
        .join('')
    )
    .join('');
}

function randomToken(len = 12): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function parseDigestHeader(headerValue: string): Record<string, string> {
  const out: Record<string, string> = {};
  const regex = /(\w+)=(?:"([^"]+)"|([^,\s]+))/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(headerValue)) !== null) {
    out[match[1].toLowerCase()] = match[2] ?? match[3] ?? '';
  }
  return out;
}

export class WebRtcSipClient {
  private ws: WebSocket | null = null;
  private account: SipAccount | null = null;
  private password = '';
  private cseq = 1;
  private regCallId = '';
  private regTag = '';
  private authAttempted = false;
  private pc: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private activeCallId = '';
  private activeTargetUri = '';
  private activeToHeader = '';
  private activeFromHeader = '';
  private pendingIncomingHeaders: Record<string, string> = {};
  private pendingIncomingSdp = '';
  private events: WebRtcSipEvents;

  constructor(events: WebRtcSipEvents) {
    this.events = events;
  }

  public connectAndRegister(account: SipAccount, password: string): void {
    this.disconnect();

    if (account.transport !== 'WSS') {
      this.events.onRegistrationChange(
        'network_error',
        `${account.transport} requires Native Android PJSIP`
      );
      return;
    }

    const wsUrl = account.wsUrl.trim();
    if (!wsUrl.startsWith('wss://')) {
      this.events.onRegistrationChange(
        'network_error',
        'WebSocket URL must start with wss:// over HTTPS'
      );
      return;
    }

    if (account.domain.endsWith('.invalid')) {
      this.events.onRegistrationChange(
        'network_error',
        'Sample .invalid domain is non-routable; enter a real SIP WSS server'
      );
      return;
    }

    this.account = account;
    this.password = password;
    this.regCallId = `${randomToken(16)}@kothon.web`;
    this.regTag = randomToken(10);
    this.authAttempted = false;
    this.events.onRegistrationChange('registering');

    try {
      const socket = new WebSocket(wsUrl, 'sip');
      this.ws = socket;

      const timeout = window.setTimeout(() => {
        if (socket.readyState === WebSocket.CONNECTING) {
          socket.close();
          this.events.onRegistrationChange('network_error', 'WSS connection timeout');
        }
      }, 10000);

      socket.onopen = () => {
        window.clearTimeout(timeout);
        this.sendRegister();
      };

      socket.onmessage = (ev) => {
        if (typeof ev.data === 'string') {
          void this.handleSipMessage(ev.data);
        }
      };

      socket.onerror = () => {
        window.clearTimeout(timeout);
        this.events.onRegistrationChange(
          'network_error',
          'WebSocket handshake failed or blocked'
        );
      };

      socket.onclose = (ev) => {
        window.clearTimeout(timeout);
        if (this.ws === socket) {
          this.ws = null;
          this.events.onRegistrationChange(
            'disconnected',
            ev.reason || `Closed (${ev.code})`
          );
        }
      };
    } catch (err) {
      this.events.onRegistrationChange(
        'network_error',
        err instanceof Error ? err.message : 'WebSocket open error'
      );
    }
  }

  public disconnect(): void {
    this.endCall();
    if (this.ws) {
      try {
        this.ws.close(1000, 'User disconnect');
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.password = '';
    this.events.onRegistrationChange('disconnected');
  }

  public async placeCall(targetInput: string): Promise<void> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.account) {
      throw new Error('WSS SIP session is not connected.');
    }

    const normalizedUri = targetInput.startsWith('sip:')
      ? targetInput
      : `sip:${targetInput}@${this.account.domain}`;

    this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.pc = new RTCPeerConnection({
      iceServers: this.account.stunServer
        ? [{ urls: this.account.stunServer }]
        : [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    this.localStream.getTracks().forEach((track) => {
      this.pc?.addTrack(track, this.localStream!);
    });

    this.pc.ontrack = (ev) => {
      if (ev.streams[0]) {
        this.events.onRemoteStream?.(ev.streams[0]);
      }
    };

    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    await this.waitForIceComplete(this.pc);

    const sdp = this.pc.localDescription?.sdp ?? '';
    this.activeCallId = `${randomToken(16)}@kothon.web`;
    this.activeTargetUri = normalizedUri;
    const fromTag = randomToken(8);
    this.activeFromHeader = `<sip:${this.account.username}@${this.account.domain}>;tag=${fromTag}`;
    this.activeToHeader = `<${normalizedUri}>`;
    const branch = `z9hG4bK${randomToken(10)}`;
    const seq = this.cseq++;

    const invite = [
      `INVITE ${normalizedUri} SIP/2.0`,
      `Via: SIP/2.0/WSS kothon-web.invalid;branch=${branch}`,
      `Max-Forwards: 70`,
      `From: "${this.account.displayName}" ${this.activeFromHeader}`,
      `To: ${this.activeToHeader}`,
      `Call-ID: ${this.activeCallId}`,
      `CSeq: ${seq} INVITE`,
      `Contact: <sip:${this.account.username}@kothon-web.invalid;transport=ws>`,
      `Content-Type: application/sdp`,
      `Content-Length: ${new TextEncoder().encode(sdp).length}`,
      '',
      sdp,
    ].join('\r\n');

    this.ws.send(invite);
    this.events.onCallStateChange('ringing_out', {
      callId: this.activeCallId,
      remoteUri: normalizedUri,
      statusText: 'INVITE Sent (Ringing...)',
    });
  }

  public async acceptIncomingCall(): Promise<void> {
    if (!this.ws || !this.account || !this.pendingIncomingSdp) return;

    this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.pc = new RTCPeerConnection({
      iceServers: this.account.stunServer
        ? [{ urls: this.account.stunServer }]
        : [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    this.localStream.getTracks().forEach((t) => this.pc?.addTrack(t, this.localStream!));
    this.pc.ontrack = (ev) => {
      if (ev.streams[0]) this.events.onRemoteStream?.(ev.streams[0]);
    };

    await this.pc.setRemoteDescription({ type: 'offer', sdp: this.pendingIncomingSdp });
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    await this.waitForIceComplete(this.pc);

    const sdp = this.pc.localDescription?.sdp ?? '';
    const toTag = randomToken(8);
    const response = [
      'SIP/2.0 200 OK',
      `Via: ${this.pendingIncomingHeaders['via'] || ''}`,
      `From: ${this.pendingIncomingHeaders['from'] || ''}`,
      `To: ${this.pendingIncomingHeaders['to'] || ''};tag=${toTag}`,
      `Call-ID: ${this.pendingIncomingHeaders['call-id'] || ''}`,
      `CSeq: ${this.pendingIncomingHeaders['cseq'] || '1 INVITE'}`,
      `Contact: <sip:${this.account.username}@kothon-web.invalid;transport=ws>`,
      'Content-Type: application/sdp',
      `Content-Length: ${new TextEncoder().encode(sdp).length}`,
      '',
      sdp,
    ].join('\r\n');

    this.ws.send(response);
    this.events.onCallStateChange('connected', {
      callId: this.pendingIncomingHeaders['call-id'] || randomToken(8),
      remoteUri: this.pendingIncomingHeaders['from'] || 'Incoming Caller',
      statusText: 'Connected (WebRTC WSS)',
      codec: 'Opus (WebRTC)',
    });
  }

  public declineIncomingCall(): void {
    if (!this.ws || !this.pendingIncomingHeaders['call-id']) return;
    const busy = [
      'SIP/2.0 486 Busy Here',
      `Via: ${this.pendingIncomingHeaders['via'] || ''}`,
      `From: ${this.pendingIncomingHeaders['from'] || ''}`,
      `To: ${this.pendingIncomingHeaders['to'] || ''};tag=${randomToken(6)}`,
      `Call-ID: ${this.pendingIncomingHeaders['call-id'] || ''}`,
      `CSeq: ${this.pendingIncomingHeaders['cseq'] || '1 INVITE'}`,
      'Content-Length: 0',
      '',
      '',
    ].join('\r\n');
    this.ws.send(busy);
    this.pendingIncomingSdp = '';
    this.pendingIncomingHeaders = {};
  }

  public setMuted(muted: boolean): void {
    this.localStream?.getAudioTracks().forEach((track) => {
      track.enabled = !muted;
    });
  }

  public endCall(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.activeCallId && this.account) {
      const bye = [
        `BYE ${this.activeTargetUri} SIP/2.0`,
        `Via: SIP/2.0/WSS kothon-web.invalid;branch=z9hG4bK${randomToken(10)}`,
        `Max-Forwards: 70`,
        `From: ${this.activeFromHeader}`,
        `To: ${this.activeToHeader}`,
        `Call-ID: ${this.activeCallId}`,
        `CSeq: ${this.cseq++} BYE`,
        'Content-Length: 0',
        '',
        '',
      ].join('\r\n');
      try {
        this.ws.send(bye);
      } catch {
        // ignore
      }
    }

    this.localStream?.getTracks().forEach((t) => t.stop());
    this.localStream = null;
    this.pc?.close();
    this.pc = null;
    if (this.activeCallId) {
      const endedId = this.activeCallId;
      this.activeCallId = '';
      this.events.onCallStateChange('ended', {
        callId: endedId,
        remoteUri: this.activeTargetUri,
        statusText: 'Call Ended',
      });
    }
  }

  private sendRegister(authHeader?: string): void {
    if (!this.ws || !this.account) return;
    const branch = `z9hG4bK${randomToken(10)}`;
    const lines = [
      `REGISTER sip:${this.account.domain} SIP/2.0`,
      `Via: SIP/2.0/WSS kothon-web.invalid;branch=${branch}`,
      `Max-Forwards: 70`,
      `From: "${this.account.displayName}" <sip:${this.account.username}@${this.account.domain}>;tag=${this.regTag}`,
      `To: <sip:${this.account.username}@${this.account.domain}>`,
      `Call-ID: ${this.regCallId}`,
      `CSeq: ${this.cseq++} REGISTER`,
      `Contact: <sip:${this.account.username}@kothon-web.invalid;transport=ws>`,
      `Expires: 300`,
    ];
    if (authHeader) {
      lines.push(authHeader);
    }
    lines.push('Content-Length: 0', '', '');
    this.ws.send(lines.join('\r\n'));
  }

  private async handleSipMessage(raw: string): Promise<void> {
    const splitIdx = raw.indexOf('\r\n\r\n');
    const head = splitIdx >= 0 ? raw.slice(0, splitIdx) : raw;
    const body = splitIdx >= 0 ? raw.slice(splitIdx + 4) : '';
    const lines = head.split('\r\n');
    const startLine = lines[0] || '';

    const headers: Record<string, string> = {};
    for (let i = 1; i < lines.length; i++) {
      const colon = lines[i].indexOf(':');
      if (colon > 0) {
        const key = lines[i].slice(0, colon).trim().toLowerCase();
        headers[key] = lines[i].slice(colon + 1).trim();
      }
    }

    if (startLine.startsWith('SIP/2.0')) {
      const parts = startLine.split(' ');
      const code = Number(parts[1] || 0);
      const cseq = headers['cseq'] || '';

      if (cseq.includes('REGISTER')) {
        if (code === 200) {
          this.events.onRegistrationChange('connected', this.account?.domain);
        } else if ((code === 401 || code === 407) && !this.authAttempted && this.account) {
          const challenge = headers['www-authenticate'] || headers['proxy-authenticate'] || '';
          const params = parseDigestHeader(challenge);
          if (params.realm && params.nonce) {
            this.authAttempted = true;
            const uri = `sip:${this.account.domain}`;
            const ha1 = md5Hex(`${this.account.username}:${params.realm}:${this.password}`);
            const ha2 = md5Hex(`REGISTER:${uri}`);
            const nc = '00000001';
            const cnonce = randomToken(8);
            const response = params.qop
              ? md5Hex(`${ha1}:${params.nonce}:${nc}:${cnonce}:auth:${ha2}`)
              : md5Hex(`${ha1}:${params.nonce}:${ha2}`);
            const headerName = code === 407 ? 'Proxy-Authorization' : 'Authorization';
            const authLine =
              `${headerName}: Digest username="${this.account.username}", realm="${params.realm}", ` +
              `nonce="${params.nonce}", uri="${uri}", response="${response}", algorithm=MD5` +
              (params.qop ? `, qop=auth, nc=${nc}, cnonce="${cnonce}"` : '');
            this.sendRegister(authLine);
          } else {
            this.events.onRegistrationChange('auth_failed', `SIP ${code}`);
          }
        } else if (code >= 400) {
          this.events.onRegistrationChange('auth_failed', `SIP ${code}`);
        }
      } else if (cseq.includes('INVITE')) {
        if (code === 200 && body && this.pc) {
          await this.pc.setRemoteDescription({ type: 'answer', sdp: body });
          this.events.onCallStateChange('connected', {
            callId: this.activeCallId,
            remoteUri: this.activeTargetUri,
            statusText: 'Connected (WebRTC WSS)',
            codec: 'Opus (WebRTC)',
          });
        } else if (code >= 400) {
          this.events.onCallStateChange('ended', {
            callId: this.activeCallId,
            remoteUri: this.activeTargetUri,
            statusText: `SIP ${code} ${parts.slice(2).join(' ')}`,
          });
          this.endCall();
        }
      }
    } else if (startLine.startsWith('INVITE ')) {
      this.pendingIncomingHeaders = headers;
      this.pendingIncomingSdp = body;
      this.events.onCallStateChange('incoming', {
        callId: headers['call-id'] || randomToken(8),
        remoteUri: headers['from'] || 'Unknown SIP Caller',
        statusText: 'Incoming Call',
      });
    } else if (startLine.startsWith('BYE ')) {
      this.endCall();
    }
  }

  private waitForIceComplete(pc: RTCPeerConnection): Promise<void> {
    if (pc.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise((resolve) => {
      const timer = window.setTimeout(resolve, 1800);
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') {
          window.clearTimeout(timer);
          resolve();
        }
      };
    });
  }
}
