// Alleen voor een voorbeeld in de browser (geen Bluetooth): nep-gegevens.
export const SVC = '';
export class BotVerbinding {
  constructor(onBericht, onStatus) { this.onBericht = onBericht; this.onStatus = onStatus; }
  zoek() {
    this.onStatus('verbonden', 'STORM-BOT');
    const d = new Date(); const dag = n => { const x = new Date(d); x.setDate(d.getDate() - n); return x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(); };
    this.onBericht({ test: 'info', naam: 'STORM-BOT', versie: '2.7', stappen: 5432, sensor: true, kalibratie: true, tijd: true, lessen: 6, chip: '6CFC1776B144' });
    this.onBericht({ test: 'hist', vandaag: 5432, dagen: [[dag(6), 7012], [dag(5), 9120], [dag(4), 4300], [dag(3), 8800], [dag(2), 6100], [dag(1), 10230]] });
    this.onBericht({ test: 'rooster', klas: true, r: '1|08:25|09:15|Wiskunde|B204;1|09:15|10:05|Duits|A12;2|08:25|09:15|Frans|A03;' + [1,2,3,4,5].map(x => `${x}|${String(d.getHours()).padStart(2,'0')}:00|${String(d.getHours()).padStart(2,'0')}:50|LAB|C101;${x}|${String(d.getHours()+1).padStart(2,'0')}:00|${String(d.getHours()+1).padStart(2,'0')}:50|Geschiedenis|B110;`).join('') });
  }
  stuur() { return Promise.resolve(); }
  verbreek() {}
}
