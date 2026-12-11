import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Svg, { Polyline, Polygon, Circle as SvgCircle, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AURA } from '@/constants/theme';

const HEATMAP_STATES = ['Focus', 'Calm', 'Stress', 'Joy', 'Anxiety'];
const HEATMAP_COLORS = ['#c9a96e', '#6eb5c9', '#9b72cf', '#72cf9b', '#cf6868'];
const HEATMAP_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const HEATMAP_DATA = [
  [0.8, 0.4, 0.7, 0.6, 0.9, 0.3, 0.2],
  [0.9, 0.95, 0.6, 0.8, 0.5, 0.9, 0.85],
  [0.2, 0.5, 0.7, 0.4, 0.6, 0.1, 0.1],
  [0.6, 0.7, 0.4, 0.5, 0.8, 0.9, 0.7],
  [0.1, 0.2, 0.5, 0.3, 0.4, 0.05, 0.05],
];

const HRV_VALS = [58, 62, 55, 68, 72, 65, 74, 78, 70, 68, 75, 80, 72, 68];

function HRVChart({ width }: { width: number }) {
  const W = width;
  const H = 80;
  const pad = 10;
  const min = Math.min(...HRV_VALS) - 5;
  const max = Math.max(...HRV_VALS) + 5;

  const pts = HRV_VALS.map((v, i) => ({
    x: pad + (i / (HRV_VALS.length - 1)) * (W - pad * 2),
    y: H - pad - ((v - min) / (max - min)) * (H - pad * 2),
  }));

  const polyPts = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const last = pts[pts.length - 1];
  const first = pts[0];
  const fillPts = `${polyPts} ${last.x},${H} ${first.x},${H}`;

  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <LinearGradient id="hrvGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={AURA.amber} stopOpacity={0.3} />
          <Stop offset="100%" stopColor={AURA.amber} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Polygon points={fillPts} fill="url(#hrvGrad)" />
      <Polyline
        points={polyPts}
        fill="none"
        stroke={AURA.amber}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <SvgCircle cx={last.x} cy={last.y} r={3} fill={AURA.amber} />
      <SvgText
        x={last.x}
        y={last.y - 8}
        textAnchor="middle"
        fill={AURA.amber}
        fontSize={10}
        fontFamily="DMSans_400Regular"
      >
        68ms
      </SvgText>
    </Svg>
  );
}

export default function InsightsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Weekly patterns</Text>
        <Text style={styles.sectionAction}>30 days</Text>
      </View>

      {/* Heatmap */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Emotional heatmap — this week</Text>
        <View style={styles.heatmapGrid}>
          {/* Day headers */}
          <View style={styles.heatmapLabelCell} />
          {HEATMAP_DAYS.map((d, i) => (
            <Text key={i} style={styles.heatmapDayLabel}>{d}</Text>
          ))}
          {/* Rows */}
          {HEATMAP_STATES.map((state, si) => (
            <React.Fragment key={state}>
              <Text style={styles.heatmapRowLabel}>{state}</Text>
              {HEATMAP_DATA[si].map((v, di) => (
                <View
                  key={di}
                  style={[
                    styles.heatmapCell,
                    {
                      backgroundColor: HEATMAP_COLORS[si],
                      opacity: 0.1 + v * 0.8,
                    },
                  ]}
                />
              ))}
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* HRV Trend */}
      <View style={[styles.card, { marginTop: 12 }]}>
        <Text style={styles.cardLabel}>HRV trend — 14 days</Text>
        <View style={{ width: '100%' }}>
          <HRVChart width={320} />
        </View>
      </View>

      {/* Pattern: Morning calm */}
      <View style={[styles.patternCard, { marginTop: 12 }]}>
        <View style={styles.patternIconRow}>
          <View style={[styles.patternIcon, { backgroundColor: '#0a1508' }]}>
            <Text style={{ fontSize: 14 }}>🌱</Text>
          </View>
          <Text style={styles.patternName}>Morning calm streak</Text>
        </View>
        <Text style={styles.patternBody}>
          You&apos;ve been in Arctic (Calm) every morning this week between 7–9am —
          aligning with your highest HRV. Protecting this window could be your
          most valuable habit.
        </Text>
        <View style={[styles.chip, { backgroundColor: AURA.amberBg, borderColor: AURA.amberBorder }]}>
          <Text style={[styles.chipText, { color: AURA.amber }]}>5 day streak</Text>
        </View>
      </View>

      {/* Pattern: Stress trigger */}
      <View style={[styles.patternCard, { marginTop: 12 }]}>
        <View style={styles.patternIconRow}>
          <View style={[styles.patternIcon, { backgroundColor: '#1a0a08' }]}>
            <Text style={{ fontSize: 14 }}>⚡</Text>
          </View>
          <Text style={styles.patternName}>Stress trigger detected</Text>
        </View>
        <Text style={styles.patternBody}>
          Violet (Stress) appears reliably Tue/Thu afternoons — likely
          meeting-heavy hours. HRV drops an average of 24ms during these windows.
        </Text>
        <View style={[styles.chip, { backgroundColor: '#1a0808', borderColor: 'rgba(207,104,104,0.3)' }]}>
          <Text style={[styles.chipText, { color: AURA.ember }]}>Pattern detected</Text>
        </View>
      </View>

      {/* Locked: AI emotional memory */}
      <View style={styles.lockedCard}>
        <Text style={styles.lockedTitle}>◎ AI emotional memory</Text>
        <Text style={styles.lockedMsg}>
          Your ring learns your baselines and warns you before burnout — 72 hours
          in advance based on HRV trajectory.
        </Text>
        <View style={styles.lockedBtn}>
          <Text style={styles.lockedBtnText}>Unlock with Noir →</Text>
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
  sectionHeader: {
    paddingHorizontal: 24,
    paddingTop: 20,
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
  card: {
    marginHorizontal: 16,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 16,
    padding: 16,
  },
  cardLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: AURA.muted,
    marginBottom: 12,
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  heatmapLabelCell: {
    width: 44,
  },
  heatmapDayLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    color: AURA.muted2,
    paddingBottom: 4,
  },
  heatmapRowLabel: {
    width: 44,
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    color: AURA.muted,
    alignSelf: 'center',
  },
  heatmapCell: {
    flex: 1,
    height: 26,
    borderRadius: 4,
  },
  patternCard: {
    marginHorizontal: 16,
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
  lockedCard: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  lockedTitle: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: AURA.white,
    marginBottom: 6,
  },
  lockedMsg: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 10,
  },
  lockedBtn: {
    borderWidth: 0.5,
    borderColor: AURA.amber,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 3,
  },
  lockedBtnText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: AURA.amber,
  },
});
