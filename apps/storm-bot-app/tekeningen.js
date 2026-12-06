// Line-art tekeningen + de levende BOT-mascotte.
import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing } from 'react-native';
import Svg, { Path, Circle, Rect, G, Line, Ellipse } from 'react-native-svg';

export const INK = '#0E1B2B';
const BLAUW = '#BFD4FA', GEEL = '#FFE08A', ROZE = '#FFC9D6', GROEN = '#BFEBD0';
const s = { stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };

// ---------- de BOT: knippert, kijkt rond, blij bij een doel ----------
export function BotMascotte({ maat = 120, blij = false, slaapt = false }) {
  const knip = useRef(new Animated.Value(1)).current;
  const kijk = useRef(new Animated.Value(0)).current;
  const zweef = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let leeft = true;
    const knipper = () => {
      if (!leeft) return;
      Animated.sequence([
        Animated.timing(knip, { toValue: 0.1, duration: 90, useNativeDriver: true }),
        Animated.timing(knip, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]).start(() => setTimeout(knipper, 1800 + Math.random() * 2600));
    };
    const rondkijk = () => {
      if (!leeft) return;
      Animated.timing(kijk, { toValue: Math.random() * 2 - 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true })
        .start(() => setTimeout(rondkijk, 1200 + Math.random() * 2500));
    };
    knipper(); rondkijk();
    Animated.loop(Animated.sequence([
      Animated.timing(zweef, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(zweef, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])).start();
    return () => { leeft = false; };
  }, []);
  const w = maat, h = maat * 0.8, oog = maat * 0.13;
  const ty = zweef.interpolate({ inputRange: [0, 1], outputRange: [0, -maat * 0.05] });
  const tx = kijk.interpolate({ inputRange: [-1, 1], outputRange: [-maat * 0.07, maat * 0.07] });
  return (
    <Animated.View style={{ width: w, height: h + maat * 0.22, alignItems: 'center', transform: [{ translateY: ty }] }} accessibilityLabel="BOT">
      <View style={{ width: maat * 0.12, height: maat * 0.12, borderRadius: maat, borderWidth: 3, borderColor: INK, marginBottom: -2 }} />
      <View style={{ width: maat * 0.16, height: maat * 0.09, backgroundColor: '#5B8DEF', borderTopLeftRadius: 6, borderTopRightRadius: 6, borderWidth: 3, borderColor: INK, borderBottomWidth: 0 }} />
      <View style={{ width: w, height: h, borderRadius: maat * 0.24, backgroundColor: '#5B8DEF', borderWidth: 3, borderColor: INK, padding: maat * 0.1 }}>
        <View style={{ flex: 1, borderRadius: maat * 0.14, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: maat * 0.12 }}>
          {[0, 1].map(i => blij ? (
            <Svg key={i} width={oog * 1.4} height={oog} viewBox="0 0 28 20"><Path d="M3 17 Q14 0 25 17" stroke="#EAF2FB" strokeWidth={5} fill="none" strokeLinecap="round" /></Svg>
          ) : slaapt ? (
            <View key={i} style={{ width: oog * 1.2, height: 5, borderRadius: 3, backgroundColor: '#EAF2FB' }} />
          ) : (
            <Animated.View key={i} style={{ width: oog, height: oog * 1.7, borderRadius: oog, backgroundColor: '#EAF2FB', transform: [{ translateX: tx }, { scaleY: knip }] }} />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

// ---------- kleine line-art tekeningen ----------
export const Voetjes = ({ maat = 70 }) => (
  <Svg width={maat} height={maat} viewBox="0 0 70 70">
    <G {...s} fill={BLAUW}>
      <Ellipse cx="22" cy="44" rx="9" ry="14" transform="rotate(-12 22 44)" />
      <Ellipse cx="46" cy="24" rx="9" ry="14" transform="rotate(12 46 24)" />
    </G>
    <G {...s} fill="#fff">
      {[[13, 24], [18, 21], [24, 21], [29, 24]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r="2.6" />)}
      {[[38, 5], [43, 3], [49, 4], [54, 7]].map(([x, y], i) => <Circle key={'b' + i} cx={x} cy={y} r="2.6" />)}
    </G>
  </Svg>
);
export const Rugzak = ({ maat = 70 }) => (
  <Svg width={maat} height={maat} viewBox="0 0 70 70">
    <G {...s}>
      <Path d="M26 14 Q35 4 44 14" fill="none" />
      <Rect x="14" y="14" width="42" height="48" rx="14" fill={GEEL} />
      <Rect x="22" y="38" width="26" height="16" rx="5" fill="#fff" />
      <Line x1="22" y1="46" x2="48" y2="46" />
      <Line x1="35" y1="24" x2="35" y2="30" />
    </G>
  </Svg>
);
export const Vlam = ({ maat = 34, aan = true }) => (
  <Svg width={maat} height={maat} viewBox="0 0 40 40">
    <G {...s}>
      <Path d="M20 37 C9 37 6 28 9 21 C11 17 14 16 14 11 C19 14 21 18 20 22 C23 19 24 15 23 10 C30 15 34 22 32 29 C30 34 25 37 20 37 Z" fill={aan ? '#FFB347' : '#E3E8EF'} />
      <Path d="M20 33 C16 33 15 29 17 26 C18 28 20 28 21 25 C24 27 25 33 20 33 Z" fill={aan ? GEEL : '#fff'} />
    </G>
  </Svg>
);
export const Kalender = ({ maat = 64 }) => (
  <Svg width={maat} height={maat} viewBox="0 0 64 64">
    <G {...s}>
      <Rect x="8" y="12" width="48" height="44" rx="10" fill="#fff" />
      <Path d="M8 26 H56" /><Rect x="8" y="12" width="48" height="14" rx="10" fill={ROZE} />
      <Line x1="20" y1="6" x2="20" y2="16" /><Line x1="44" y1="6" x2="44" y2="16" />
      {[[18, 36], [30, 36], [42, 36], [18, 46], [30, 46]].map(([x, y], i) => <Rect key={i} x={x - 3} y={y - 3} width="7" height="6" rx="2" fill={i === 1 ? BLAUW : '#fff'} />)}
    </G>
  </Svg>
);
export const Trofee = ({ maat = 64 }) => (
  <Svg width={maat} height={maat} viewBox="0 0 64 64">
    <G {...s}>
      <Path d="M20 10 H44 V24 C44 32 39 38 32 38 C25 38 20 32 20 24 Z" fill={GEEL} />
      <Path d="M20 15 H11 C11 24 15 28 21 28" fill="none" /><Path d="M44 15 H53 C53 24 49 28 43 28" fill="none" />
      <Line x1="32" y1="38" x2="32" y2="47" /><Rect x="21" y="47" width="22" height="9" rx="3" fill={GROEN} />
    </G>
  </Svg>
);
export const Moersleutel = ({ maat = 60 }) => (
  <Svg width={maat} height={maat} viewBox="0 0 60 60">
    <G {...s}>
      <Circle cx="30" cy="30" r="22" fill={GROEN} />
      <Path d="M22 40 L34 28 M36 18 a7 7 0 1 0 6 6 l-4 -1 -1 -4 Z" fill="#fff" />
    </G>
  </Svg>
);
// sterretjes die even oplichten (bv. bij doel gehaald)
export function Sterretjes({ aan }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (aan) Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: true }), Animated.timing(a, { toValue: 0.3, duration: 700, useNativeDriver: true })])).start(); }, [aan]);
  if (!aan) return null;
  const ster = (x, y, m) => (
    <Animated.View key={x + '' + y} style={{ position: 'absolute', left: x, top: y, opacity: a, transform: [{ scale: a }] }}>
      <Svg width={m} height={m} viewBox="0 0 20 20"><Path d="M10 1 L12 8 L19 10 L12 12 L10 19 L8 12 L1 10 L8 8 Z" fill="#FFB347" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" /></Svg>
    </Animated.View>
  );
  return <View pointerEvents="none" style={{ position: 'absolute', inset: 0 }}>{ster(4, 10, 18)}{ster(96, 0, 14)}{ster(104, 60, 20)}</View>;
}
