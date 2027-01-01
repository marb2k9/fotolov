// Spojení telefonů s televizí přes veřejná MQTT relé (WebSocket, TLS).
// Každá zpráva je zašifrovaná klíčem odvozeným z kódu místnosti a jde přes všechna
// dostupná relé najednou, takže výpadek jednoho z nich hru nezastaví.
const RELAYS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt',
];
const enc = new TextEncoder(), dec = new TextDecoder();
const str = (s) => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function packet(type, body) {
  const out = [type]; let n = body.length;
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; out.push(b); } while (n);
  const u = new Uint8Array(out.length + body.length); u.set(out); u.set(body, out.length); return u;
}
class Link {
  constructor(url, topic, onData, onState) {
    Object.assign(this, { url, topic, onData, onState, ready: false, wait: 1000, dead: false }); this.open();
  }
  open() {
    if (this.dead) return;
    clearTimeout(this.re);
    let ws; try { ws = new WebSocket(this.url, 'mqtt'); } catch (e) { return this.retry(); }
    this.ws = ws; ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0); this.seen = Date.now();
    this.giveUp = setTimeout(() => { if (!this.ready && this.ws === ws) ws.close(); }, 8000);
    ws.onopen = () => {
      const id = 'hej' + Math.random().toString(36).slice(2, 14);
      ws.send(packet(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str(id)]));
    };
    ws.onmessage = (e) => { if (this.ws === ws) { this.seen = Date.now(); this.feed(new Uint8Array(e.data)); } };
    ws.onerror = () => {};
    ws.onclose = () => { if (this.ws !== ws) return; this.set(false); this.retry(); };
  }
  set(v) { if (this.ready !== v) { this.ready = v; this.onState(); } }
  retry() {
    clearInterval(this.ping); clearTimeout(this.giveUp); if (this.dead) return;
    this.re = setTimeout(() => this.open(), this.wait); this.wait = Math.min(this.wait * 1.7, 12000);
  }
  kick() { // po probuzení telefonu: nečekat na časovač
    if (!this.ws || this.ws.readyState > 1) { this.wait = 1000; this.open(); }
    else if (this.ready && Date.now() - this.seen > 25000) { const w = this.ws; this.ws = null; this.ready = false; clearInterval(this.ping); w.close(); this.wait = 1000; this.open(); }
  }
  feed(chunk) {
    const b = new Uint8Array(this.buf.length + chunk.length); b.set(this.buf); b.set(chunk, this.buf.length);
    let p = 0;
    for (;;) {
      if (b.length - p < 2) break;
      let len = 0, mul = 1, i = p + 1, done = false;
      while (i < b.length) { const x = b[i++]; len += (x & 127) * mul; mul *= 128; if (!(x & 128)) { done = true; break; } }
      if (!done || b.length - i < len) break;
      this.handle(b[p], b.subarray(i, i + len)); p = i + len;
    }
    this.buf = b.slice(p);
  }
  handle(head, body) {
    const type = head >> 4;
    if (type === 2) {
      if (body[1] !== 0) return this.ws.close();
      this.ws.send(packet(0x82, [0, 1, ...str(this.topic), 0]));
      clearInterval(this.ping);
      this.ping = setInterval(() => {
        if (Date.now() - this.seen > 50000) return this.ws.close();
        if (this.ws.readyState === 1) this.ws.send(new Uint8Array([0xc0, 0]));
      }, 15000);
    } else if (type === 9) { clearTimeout(this.giveUp); this.wait = 1000; this.set(true); }
    else if (type === 3) {
      const tl = (body[0] << 8) | body[1]; const skip = 2 + tl + ((head >> 1) & 3 ? 2 : 0);
      this.onData(body.slice(skip));
    }
  }
  publish(topic, data) {
    if (!this.ready || this.ws.readyState !== 1) return;
    const t = str(topic), body = new Uint8Array(t.length + data.length); body.set(t); body.set(data, t.length);
    this.ws.send(packet(0x30, body));
  }
  close() { this.dead = true; clearTimeout(this.re); clearInterval(this.ping); if (this.ws) this.ws.close(); }
}
const sha = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const secure = () => !!(window.crypto && crypto.subtle);

export async function joinRoom(code, role, onMsg, onStatus) {
  const hex = [...(await sha('hejkal-topic-' + code))].slice(0, 10).map((x) => x.toString(16).padStart(2, '0')).join('');
  const key = await crypto.subtle.importKey('raw', await sha('hejkal-key-' + code), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const base = 'hejkal/' + hex + '/', mine = base + (role === 'tv' ? 'tv' : 'hraci'), other = base + (role === 'tv' ? 'hraci' : 'tv');
  const seen = new Set(), me = Math.random().toString(36).slice(2, 8); let n = 0;
  const onData = async (bytes) => {
    try {
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
      const m = JSON.parse(dec.decode(plain));
      if (seen.has(m.i)) return;
      seen.add(m.i); if (seen.size > 600) { const it = seen.values(); for (let k = 0; k < 200; k++) seen.delete(it.next().value); }
      onMsg(m.d, m.i);
    } catch (e) { /* cizí nebo poškozená zpráva */ }
  };
  const own = new URLSearchParams(location.search).get('rele');
  let links = [];
  const status = () => onStatus && onStatus(links.filter((l) => l.ready).length, links.length);
  links = (own ? own.split(',') : RELAYS).map((u) => new Link(u, mine, onData, () => status()));
  const wake = () => { if (!document.hidden) links.forEach((l) => l.kick()); };
  document.addEventListener('visibilitychange', wake); window.addEventListener('online', wake);
  return {
    async send(d) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify({ i: me + (n++), d }))));
      const out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12);
      links.forEach((l) => l.publish(other, out));
    },
    up: () => links.some((l) => l.ready),
    close() { document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', wake); links.forEach((l) => l.close()); },
  };
}
