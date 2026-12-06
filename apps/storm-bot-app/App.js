import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView, View, Text, Pressable, ScrollView, TextInput, Switch, StyleSheet, StatusBar, Alert, KeyboardAvoidingView, Platform, Animated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { BotVerbinding } from './ble';
import { BotMascotte, Voetjes, Rugzak, Vlam, Kalender, Trofee, Moersleutel, Sterretjes } from './tekeningen';

const tik = (soort = 'licht') => { if (Platform.OS === 'web') return; try { (soort === 'succes' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(soort === 'stevig' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light)).catch(() => {}); } catch (e) {} };
const AnimCircle = Animated.createAnimatedComponent(Circle);
// getal dat optelt naar zijn nieuwe waarde
function useTeller(doel, ms = 900) {
  const [v, setV] = useState(0); const vorig = useRef(0);
  useEffect(() => {
    if (doel == null) return; const van = vorig.current, t0 = Date.now(); let raf;
    const stap = () => { const p = Math.min(1, (Date.now() - t0) / ms); const e = 1 - Math.pow(1 - p, 3); setV(Math.round(van + (doel - van) * e)); if (p < 1) raf = requestAnimationFrame(stap); else vorig.current = doel; };
    stap(); return () => cancelAnimationFrame(raf);
  }, [doel]);
  return v;
}
// kaart die zacht omhoog schuift als hij verschijnt
function Verschijn({ children, vertraging = 0 }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: 1, duration: 420, delay: vertraging, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  return <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>{children}</Animated.View>;
}
// streak: dagen op rij met je doel gehaald (vandaag telt mee als je hem al haalde)
function berekenStreak(hist, vandaag, doel) {
  const ok = new Set(hist.filter(([, n]) => n >= doel).map(([d]) => d));
  const sleutel = x => x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate();
  let n = 0; const d = new Date();
  if ((vandaag || 0) >= doel) n++;
  for (let i = 1; i < 60; i++) { const x = new Date(d); x.setDate(d.getDate() - i); if (ok.has(sleutel(x))) n++; else break; }
  return n;
}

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
function Pil({ titel, onPress, licht, klein, disabled }) {
  const sc = useRef(new Animated.Value(1)).current;
  const veer = v => Animated.spring(sc, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 12 }).start();
  return (
    <Animated.View style={{ transform: [{ scale: sc }] }}>
      <Pressable onPressIn={() => veer(0.94)} onPressOut={() => veer(1)} onPress={() => { tik(); onPress && onPress(); }} disabled={disabled} accessibilityRole="button"
        style={[st.pil, licht && st.pilLicht, klein && st.pilKlein, disabled && { opacity: 0.45 }]}>
        <Text style={[st.pilTekst, licht && { color: C.ink }, klein && { fontSize: 14 }]}>{titel}</Text>
      </Pressable>
    </Animated.View>
  );
}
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
      else if (j.test === 'rooster_ok') { tik('succes'); setMelding(`✓ Rooster opgeslagen op je BOT (${j.lessen} lessen)`); }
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
        <BotMascotte maat={64} blij={(stappen || 0) >= DOEL} slaapt={!verbonden && status.s !== 'zoeken' && status.s !== 'verbinden'} />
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
          {tab === 'vandaag' && <Vandaag stappen={stappen} hist={hist} lessen={lessen} klas={klas} verbonden={verbonden} />}
          {tab === 'week' && <Week hist={hist} stappen={stappen} />}
          {tab === 'rooster' && <Rooster lessen={lessen} setLessen={setLessen} klas={klas} verbonden={verbonden}
            setKlas={v => { setKlas(v); stuur(v ? 'KLAS AAN' : 'KLAS UIT'); }}
            opslaan={async () => { await stuur('ROOSTER BEGIN'); for (const l of lessen) await stuur('ROOSTER + ' + roosterRegel(l)); await stuur('ROOSTER OPSLAAN'); }} />}
          {tab === 'bot' && <Bot info={info} verbonden={verbonden} stuur={stuur} />}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={st.tabs}>
        {[['vandaag', 'Vandaag'], ['week', 'Week'], ['rooster', 'Rooster'], ['bot', 'BOT']].map(([k, t]) => (
          <Pressable key={k} onPress={() => { tik(); setTab(k); }} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} style={[st.tab, tab === k && st.tabAan]}>
            <Text style={[st.tabTekst, tab === k && { color: '#fff' }]}>{t}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

function Ring({ p, maat = 190, dik = 18 }) {
  const r = (maat - dik) / 2, omtrek = 2 * Math.PI * r;
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: p, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [p]);
  return (
    <Svg width={maat} height={maat} style={{ transform: [{ rotate: '-90deg' }] }}>
      <Circle cx={maat / 2} cy={maat / 2} r={r} stroke={C.blauwZacht} strokeWidth={dik} fill="none" />
      <AnimCircle cx={maat / 2} cy={maat / 2} r={r} stroke={p >= 1 ? '#FFB347' : C.blauw} strokeWidth={dik} fill="none" strokeLinecap="round"
        strokeDasharray={`${omtrek} ${omtrek}`} strokeDashoffset={a.interpolate({ inputRange: [0, 1], outputRange: [omtrek, 0] })} />
    </Svg>
  );
}
function Vandaag({ stappen, hist, lessen, klas, verbonden }) {
  const [, herteken] = useState(0);
  useEffect(() => { const t = setInterval(() => herteken(x => x + 1), 30000); return () => clearInterval(t); }, []);
  const { nu, straks, m } = lesNu(lessen);
  const p = Math.min(1, (stappen || 0) / DOEL);
  const teller = useTeller(stappen);
  const streak = berekenStreak(hist, stappen, DOEL);
  const gehaald = useRef(false);
  useEffect(() => { if (p >= 1 && !gehaald.current) { gehaald.current = true; tik('succes'); } }, [p]);
  return (
    <>
      <Verschijn>
        <Kaart style={{ alignItems: 'center', paddingVertical: 26 }}>
          <View style={{ width: 190, height: 190, alignItems: 'center', justifyContent: 'center' }}>
            <Ring p={p} />
            <View style={StyleSheet.absoluteFill}><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Voetjes maat={40} />
              <Text style={st.groot}>{stappen == null ? '–' : teller.toLocaleString('nl-BE')}</Text>
              <Text style={st.sub}>{p >= 1 ? 'doel gehaald!' : `van ${DOEL.toLocaleString('nl-BE')}`}</Text>
            </View></View>
            <Sterretjes aan={p >= 1} />
          </View>
          <Text style={[st.tekst, { marginTop: 14, textAlign: 'center' }]}>
            {stappen == null ? (verbonden ? 'laden…' : 'Verbind met je BOT om je stappen te zien') : p >= 1 ? 'Topdag! Je BOT is trots op je 🎉' : `Nog ${(DOEL - stappen).toLocaleString('nl-BE')} stappen, dat is ongeveer ${Math.max(1, Math.round((DOEL - stappen) / 100))} minuten wandelen`}
          </Text>
        </Kaart>
      </Verschijn>
      <Verschijn vertraging={90}>
        <Kaart style={st.rijKaart}>
          <Vlam maat={46} aan={streak > 0} />
          <View style={{ flex: 1 }}>
            <Text style={st.middel}>{streak} {streak === 1 ? 'dag' : 'dagen'} op rij</Text>
            <Text style={st.sub}>{streak > 0 ? 'Elke dag je doel = je vlammetje groeit' : 'Haal vandaag je doel om je streak te starten'}</Text>
          </View>
        </Kaart>
      </Verschijn>
      <Verschijn vertraging={180}>
        <Kaart>
          <View style={st.rij}>
            <View style={{ flex: 1 }}>
              <Label>School</Label>
              {lessen.length === 0 ? <Text style={st.tekst}>Nog geen rooster. Vul het in bij "Rooster".</Text> : nu ? (
                <>
                  <Text style={st.middel}>{nu.vak}</Text>
                  <Text style={st.sub}>{nu.lokaal ? `lokaal ${nu.lokaal} · ` : ''}nog {minuten(nu.tot) - m} min</Text>
                </>
              ) : <Text style={st.middel}>{straks ? 'Pauze / vrij' : 'Geen les meer vandaag'}</Text>}
            </View>
            <Rugzak maat={64} />
          </View>
          {nu ? <View style={st.balk}><View style={[st.balkVol, { width: `${100 * (m - minuten(nu.van)) / Math.max(1, minuten(nu.tot) - minuten(nu.van))}%` }]} /></View> : null}
          {straks ? <Text style={[st.tekst, { marginTop: 12 }]}>Straks: <Text style={{ fontWeight: '800' }}>{straks.vak}</Text> om {straks.van}{straks.lokaal ? ` in ${straks.lokaal}` : ''}</Text> : null}
          <View style={[st.chip, { backgroundColor: klas ? C.blauwZacht : '#EEF0F3' }]}><Text style={st.chipTekst}>{klas ? (nu ? '🤫 Klas-stand actief' : '🤫 Klas-stand aan') : 'Klas-stand uit'}</Text></View>
        </Kaart>
      </Verschijn>
    </>
  );
}

function Staaf({ hoogte, kleur, vertraging }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: hoogte, duration: 700, delay: vertraging, easing: Easing.out(Easing.back(1.2)), useNativeDriver: false }).start(); }, [hoogte]);
  return <Animated.View style={[st.staaf, { backgroundColor: kleur, height: a.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} />;
}
function Week({ hist, stappen }) {
  const dagen = useMemo(() => {
    const lijst = hist.map(([d, s]) => ({ d: datumVan(d), s })).sort((a, b) => a.d - b.d).slice(-13);
    lijst.push({ d: new Date(), s: stappen || 0, vandaag: true });
    return lijst;
  }, [hist, stappen]);
  const max = Math.max(DOEL, ...dagen.map(x => x.s));
  const gem = useTeller(dagen.length ? Math.round(dagen.reduce((a, b) => a + b.s, 0) / dagen.length) : 0);
  const beste = dagen.reduce((a, b) => (b.s > a.s ? b : a), { s: 0, d: new Date() });
  const streak = berekenStreak(hist, stappen, DOEL);
  return (
    <>
      <Verschijn>
        <Kaart>
          <Label>Laatste {dagen.length} dagen</Label>
          <View style={st.grafiek}>
            <View pointerEvents="none" style={[st.doelLijn, { bottom: `${(100 * DOEL) / max}%` }]} />
            {dagen.map((x, i) => (
              <View key={i} style={st.kolom}>
                <View style={{ flex: 1, width: '100%', justifyContent: 'flex-end' }}>
                  <Staaf hoogte={Math.max(2, (100 * x.s) / max)} vertraging={i * 45} kleur={x.vandaag ? C.ink : x.s >= DOEL ? C.blauw : '#A9C3F2'} />
                </View>
                <Text style={[st.as, x.vandaag && { color: C.ink, fontWeight: '800' }]}>{['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'][x.d.getDay()]}</Text>
              </View>
            ))}
          </View>
          <Text style={st.sub}>gemiddeld {gem.toLocaleString('nl-BE')} per dag · streepjes = doel</Text>
        </Kaart>
      </Verschijn>
      <Verschijn vertraging={100}>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Kaart style={[st.mini]}><Trofee maat={48} /><Text style={st.middel}>{beste.s.toLocaleString('nl-BE')}</Text><Text style={st.sub}>beste dag</Text></Kaart>
          <Kaart style={[st.mini]}><Vlam maat={48} aan={streak > 0} /><Text style={st.middel}>{streak}</Text><Text style={st.sub}>{streak === 1 ? 'dag op rij' : 'dagen op rij'}</Text></Kaart>
        </View>
      </Verschijn>
      {hist.length === 0 && <Kaart><Text style={st.tekst}>Je geschiedenis begint vanaf vandaag: elke nacht om 0:00 bewaart je BOT de stappen van die dag (30 dagen).</Text></Kaart>}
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
          <Pressable key={d} onPress={() => { tik(); setDag(i + 1); }} accessibilityRole="tab" accessibilityState={{ selected: dag === i + 1 }} style={[st.dag, dag === i + 1 && st.dagAan]}>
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
        <View style={[st.rij, { marginBottom: 6 }]}><View style={{ flex: 1 }}><Label>Les toevoegen ({DAGEN[dag - 1]})</Label></View><Kalender maat={44} /></View>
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
      <Kaart style={{ alignItems: 'center', backgroundColor: C.blauwZacht }}>
        <BotMascotte maat={130} blij={!!info?.kalibratie} />
        <Text style={[st.middel, { marginTop: 8 }]}>{info?.naam || 'STORM-BOT'}</Text>
        <Text style={st.sub}>{verbonden ? 'is verbonden en voelt zich goed' : 'wacht op je…'}</Text>
      </Kaart>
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
        <View style={[st.rij, { marginBottom: 6 }]}><View style={{ flex: 1 }}><Label>Doen</Label></View><Moersleutel maat={40} /></View>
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
  kop: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingTop: 14, paddingBottom: 4, gap: 12 },
  titel: { fontSize: 28, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  sub: { fontSize: 14, color: C.zacht, marginTop: 4 },
  inhoud: { padding: 16, gap: 14, paddingBottom: 30 },
  kaart: { backgroundColor: C.kaart, borderRadius: 28, padding: 20 },
  label: { fontSize: 13, fontWeight: '800', color: C.zacht, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  groot: { fontSize: 40, fontWeight: '800', color: C.ink, letterSpacing: -1.5 },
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
  rijKaart: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  mini: { flex: 1, alignItems: 'center', gap: 2 },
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
