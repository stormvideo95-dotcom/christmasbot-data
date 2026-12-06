import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, View, Text, Pressable, ScrollView, TextInput, Switch, StyleSheet, StatusBar, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { BotVerbinding } from './ble';

const C = { bg: '#EAF2FB', kaart: '#FFFFFF', ink: '#0E1B2B', zacht: '#5E6B7D', lijn: '#D6E2F0', blauw: '#5B8DEF', blauwZacht: '#DCE8FB', groen: '#1F8A4C', rood: '#C0392B' };
const DAGEN = ['Ma', 'Di', 'Wo', 'Do', 'Vr'];
const DOEL = 8000;

// ---------- rooster: tekst van de BOT <-> lijst ----------
const minuten = hm => { const [h, m] = hm.split(':').map(Number); return (h || 0) * 60 + (m || 0); };
function leesRooster(r) {
  return (r || '').split(';').filter(Boolean).map(l => { const [d, van, tot, vak, lokaal] = l.split('|'); return { dag: Number(d), van, tot, vak: vak || '', lokaal: lokaal || '' }; })
    .filter(l => l.dag >= 1 && l.dag <= 5);
}
const schoon = s => (s || '').replace(/[|;\n"]/g, ' ').trim();
const roosterRegel = l => `${l.dag}|${l.van}|${l.tot}|${schoon(l.vak)}|${schoon(l.lokaal)};`;
function lesNu(lessen, nu = new Date()) {
  const dag = nu.getDay() === 0 ? 7 : nu.getDay(); const m = nu.getHours() * 60 + nu.getMinutes();
  const vandaag = lessen.filter(l => l.dag === dag).sort((a, b) => minuten(a.van) - minuten(b.van));
  return { nu: vandaag.find(l => m >= minuten(l.van) && m < minuten(l.tot)), straks: vandaag.find(l => minuten(l.van) >= m), m };
}
const datumVan = d => { const s = String(d); return new Date(Number(s.slice(0, 4)), Number(s.slice(4, 6)) - 1, Number(s.slice(6, 8))); };

// ---------- kleine bouwstenen ----------
const Kaart = ({ children, style }) => <View style={[st.kaart, style]}>{children}</View>;
const Pil = ({ titel, onPress, licht, klein, disabled }) => (
  <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [st.pil, licht && st.pilLicht, klein && st.pilKlein, (pressed || disabled) && { opacity: 0.6 }]}>
    <Text style={[st.pilTekst, licht && { color: C.ink }, klein && { fontSize: 14 }]}>{titel}</Text>
  </Pressable>
);
const Label = ({ children }) => <Text style={st.label}>{children}</Text>;

export default function App() {
  const [status, setStatus] = useState({ s: 'los', t: 'Tik op Verbinden om je BOT te zoeken.' });
  const [info, setInfo] = useState(null);
  const [stappen, setStappen] = useState(null);
  const [hist, setHist] = useState([]);
  const [lessen, setLessen] = useState([]);
  const [klas, setKlas] = useState(true);
  const [tab, setTab] = useState('vandaag');
  const [melding, setMelding] = useState('');
  const bot = useRef(null);

  useEffect(() => {
    bot.current = new BotVerbinding(j => {
      if (j.test === 'info') { setInfo(j); setStappen(j.stappen); }
      else if (j.test === 'live') setStappen(j.stappen);
      else if (j.test === 'hist') { setStappen(j.vandaag); setHist(j.dagen || []); }
      else if (j.test === 'rooster') { setLessen(leesRooster(j.r)); setKlas(!!j.klas); }
      else if (j.test === 'rooster_ok') setMelding(`✓ Rooster opgeslagen op je BOT (${j.lessen} lessen)`);
      else if (j.test === 'klas') setKlas(!!j.aan);
      else if (j.test === 'kalibreer') setMelding('Kalibreren gestart: zet je BOT rechtop op tafel en laat hem los.');
    }, (s, t) => setStatus({ s, t: t || '' }));
    bot.current.zoek();
    return () => bot.current && bot.current.verbreek();
  }, []);

  const verbonden = status.s === 'verbonden';
  const stuur = c => bot.current && bot.current.stuur(c);

  return (
    <SafeAreaView style={st.app}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={st.kop}>
        <View style={{ flex: 1 }}>
          <Text style={st.titel}>{info?.naam || 'STORM-BOT'}</Text>
          <Text style={[st.sub, { color: verbonden ? C.groen : C.zacht }]} numberOfLines={2}>
            {verbonden ? '● verbonden' : status.s === 'zoeken' ? 'zoeken…' : status.s === 'verbinden' ? 'verbinden…' : status.t}
          </Text>
        </View>
        {!verbonden && status.s !== 'zoeken' && status.s !== 'verbinden' && <Pil titel="Verbinden" klein onPress={() => bot.current.zoek()} />}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={st.inhoud} keyboardShouldPersistTaps="handled">
          {melding ? <Pressable onPress={() => setMelding('')}><Kaart style={{ backgroundColor: C.blauwZacht }}><Text style={st.tekst}>{melding}</Text></Kaart></Pressable> : null}
          {tab === 'vandaag' && <Vandaag stappen={stappen} lessen={lessen} klas={klas} verbonden={verbonden} />}
          {tab === 'week' && <Week hist={hist} stappen={stappen} />}
          {tab === 'rooster' && <Rooster lessen={lessen} setLessen={setLessen} klas={klas} verbonden={verbonden}
            setKlas={v => { setKlas(v); stuur(v ? 'KLAS AAN' : 'KLAS UIT'); }}
            opslaan={async () => { await stuur('ROOSTER BEGIN'); for (const l of lessen) await stuur('ROOSTER + ' + roosterRegel(l)); await stuur('ROOSTER OPSLAAN'); }} />}
          {tab === 'bot' && <Bot info={info} verbonden={verbonden} stuur={stuur} />}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={st.tabs}>
        {[['vandaag', 'Vandaag'], ['week', 'Week'], ['rooster', 'Rooster'], ['bot', 'BOT']].map(([k, t]) => (
          <Pressable key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} style={[st.tab, tab === k && st.tabAan]}>
            <Text style={[st.tabTekst, tab === k && { color: '#fff' }]}>{t}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

function Vandaag({ stappen, lessen, klas, verbonden }) {
  const [, tik] = useState(0);
  useEffect(() => { const t = setInterval(() => tik(x => x + 1), 30000); return () => clearInterval(t); }, []);
  const { nu, straks, m } = lesNu(lessen);
  const p = Math.min(1, (stappen || 0) / DOEL);
  return (
    <>
      <Kaart>
        <Label>Stappen vandaag</Label>
        <Text style={st.groot}>{stappen == null ? '–' : stappen.toLocaleString('nl-BE')}</Text>
        <View style={st.balk}><View style={[st.balkVol, { width: `${p * 100}%` }]} /></View>
        <Text style={st.sub}>{stappen == null ? (verbonden ? 'laden…' : 'verbind met je BOT') : p >= 1 ? 'doel gehaald! 🎉' : `nog ${(DOEL - stappen).toLocaleString('nl-BE')} tot ${DOEL.toLocaleString('nl-BE')}`}</Text>
      </Kaart>
      <Kaart>
        <Label>School</Label>
        {lessen.length === 0 ? <Text style={st.tekst}>Nog geen rooster. Vul het in bij "Rooster".</Text> : nu ? (
          <>
            <Text style={st.middel}>{nu.vak}</Text>
            <Text style={st.sub}>{nu.lokaal ? `lokaal ${nu.lokaal} · ` : ''}nog {minuten(nu.tot) - m} min</Text>
            <View style={st.balk}><View style={[st.balkVol, { width: `${100 * (m - minuten(nu.van)) / Math.max(1, minuten(nu.tot) - minuten(nu.van))}%` }]} /></View>
          </>
        ) : <Text style={st.middel}>{straks ? 'Pauze / vrij' : 'Geen les meer vandaag'}</Text>}
        {straks ? <Text style={[st.tekst, { marginTop: 10 }]}>Straks: <Text style={{ fontWeight: '800' }}>{straks.vak}</Text> om {straks.van}{straks.lokaal ? ` in ${straks.lokaal}` : ''}</Text> : null}
        <View style={[st.chip, { backgroundColor: klas ? C.blauwZacht : '#EEF0F3' }]}><Text style={st.chipTekst}>Klas-stand {klas ? (nu ? 'actief: scherm gedimd' : 'aan') : 'uit'}</Text></View>
      </Kaart>
    </>
  );
}

function Week({ hist, stappen }) {
  const dagen = useMemo(() => {
    const lijst = hist.map(([d, s]) => ({ d: datumVan(d), s })).sort((a, b) => a.d - b.d).slice(-13);
    lijst.push({ d: new Date(), s: stappen || 0, vandaag: true });
    return lijst;
  }, [hist, stappen]);
  const max = Math.max(DOEL, ...dagen.map(x => x.s));
  const gem = dagen.length ? Math.round(dagen.reduce((a, b) => a + b.s, 0) / dagen.length) : 0;
  return (
    <>
      <Kaart>
        <Label>Laatste {dagen.length} dagen</Label>
        <View style={st.grafiek}>
          <View pointerEvents="none" style={[st.doelLijn, { bottom: `${(100 * DOEL) / max}%` }]} />
          {dagen.map((x, i) => (
            <View key={i} style={st.kolom}>
              <View style={[st.staaf, { height: `${Math.max(2, (100 * x.s) / max)}%`, backgroundColor: x.vandaag ? C.ink : x.s >= DOEL ? C.blauw : '#A9C3F2' }]} />
              <Text style={st.as}>{['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'][x.d.getDay()]}</Text>
            </View>
          ))}
        </View>
        <Text style={st.sub}>gemiddeld {gem.toLocaleString('nl-BE')} per dag · stippellijn = doel {DOEL.toLocaleString('nl-BE')}</Text>
      </Kaart>
      {hist.length === 0 && <Kaart><Text style={st.tekst}>De geschiedenis begint vanaf vandaag: elke nacht om 0:00 bewaart je BOT de stappen van die dag (30 dagen).</Text></Kaart>}
    </>
  );
}

function Rooster({ lessen, setLessen, klas, setKlas, opslaan, verbonden }) {
  const vandaag = new Date().getDay();
  const [dag, setDag] = useState(vandaag >= 1 && vandaag <= 5 ? vandaag : 1);
  const [nieuw, setNieuw] = useState({ van: '08:25', tot: '09:15', vak: '', lokaal: '' });
  const vanDag = lessen.map((l, i) => ({ ...l, i })).filter(l => l.dag === dag).sort((a, b) => minuten(a.van) - minuten(b.van));
  const geldig = /^\d{1,2}:\d{2}$/.test(nieuw.van) && /^\d{1,2}:\d{2}$/.test(nieuw.tot) && minuten(nieuw.tot) > minuten(nieuw.van) && schoon(nieuw.vak).length > 0;
  const voegToe = () => {
    if (!geldig) return Alert.alert('Niet compleet', 'Vul een vak in, en een eind-uur na het begin-uur (bv. 08:25 → 09:15).');
    setLessen([...lessen, { dag, van: nieuw.van, tot: nieuw.tot, vak: schoon(nieuw.vak).slice(0, 16), lokaal: schoon(nieuw.lokaal).slice(0, 8) }]);
    const m = minuten(nieuw.tot); const pad = x => String(x).padStart(2, '0');
    setNieuw({ van: nieuw.tot, tot: `${pad(Math.floor((m + 50) / 60))}:${pad((m + 50) % 60)}`, vak: '', lokaal: '' });
  };
  return (
    <>
      <Kaart>
        <View style={st.rij}>
          <View style={{ flex: 1 }}><Text style={st.middel}>Klas-stand</Text><Text style={st.sub}>Tijdens een les: scherm gedimd, geen gekke gezichtjes, kort drukken = les-kaart, 1 s = menu.</Text></View>
          <Switch value={klas} onValueChange={setKlas} disabled={!verbonden} trackColor={{ true: C.blauw }} accessibilityLabel="Klas-stand" />
        </View>
      </Kaart>
      <View style={st.dagen}>
        {DAGEN.map((d, i) => (
          <Pressable key={d} onPress={() => setDag(i + 1)} accessibilityRole="tab" accessibilityState={{ selected: dag === i + 1 }} style={[st.dag, dag === i + 1 && st.dagAan]}>
            <Text style={[st.dagTekst, dag === i + 1 && { color: '#fff' }]}>{d}</Text>
          </Pressable>
        ))}
      </View>
      <Kaart>
        {vanDag.length === 0 ? <Text style={st.tekst}>Nog geen lessen op deze dag.</Text> : vanDag.map(l => (
          <View key={l.i} style={st.les}>
            <Text style={st.lesUur}>{l.van}{'\n'}{l.tot}</Text>
            <View style={{ flex: 1 }}><Text style={st.lesVak}>{l.vak}</Text>{l.lokaal ? <Text style={st.sub}>lokaal {l.lokaal}</Text> : null}</View>
            <Pressable onPress={() => setLessen(lessen.filter((_, j) => j !== l.i))} accessibilityLabel={`${l.vak} verwijderen`} style={st.weg}><Text style={{ fontSize: 18, color: C.zacht }}>✕</Text></Pressable>
          </View>
        ))}
      </Kaart>
      <Kaart>
        <Label>Les toevoegen ({DAGEN[dag - 1]})</Label>
        <View style={[st.rij, { marginBottom: 10 }]}>
          <TextInput style={[st.invoer, st.uurVak]} value={nieuw.van} onChangeText={v => setNieuw({ ...nieuw, van: v })} placeholder="08:25" keyboardType="numbers-and-punctuation" accessibilityLabel="Begin-uur" />
          <Text style={st.sub}>→</Text>
          <TextInput style={[st.invoer, st.uurVak]} value={nieuw.tot} onChangeText={v => setNieuw({ ...nieuw, tot: v })} placeholder="09:15" keyboardType="numbers-and-punctuation" accessibilityLabel="Eind-uur" />
        </View>
        <TextInput style={st.invoer} value={nieuw.vak} onChangeText={v => setNieuw({ ...nieuw, vak: v })} placeholder="Vak (bv. Wiskunde)" maxLength={16} accessibilityLabel="Vak" />
        <TextInput style={st.invoer} value={nieuw.lokaal} onChangeText={v => setNieuw({ ...nieuw, lokaal: v })} placeholder="Lokaal (mag leeg)" maxLength={8} accessibilityLabel="Lokaal" />
        <Pil titel="+ Toevoegen" licht onPress={voegToe} />
      </Kaart>
      <Pil titel={verbonden ? 'Opslaan op mijn BOT' : 'Verbind eerst met je BOT'} onPress={opslaan} disabled={!verbonden} />
    </>
  );
}

function Bot({ info, verbonden, stuur }) {
  const r = (k, v, ok) => (
    <View style={st.infoRij} key={k}><Text style={st.tekst}>{k}</Text><Text style={[st.tekst, { fontWeight: '800', color: ok === undefined ? C.ink : ok ? C.groen : C.rood }]}>{v}</Text></View>
  );
  return (
    <>
      <Kaart>
        <Label>Je BOT</Label>
        {!info ? <Text style={st.tekst}>{verbonden ? 'laden…' : 'Verbind met je BOT om info te zien.'}</Text> : <>
          {r('Naam', info.naam || 'BOT')}
          {r('Versie', info.versie)}
          {r('Bewegingssensor', info.sensor ? 'werkt' : 'niet gevonden', !!info.sensor)}
          {r('Gekalibreerd', info.kalibratie ? 'ja' : 'nee', !!info.kalibratie)}
          {r('Klok', info.tijd ? 'gelijk' : 'niet gezet', !!info.tijd)}
          {r('Lessen in rooster', String(info.lessen ?? 0))}
          {r('Chip', info.chip)}
        </>}
      </Kaart>
      <Kaart>
        <Label>Doen</Label>
        <View style={{ gap: 10 }}>
          <Pil titel="Kalibreren starten" onPress={() => stuur('KALIBREER')} disabled={!verbonden} />
          <Pil titel="Les-kaart tonen op de BOT" licht onPress={() => stuur('LESKAART')} disabled={!verbonden} />
          <Pil titel="Klok gelijkzetten + vernieuwen" licht onPress={async () => { await stuur('TIJD ' + Math.floor(Date.now() / 1000)); await stuur('INFO'); await stuur('HIST'); }} disabled={!verbonden} />
        </View>
      </Kaart>
    </>
  );
}

const st = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  kop: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 8, gap: 12 },
  titel: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  sub: { fontSize: 14, color: C.zacht, marginTop: 4 },
  inhoud: { padding: 16, gap: 14, paddingBottom: 30 },
  kaart: { backgroundColor: C.kaart, borderRadius: 28, padding: 20 },
  label: { fontSize: 13, fontWeight: '800', color: C.zacht, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  groot: { fontSize: 56, fontWeight: '800', color: C.ink, letterSpacing: -1.5 },
  middel: { fontSize: 22, fontWeight: '800', color: C.ink },
  tekst: { fontSize: 16, color: C.ink, lineHeight: 22 },
  balk: { height: 12, borderRadius: 6, backgroundColor: C.blauwZacht, overflow: 'hidden', marginTop: 12 },
  balkVol: { height: '100%', backgroundColor: C.blauw, borderRadius: 6 },
  chip: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, marginTop: 14 },
  chipTekst: { fontSize: 13, fontWeight: '700', color: C.ink },
  pil: { backgroundColor: C.ink, borderRadius: 99, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center', minHeight: 50, justifyContent: 'center' },
  pilLicht: { backgroundColor: C.blauwZacht },
  pilKlein: { paddingVertical: 10, paddingHorizontal: 16, minHeight: 44 },
  pilTekst: { color: '#fff', fontSize: 16, fontWeight: '800' },
  tabs: { flexDirection: 'row', margin: 12, marginTop: 0, padding: 6, backgroundColor: C.kaart, borderRadius: 99, gap: 4 },
  tab: { flex: 1, borderRadius: 99, paddingVertical: 12, alignItems: 'center', minHeight: 44 },
  tabAan: { backgroundColor: C.ink },
  tabTekst: { fontSize: 15, fontWeight: '800', color: C.zacht },
  grafiek: { height: 170, flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 8, marginBottom: 8 },
  kolom: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  staaf: { width: '100%', borderRadius: 8 },
  doelLijn: { position: 'absolute', left: 0, right: 0, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.zacht, marginBottom: 15 },
  as: { fontSize: 11, color: C.zacht, marginTop: 4 },
  rij: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dagen: { flexDirection: 'row', gap: 8 },
  dag: { flex: 1, backgroundColor: C.kaart, borderRadius: 99, paddingVertical: 12, alignItems: 'center', minHeight: 44 },
  dagAan: { backgroundColor: C.ink },
  dagTekst: { fontWeight: '800', color: C.ink, fontSize: 15 },
  les: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.lijn },
  lesUur: { fontSize: 13, color: C.zacht, fontWeight: '700', width: 44, textAlign: 'center' },
  lesVak: { fontSize: 17, fontWeight: '800', color: C.ink },
  weg: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  invoer: { backgroundColor: C.bg, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: C.ink, marginBottom: 10, minHeight: 48 },
  uurVak: { flex: 1, minWidth: 0, width: 0, marginBottom: 0, textAlign: 'center' },
  infoRij: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.lijn, gap: 12 },
});
