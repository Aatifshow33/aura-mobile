import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAura } from '@/context/aura-context';
import { AURA } from '@/constants/theme';

interface Protocol {
  id: string;
  name: string;
  desc: string;
  ratio: string;
  phases: string[];
  times: number[];
  instruct: string[];
}

const PROTOCOLS: Protocol[] = [
  {
    id: '478',
    name: '4-7-8 Method',
    desc: 'Parasympathetic activation. Best for post-stress recovery.',
    ratio: '4 · 7 · 8 sec',
    phases: ['Inhale', 'Hold', 'Exhale'],
    times: [4, 7, 8],
    instruct: ['Through the nose', 'Hold still', 'Through the mouth'],
  },
  {
    id: 'box',
    name: 'Box Breathing',
    desc: 'Navy SEAL technique. Resets under pressure.',
    ratio: '4 · 4 · 4 · 4 sec',
    phases: ['Inhale', 'Hold', 'Exhale', 'Hold'],
    times: [4, 4, 4, 4],
    instruct: ['Through nose', 'Still', 'Out mouth', 'Rest'],
  },
  {
    id: 'hrv',
    name: 'HRV Coherence',
    desc: 'Resonance breathing. Adapts to your heart rate.',
    ratio: '5.5 · 5.5 sec',
    phases: ['Inhale', 'Exhale'],
    times: [5.5, 5.5],
    instruct: ['Nose', 'Mouth'],
  },
  {
    id: 'wim',
    name: 'Deep Reset',
    desc: 'Extended exhale. For anxiety + Ember states.',
    ratio: '4 · 2 · 8 sec',
    phases: ['Inhale', 'Hold', 'Exhale'],
    times: [4, 2, 8],
    instruct: ['Deep breath', 'Hold', 'Slow release'],
  },
];

