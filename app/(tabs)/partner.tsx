import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAura } from '@/context/aura-context';
import { AuraRing } from '@/components/aura-ring';
import { STATES } from '@/constants/states';
import { AURA } from '@/constants/theme';

const PARTNER_STATE = STATES[1]; // Mina is Arctic / Calm

const SYNC_EVENTS = [
  { color: STATES[4].color, time: '6:45pm', note: 'Shared joy · Dinner together · 58 min' },
  { color: STATES[0].color, time: '2:10pm', note: 'Divergence · You: Focus, Mina: Calm' },
  { color: STATES[2].color, time: '11:30am', note: 'Mirrored stress · Back-to-back calls' },
  { color: STATES[1].color, time: '7:20am', note: 'Morning sync · Both Calm for 41 min' },
];

function BlinkDot({ color }: { color: string }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.3, duration: 1000, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return (
    <Animated.View
      style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color, opacity }}
    />
  );
}

function ResonanceBar({ value }: { value: number }) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: value,
      duration: 1500,
      useNativeDriver: false,
    }).start();
  }, [value, widthAnim]);
  return (
    <View style={resStyles.outer}>
      <Animated.View
        style={[
          resStyles.inner,
          {
            width: widthAnim.interpolate({
              inputRange: [0, 100],
              outputRange: ['0%', '100%'],
            }),
          },
        ]}
      />
    </View>
  );
}

const resStyles = StyleSheet.create({
  outer: { height: 6, backgroundColor: AURA.bg4, borderRadius: 3, overflow: 'hidden' },
  inner: { height: '100%', borderRadius: 3, backgroundColor: AURA.amber },
});

