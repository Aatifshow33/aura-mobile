import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAura } from '@/context/aura-context';
import { AuraRing } from '@/components/aura-ring';
import { STATES } from '@/constants/states';
import { AURA } from '@/constants/theme';

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const ARC_DATA = [
  {c:'#6eb5c9',h:60},{c:'#6eb5c9',h:70},{c:'#72cf9b',h:55},{c:'#72cf9b',h:50},
  {c:'#c9a96e',h:80},{c:'#c9a96e',h:90},{c:'#c9a96e',h:85},{c:'#9b72cf',h:40},
  {c:'#9b72cf',h:35},{c:'#c9a96e',h:65},{c:'#c9a96e',h:75},{c:'#c9a96e',h:88},
  {c:'#c9a96e',h:92},{c:'#c9a96e',h:95},{c:'#c9a96e',h:88},{c:'#c9a96e',h:82},
  {c:'#cf6868',h:50},{c:'#cf6868',h:45},{c:'#9b72cf',h:55},{c:'#c9a96e',h:70},
  {c:'#c9a96e',h:75},{c:'#c9a96e',h:80},{c:'#c9a96e',h:85},{c:'#c9a96e',h:90},
];

const TIMELINE_ITEMS = [
  { state: STATES[1], dur: '1h 12min', time: '7:14am' },
  { state: STATES[4], dur: '28min', time: '8:40am' },
  { state: STATES[0], dur: '38min · Active', time: 'Now' },
];

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { currentState, currentStateIdx, setStateIdx, liveHRV } = useAura();

  const now = useMemo(() => new Date(), []);
  const dateStr = `${DAYS[now.getDay()]} · ${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const hrvColor =
    liveHRV < 50 ? AURA.ember : liveHRV > 80 ? AURA.sage : AURA.white;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.date}>{dateStr}</Text>
      </View>

      {/* Current State Card */}
      <View style={styles.card}>
        {/* Glow background */}
        <View
          style={[
            styles.cardGlow,
            { backgroundColor: currentState.color, opacity: 0.12 },
          ]}
        />
        <Text style={styles.cardLabel}>Simulated ring state</Text>
        <View style={styles.stateRow}>
          <AuraRing state={currentState} size={68} ledCount={16} />
          <View style={styles.stateInfo}>
            <Text style={[styles.stateName, { color: currentState.color }]}>
              {currentState.name}
            </Text>
            <Text style={styles.stateWord}>{currentState.word}</Text>
            <Text style={styles.stateSince}>Active for 38 minutes</Text>
          </View>
        </View>
        {/* Biometrics grid */}
        <View style={styles.bioGrid}>
          <View style={styles.bioCell}>
            <Text style={[styles.bioVal, { color: hrvColor }]}>{liveHRV}</Text>
            <Text style={styles.bioUnit}>HRV ms</Text>
          </View>
          <View style={styles.bioCell}>
            <Text style={styles.bioVal}>{currentState.spo2}</Text>
            <Text style={styles.bioUnit}>SpO₂</Text>
          </View>
          <View style={styles.bioCell}>
            <Text style={styles.bioVal}>{currentState.eda}</Text>
            <Text style={styles.bioUnit}>EDA μS</Text>
          </View>
          <View style={styles.bioCell}>
            <Text style={styles.bioVal}>{currentState.temp}</Text>
            <Text style={styles.bioUnit}>Skin °C</Text>
          </View>
        </View>
      </View>

      {/* State Strip */}
      <View style={styles.stateStrip}>
        {STATES.map((s, i) => (
          <TouchableOpacity
            key={s.id}
            style={[
              styles.statePill,
              i < STATES.length - 1 && styles.statePillBorder,
              i === currentStateIdx && styles.statePillActive,
            ]}
            onPress={() => setStateIdx(i)}
            activeOpacity={0.7}
          >
            <View style={[styles.pillDot, { backgroundColor: s.color }]} />
            <Text style={styles.pillName}>{s.word}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Today's Emotional Arc */}
      <View style={styles.arcCard}>
        <Text style={styles.arcTitle}>Today&apos;s emotional arc</Text>
        <View style={styles.arcBars}>
          {ARC_DATA.map((d, i) => (
            <View
              key={i}
              style={[
                styles.arcBar,
                {
                  height: `${d.h}%`,
                  backgroundColor: d.c + '40',
                  borderTopWidth: 1.5,
                  borderTopColor: d.c,
                },
              ]}
            />
          ))}
        </View>
        <View style={styles.arcLabels}>
          {['6am', '12pm', '6pm', 'Now'].map((l) => (
            <Text key={l} style={styles.arcLabel}>{l}</Text>
          ))}
        </View>
      </View>

      {/* Timeline */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>State timeline</Text>
        <Text style={styles.sectionAction}>View all</Text>
      </View>
      <View style={styles.timeline}>
        {TIMELINE_ITEMS.map((item, i) => (
          <View key={i} style={styles.tlItem}>
            <View style={styles.tlDotCol}>
              <View style={[styles.tlDot, { backgroundColor: item.state.color }]} />
              {i < TIMELINE_ITEMS.length - 1 && <View style={styles.tlLine} />}
            </View>
            <View style={styles.tlContent}>
              <Text style={[styles.tlState, { color: item.state.color }]}>
                {item.state.name} · {item.state.word}
              </Text>
              <Text style={styles.tlSub}>
                HRV {item.state.hrv}ms · EDA {item.state.eda}μS
              </Text>
              <Text style={styles.tlTime}>
                {item.time} · {item.dur}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Daily Insight */}
      <View style={styles.patternCard}>
        <View style={styles.patternIconRow}>
          <View style={[styles.patternIcon, { backgroundColor: AURA.amberBg }]}>
            <Text style={{ color: AURA.amber, fontSize: 14 }}>✦</Text>
          </View>
          <Text style={styles.patternName}>Daily insight</Text>
        </View>
        <Text style={styles.patternBody}>
          Your HRV peaked this morning during your focus window — 18% above your
          30-day baseline. Anxiety patterns typically emerge between 2–4pm. Block
          deep work before noon.
        </Text>
        <View style={[styles.chip, { backgroundColor: AURA.amberBg, borderColor: AURA.amberBorder }]}>
          <Text style={[styles.chipText, { color: AURA.amber }]}>Personalized</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AURA.bg,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 4,
  },
  greeting: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 26,
    color: AURA.white,
    marginBottom: 2,
  },
  date: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: AURA.muted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  card: {
    margin: 16,
    marginTop: 16,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 20,
    padding: 18,
    overflow: 'hidden',
  },
  cardGlow: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  cardLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 4,
    textTransform: 'uppercase',
    color: AURA.muted,
    marginBottom: 12,
  },
  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  stateInfo: {
    flex: 1,
  },
  stateName: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 28,
    lineHeight: 28,
  },
  stateWord: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: AURA.muted,
    marginTop: 4,
  },
  stateSince: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: AURA.muted2,
    marginTop: 6,
  },
  bioGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  bioCell: {
    flex: 1,
    backgroundColor: AURA.bg3,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  bioVal: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 17,
    color: AURA.white,
    lineHeight: 17,
  },
  bioUnit: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: AURA.muted,
    marginTop: 2,
  },
  stateStrip: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: AURA.bg2,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: AURA.border,
  },
  statePill: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 2,
    alignItems: 'center',
  },
  statePillBorder: {
    borderRightWidth: 0.5,
    borderRightColor: '#111',
  },
  statePillActive: {
    backgroundColor: AURA.bg4,
  },
  pillDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginBottom: 4,
  },
  pillName: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 8,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  arcCard: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 16,
    padding: 16,
  },
  arcTitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: AURA.muted,
    marginBottom: 12,
  },
  arcBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 44,
    gap: 2,
  },
  arcBar: {
    flex: 1,
    borderRadius: 2,
    minHeight: 3,
  },
  arcLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  arcLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    color: AURA.muted2,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 3.5,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  sectionAction: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: AURA.amber,
  },
  timeline: {
    paddingHorizontal: 16,
  },
  tlItem: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  tlDotCol: {
    alignItems: 'center',
    paddingTop: 4,
  },
  tlDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  tlLine: {
    width: 1,
    flex: 1,
    backgroundColor: AURA.border,
    marginTop: 4,
    minHeight: 20,
  },
  tlContent: {
    flex: 1,
    backgroundColor: AURA.bg2,
    borderRadius: 10,
    padding: 10,
    paddingHorizontal: 12,
    borderWidth: 0.5,
    borderColor: AURA.bg4,
  },
  tlState: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
  },
  tlSub: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: AURA.muted,
    marginTop: 2,
  },
  tlTime: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    color: AURA.muted2,
    marginTop: 1,
  },
  patternCard: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 16,
    padding: 16,
  },
  patternIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  patternIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patternName: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: AURA.white,
  },
  patternBody: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
    lineHeight: 21,
    marginBottom: 8,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
    borderWidth: 0.5,
  },
  chipText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
