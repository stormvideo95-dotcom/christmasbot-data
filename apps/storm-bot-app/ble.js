// Bluetooth-verbinding met de STORM-BOT (Nordic-UART-achtige service).
// De app stuurt tekstregels (bv. "INFO\n"), de BOT antwoordt met regels "T|{json}".
import { BleManager } from 'react-native-ble-plx';
import { PermissionsAndroid, Platform } from 'react-native';

export const SVC = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const RX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
const TX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

// ---- tekst <-> base64 (UTF-8, zonder extra pakketten) ----
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function utf8Bytes(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) { c = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00); }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}
function bytesToB64(b) {
  let s = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
    s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < b.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < b.length ? B64[n & 63] : '=');
  }
  return s;
}
function b64ToText(s) {
  const b = [];
  let buf = 0, bits = 0;
  for (const ch of s.replace(/=+$/, '')) { const v = B64.indexOf(ch); if (v < 0) continue; buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; b.push((buf >> bits) & 255); } }
  let out = '';
  for (let i = 0; i < b.length; i++) {
    const c = b[i];
    if (c < 0x80) out += String.fromCharCode(c);
    else if (c < 0xe0) out += String.fromCharCode(((c & 31) << 6) | (b[++i] & 63));
    else if (c < 0xf0) out += String.fromCharCode(((c & 15) << 12) | ((b[++i] & 63) << 6) | (b[++i] & 63));
    else { const cp = ((c & 7) << 18) | ((b[++i] & 63) << 12) | ((b[++i] & 63) << 6) | (b[++i] & 63); out += String.fromCodePoint(cp); }
  }
  return out;
}

export class BotVerbinding {
  constructor(onBericht, onStatus) {
    this.mgr = new BleManager();
    this.onBericht = onBericht;   // (json) => void
    this.onStatus = onStatus;     // ('zoeken' | 'verbinden' | 'verbonden' | 'los' | 'fout', tekst?) => void
    this.dev = null; this.buf = ''; this.sub = null; this.dis = null; this.wachtrij = Promise.resolve();
  }
  async rechten() {
    if (Platform.OS !== 'android') return true;
    if (Platform.Version >= 31) {
      const r = await PermissionsAndroid.requestMultiple([PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN, PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT]);
      return Object.values(r).every(v => v === PermissionsAndroid.RESULTS.GRANTED);
    }
    const r = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
    return r === PermissionsAndroid.RESULTS.GRANTED;
  }
  async zoek() {
    if (!(await this.rechten())) { this.onStatus('fout', 'Geef de app toestemming voor Bluetooth (Instellingen › Apps › STORM-BOT).'); return; }
    const staat = await this.mgr.state();
    if (staat !== 'PoweredOn') { this.onStatus('fout', 'Zet Bluetooth aan op je gsm.'); return; }
    this.onStatus('zoeken');
    this.mgr.stopDeviceScan();
    const stop = setTimeout(() => { this.mgr.stopDeviceScan(); if (!this.dev) this.onStatus('los', 'BOT niet gevonden. Staan de oogjes aan? (Als hij slaapt: druk 1× op de knop.)'); }, 15000);
    this.mgr.startDeviceScan(null, null, async (err, d) => {
      if (err) { clearTimeout(stop); this.onStatus('fout', err.message); return; }
      const naam = (d && (d.name || d.localName)) || '';
      const heeftSvc = d && d.serviceUUIDs && d.serviceUUIDs.map(u => u.toLowerCase()).includes(SVC);
      if (!heeftSvc && !/BOT/i.test(naam)) return;
      clearTimeout(stop); this.mgr.stopDeviceScan();
      await this.verbind(d);
    });
  }
  async verbind(d) {
    try {
      this.onStatus('verbinden', d.name || d.localName || 'BOT');
      const dev = await d.connect({ requestMTU: 247, timeout: 10000 });
      await dev.discoverAllServicesAndCharacteristics();
      this.dev = dev; this.buf = '';
      this.dis = dev.onDisconnected(() => { this.dev = null; this.sub && this.sub.remove(); this.onStatus('los', 'Verbinding weg (BOT doet een dutje of is te ver).'); });
      this.sub = dev.monitorCharacteristicForService(SVC, TX, (err, ch) => {
        if (err || !ch || !ch.value) return;
        this.buf += b64ToText(ch.value);
        let i;
        while ((i = this.buf.indexOf('\n')) >= 0) {
          const lijn = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 1);
          if (lijn.startsWith('T|')) { try { this.onBericht(JSON.parse(lijn.slice(2))); } catch (e) {} }
        }
      });
      this.onStatus('verbonden', dev.name || 'BOT');
      await this.stuur('TIJD ' + Math.floor(Date.now() / 1000));
      await this.stuur('INFO'); await this.stuur('HIST'); await this.stuur('ROOSTER?');
    } catch (e) { this.dev = null; this.onStatus('fout', 'Verbinden mislukt: ' + e.message); }
  }
  // regels één voor één versturen (in stukjes van max. 180 bytes)
  stuur(tekst) {
    this.wachtrij = this.wachtrij.then(async () => {
      if (!this.dev) return;
      const b = utf8Bytes(tekst + '\n');
      for (let i = 0; i < b.length; i += 180) {
        await this.dev.writeCharacteristicWithResponseForService(SVC, RX, bytesToB64(b.slice(i, i + 180)));
      }
      await new Promise(r => setTimeout(r, 60));
    }).catch(() => {});
    return this.wachtrij;
  }
  async verbreek() { try { if (this.dev) await this.dev.cancelConnection(); } catch (e) {} this.dev = null; }
}