export default function PartnerScreen() {
  const insets = useSafeAreaInsets();
  const { currentState, liveHRV } = useAura();

  const [resonance, setResonance] = useState(74);
  const [warmthSent, setWarmthSent] = useState(false);
  const [checkSent, setCheckSent] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setResonance(Math.round(74 + Math.sin(Date.now() / 9000) * 8));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleWarmth = () => {
    setWarmthSent(true);
    setTimeout(() => setWarmthSent(false), 2000);
  };

  const handleCheck = () => {
    setCheckSent(true);
    setTimeout(() => setCheckSent(false), 2000);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>Partner</Text>
        <Text style={styles.subheading}>Shared emotional states</Text>
      </View>

      {/* Dual ring canvas */}
      <View style={styles.canvasRow}>
        <View style={styles.ringWrap}>
          <AuraRing state={currentState} size={80} ledCount={12} />
          <Text style={styles.ringLabel}>You</Text>
        </View>

        <View style={styles.syncCenter}>
          <View style={styles.syncBadge}>
            <BlinkDot color={AURA.arctic} />
            <Text style={styles.syncBadgeText}>Live sync</Text>
          </View>
          <View style={styles.syncLine} />
        </View>

        <View style={styles.ringWrap}>
          <AuraRing state={PARTNER_STATE} size={80} ledCount={12} />
          <Text style={styles.ringLabel}>Mina</Text>
        </View>
      </View>

      {/* Partner state card */}
      <View style={styles.card}>
        <View style={styles.cardTopRow}>
          <View style={styles.partnerPill}>
            <BlinkDot color={AURA.arctic} />
            <Text style={styles.partnerPillText}>Mina · Arctic #2,041</Text>
          </View>
          <View style={[styles.tag, { backgroundColor: AURA.arcticBg, borderColor: AURA.arcticBorder }]}>
            <Text style={[styles.tagText, { color: AURA.arctic }]}>Connected</Text>
          </View>
        </View>

        <View style={styles.statesRow}>
          <View>
            <Text style={styles.stateRowLabel}>Her state now</Text>
            <Text style={[styles.stateName, { color: AURA.arctic }]}>Arctic · Calm</Text>
            <Text style={styles.stateBio}>HRV 88ms · EDA 0.2μS</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.stateRowLabel}>Your state</Text>
            <Text style={[styles.stateName, { color: currentState.color }]}>
              {currentState.name} · {currentState.word}
            </Text>
            <Text style={styles.stateBio}>HRV {liveHRV}ms · EDA {currentState.eda}μS</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, warmthSent && { borderColor: AURA.amber }]}
            onPress={handleWarmth}
            activeOpacity={0.75}
          >
            <Text style={[styles.actionBtnText, warmthSent && { color: AURA.amber }]}>
              {warmthSent ? '💛 Sent!' : '💛 Send warmth'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, checkSent && { borderColor: AURA.sage }]}
            onPress={handleCheck}
            activeOpacity={0.75}
          >
            <Text style={[styles.actionBtnText, checkSent && { color: AURA.sage }]}>
              {checkSent ? '✓ Sent' : '✦ Check in'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnPrimary]}
            activeOpacity={0.75}
          >
            <Text style={[styles.actionBtnText, { color: AURA.arctic }]}>◎ Share state</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Resonance score */}
      <View style={[styles.card, { marginTop: 12 }]}>
        <Text style={styles.cardLabel}>Emotional resonance today</Text>
        <View style={styles.resonanceRow}>
          <Text style={styles.resonancePct}>{resonance}%</Text>
          <Text style={styles.resonanceDesc}>in sync · above your 30-day avg of 61%</Text>
        </View>
        <ResonanceBar value={resonance} />
      </View>

      {/* Sync timeline */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today&apos;s sync moments</Text>
        <Text style={styles.sectionAction}>All time</Text>
      </View>

      <View style={styles.syncTimeline}>
        {SYNC_EVENTS.map((e, i) => (
          <View
            key={i}
            style={[styles.syncItem, i < SYNC_EVENTS.length - 1 && styles.syncItemBorder]}
          >
            <View style={[styles.syncDot, { backgroundColor: e.color }]} />
            <Text style={styles.syncNote}>{e.note}</Text>
            <Text style={styles.syncTime}>{e.time}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AURA.bg },
  header: { paddingHorizontal: 24, paddingBottom: 4 },
  heading: { fontFamily: 'CormorantGaramond_300Light', fontSize: 26, color: AURA.white, marginBottom: 2 },
  subheading: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: AURA.muted, letterSpacing: 1 },
  canvasRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    marginBottom: 8,
    paddingHorizontal: 24,
  },
  ringWrap: { alignItems: 'center', gap: 6 },
  ringLabel: { fontFamily: 'DMSans_400Regular', fontSize: 9, letterSpacing: 2.5, textTransform: 'uppercase', color: AURA.muted },
  syncCenter: { flex: 1, alignItems: 'center', gap: 6 },
  syncBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: AURA.bg3, borderWidth: 0.5, borderColor: AURA.border,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
  },
  syncBadgeText: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: AURA.muted },
  syncLine: { width: '80%', height: 1, backgroundColor: AURA.amber, opacity: 0.4 },
  card: {
    marginHorizontal: 16, backgroundColor: AURA.bg2,
    borderWidth: 0.5, borderColor: AURA.border, borderRadius: 16, padding: 16,
  },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  partnerPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: AURA.arcticBg, borderWidth: 0.5, borderColor: AURA.arctic,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
  },
  partnerPillText: { fontFamily: 'DMSans_400Regular', fontSize: 10, letterSpacing: 1, color: AURA.arctic },
  tag: { borderWidth: 0.5, borderRadius: 3, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontFamily: 'DMSans_400Regular', fontSize: 8, letterSpacing: 2, textTransform: 'uppercase' },
  statesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 },
  stateRowLabel: { fontFamily: 'DMSans_400Regular', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: AURA.muted, marginBottom: 4 },
  stateName: { fontFamily: 'CormorantGaramond_300Light', fontSize: 22 },
  stateBio: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: AURA.muted2, marginTop: 3 },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1, backgroundColor: AURA.bg3, borderWidth: 0.5, borderColor: AURA.border,
    borderRadius: 6, paddingVertical: 8, alignItems: 'center',
  },
  actionBtnPrimary: { backgroundColor: AURA.arcticBg, borderColor: AURA.arctic },
  actionBtnText: { fontFamily: 'DMSans_400Regular', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: AURA.muted },
  cardLabel: { fontFamily: 'DMSans_400Regular', fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: AURA.muted, marginBottom: 10 },
  resonanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 8 },
  resonancePct: { fontFamily: 'CormorantGaramond_300Light', fontSize: 24, color: AURA.white },
  resonanceDesc: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: AURA.muted, flex: 1 },
  sectionHeader: {
    paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  sectionTitle: { fontFamily: 'DMSans_400Regular', fontSize: 9, letterSpacing: 3.5, textTransform: 'uppercase', color: AURA.muted },
  sectionAction: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: AURA.amber },
  syncTimeline: { paddingHorizontal: 16 },
  syncItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  syncItemBorder: { borderBottomWidth: 0.5, borderBottomColor: '#111' },
  syncDot: { width: 8, height: 8, borderRadius: 4 },
  syncNote: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: AURA.muted, flex: 1 },
  syncTime: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: AURA.muted2 },
});