export default function BreatheScreen() {
  const insets = useSafeAreaInsets();
  const { liveHRV, liveCoherence } = useAura();

  const [activeProto, setActiveProto] = useState(PROTOCOLS[0]);
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [count, setCount] = useState(4);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim2 = useRef(new Animated.Value(1)).current;

  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const runningRef = useRef(false);

  // Idle pulse animation
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const pulse2 = Animated.loop(
      Animated.sequence([
        Animated.delay(500),
        Animated.timing(pulseAnim2, { toValue: 1.06, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulseAnim2, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    pulse.start();
    pulse2.start();
    return () => { pulse.stop(); pulse2.stop(); };
  }, [pulseAnim, pulseAnim2]);

  const stopSession = useCallback(() => {
    runningRef.current = false;
    setRunning(false);
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    if (countTimerRef.current) clearInterval(countTimerRef.current);
    setPhaseIdx(0);
    setCount(Math.ceil(activeProto.times[0]));
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 600,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [activeProto, scaleAnim]);

  const runPhase = useCallback((proto: Protocol, idx: number) => {
    if (!runningRef.current) return;
    const phase = proto.phases[idx];
    const duration = proto.times[idx];
    setPhaseIdx(idx);
    setCount(Math.ceil(duration));

    // Scale animation
    Animated.timing(scaleAnim, {
      toValue: phase === 'Inhale' ? 1.12 : 1,
      duration: duration * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();

    // Countdown
    if (countTimerRef.current) clearInterval(countTimerRef.current);
    let remaining = Math.ceil(duration);
    countTimerRef.current = setInterval(() => {
      remaining -= 1;
      setCount(remaining <= 0 ? 0 : remaining);
    }, 1000);

    // Next phase
    phaseTimerRef.current = setTimeout(() => {
      if (countTimerRef.current) clearInterval(countTimerRef.current);
      if (runningRef.current) {
        runPhase(proto, (idx + 1) % proto.phases.length);
      }
    }, duration * 1000);
  }, [scaleAnim]);

  const startSession = useCallback(() => {
    runningRef.current = true;
    setRunning(true);
    runPhase(activeProto, 0);
  }, [activeProto, runPhase]);

  const handleProtoSelect = useCallback((proto: Protocol) => {
    if (running) stopSession();
    setActiveProto(proto);
    setCount(Math.ceil(proto.times[0]));
  }, [running, stopSession]);

  const currentPhase = activeProto.phases[phaseIdx];
  const currentInstruct = activeProto.instruct[phaseIdx];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Breathwork</Text>
        <Text style={styles.subtitle}>Live HRV biofeedback. Your ring guides the rhythm.</Text>
        <View style={[styles.tag, { backgroundColor: AURA.arcticBg, borderColor: AURA.arcticBorder }]}>
          <Text style={[styles.tagText, { color: AURA.arctic }]}>Arctic &amp; Noir</Text>
        </View>
      </View>

      {/* Breath circle */}
      <View style={styles.circleWrap}>
        {/* Outer pulse rings */}
        <Animated.View style={[styles.pulseRing, styles.pulseRingOuter, { transform: [{ scale: pulseAnim2 }] }]} />
        <Animated.View style={[styles.pulseRing, styles.pulseRingInner, { transform: [{ scale: pulseAnim }] }]} />

        {/* Main circle */}
        <Animated.View style={[styles.breathCircle, { transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.breathPhase}>{running ? currentPhase : 'Inhale'}</Text>
          <Text style={styles.breathCount}>{running ? (count || '') : '4'}</Text>
          <Text style={styles.breathInstruct}>{running ? currentInstruct : 'Through the nose'}</Text>
        </Animated.View>
      </View>

      {/* Live HRV */}
      <View style={styles.hrvRow}>
        <View>
          <Text style={styles.hrvLabel}>Live HRV</Text>
          <Text style={styles.hrvVal}>{liveHRV} ms</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.hrvLabel}>Coherence</Text>
          <Text style={[styles.hrvVal, { fontSize: 19 }]}>{liveCoherence}%</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.hrvLabel}>State</Text>
          <Text style={[styles.hrvVal, { fontSize: 18, color: AURA.arctic }]}>↑ Calm</Text>
        </View>
      </View>

      {/* Protocol grid */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Protocols</Text>
      </View>
      <View style={styles.protoGrid}>
        {PROTOCOLS.map((proto) => (
          <TouchableOpacity
            key={proto.id}
            style={[
              styles.protoCard,
              activeProto.id === proto.id && styles.protoCardActive,
            ]}
            onPress={() => handleProtoSelect(proto)}
            activeOpacity={0.75}
          >
            <Text style={styles.protoName}>{proto.name}</Text>
            <Text style={styles.protoDesc}>{proto.desc}</Text>
            <Text style={styles.protoRatio}>{proto.ratio}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Start button */}
      <TouchableOpacity
        style={[styles.startBtn, running && styles.startBtnActive]}
        onPress={running ? stopSession : startSession}
        activeOpacity={0.85}
      >
        <Text style={[styles.startBtnText, running && { color: AURA.white2 }]}>
          {running ? 'End session' : 'Begin session'}
        </Text>
      </TouchableOpacity>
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
    alignItems: 'center',
  },
  title: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 28,
    color: AURA.white,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
    lineHeight: 20,
    textAlign: 'center',
  },
  tag: {
    marginTop: 6,
    borderWidth: 0.5,
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  circleWrap: {
    width: 165,
    height: 165,
    alignSelf: 'center',
    marginTop: 18,
    marginBottom: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    borderRadius: 200,
    borderWidth: 1,
    borderColor: AURA.arctic,
  },
  pulseRingInner: {
    width: 181,
    height: 181,
    opacity: 0.3,
  },
  pulseRingOuter: {
    width: 197,
    height: 197,
    opacity: 0.15,
    borderWidth: 0.5,
  },
  breathCircle: {
    width: 165,
    height: 165,
    borderRadius: 82.5,
    backgroundColor: AURA.arcticBg,
    borderWidth: 1,
    borderColor: AURA.arctic,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  breathPhase: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 16,
    color: AURA.arctic,
  },
  breathCount: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 38,
    color: AURA.white,
    lineHeight: 38,
    minHeight: 38,
  },
  breathInstruct: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  hrvRow: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: AURA.arcticBg,
    borderWidth: 0.5,
    borderColor: AURA.arctic,
    borderRadius: 12,
    padding: 11,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hrvLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  hrvVal: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 22,
    color: AURA.arctic,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  sectionTitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 3.5,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  protoGrid: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  protoCard: {
    width: '47.5%',
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 12,
    padding: 11,
  },
  protoCardActive: {
    borderColor: AURA.arctic,
    backgroundColor: AURA.arcticBg,
  },
  protoName: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: AURA.white,
    marginBottom: 2,
  },
  protoDesc: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    color: AURA.muted,
    lineHeight: 15,
    marginBottom: 5,
  },
  protoRatio: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 1,
    color: AURA.arctic,
  },
  startBtn: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: AURA.arctic,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  startBtnActive: {
    backgroundColor: AURA.bg5,
  },
  startBtnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: '#080808',
  },
});
