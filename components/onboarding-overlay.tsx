import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAura } from '@/context/aura-context';
import { AuraRing } from '@/components/aura-ring';
import { STATES } from '@/constants/states';
import { AURA } from '@/constants/theme';

const { width } = Dimensions.get('window');

const STEPS = [
  {
    label: 'Welcome',
    subtitle:
      'Your emotions, made visible. AURA reads your nervous system and translates it into living light.',
  },
  {
    label: 'Pair your ring',
    subtitle: 'Hold your AURA ring near your phone to pair via Bluetooth.',
  },
  {
    label: "You're ready",
    subtitle:
      "You're all set. Your ring is connected and reading your state right now.",
  },
];

const FEATURES = [
  { icon: '◉', text: '16 photonic LEDs across 6 emotional states' },
  { icon: '〜', text: 'HRV, SpO₂, EDA and temperature sensors' },
  { icon: '✦', text: 'AI coaching, personalized to your biometrics' },
];

const ONBOARD_STATE = STATES[0];
const ONBOARD_STATE_CALM = STATES[1];

export function OnboardingOverlay() {
  const { onboardingDone, dismissOnboarding } = useAura();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState(0);
  const [scanFound, setScanFound] = useState(false);
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (step === 1) {
      setScanFound(false);
      const t = setTimeout(() => setScanFound(true), 2200);
      return () => clearTimeout(t);
    }
  }, [step]);

  if (onboardingDone) return null;

  const handleDismiss = () => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start(dismissOnboarding);
  };

  const handleNext = () => {
    if (step < 2) setStep(step + 1);
    else handleDismiss();
  };

  return (
    <Animated.View
      style={[styles.overlay, { opacity, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}
    >
      {/* Ring animation */}
      <AuraRing state={ONBOARD_STATE} size={80} ledCount={10} />

      {/* Logo */}
      <Text style={styles.logo}>AURA</Text>

      {/* Step label */}
      <Text style={styles.stepLabel}>{STEPS[step].label}</Text>

      {/* Dots */}
      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === step && styles.dotActive]}
          />
        ))}
      </View>

      {/* Step content */}
      {step === 0 && (
        <View style={styles.stepContent}>
          <Text style={styles.subtitle}>{STEPS[0].subtitle}</Text>
          <View style={styles.featureList}>
            {FEATURES.map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Text style={styles.featureIconText}>{f.icon}</Text>
                </View>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity style={styles.btn} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.btnText}>Get started</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDismiss} activeOpacity={0.7}>
            <Text style={styles.skipText}>I'll explore on my own</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 1 && (
        <View style={styles.stepContent}>
          <Text style={styles.subtitle}>{STEPS[1].subtitle}</Text>
          <View style={styles.pairBox}>
            <View style={styles.scanRingWrap}>
              <AuraRing
                state={scanFound ? ONBOARD_STATE_CALM : ONBOARD_STATE}
                size={64}
                ledCount={12}
              />
            </View>
            <Text style={[styles.scanStatus, scanFound && styles.scanFound]}>
              {scanFound ? '✓ AURA Arctic #4,218 found' : 'Scanning for AURA ring…'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.btn, !scanFound && styles.btnDisabled]}
            onPress={scanFound ? handleNext : undefined}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>{scanFound ? 'Connect ring' : 'Connecting…'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleNext} activeOpacity={0.7}>
            <Text style={styles.skipText}>Skip — demo mode</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 2 && (
        <View style={styles.stepContent}>
          <Text style={styles.subtitle}>{STEPS[2].subtitle}</Text>
          <View style={styles.pairBox}>
            <AuraRing state={ONBOARD_STATE_CALM} size={64} ledCount={12} />
            <Text style={styles.scanFound}>✓ AURA Arctic #4,218 connected</Text>
          </View>
          <TouchableOpacity style={styles.btn} onPress={handleDismiss} activeOpacity={0.85}>
            <Text style={styles.btnText}>Enter AURA</Text>
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    inset: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: AURA.bg,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  logo: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 28,
    letterSpacing: 7,
    color: AURA.amber,
    marginTop: 22,
    marginBottom: 4,
  },
  stepLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 4,
    textTransform: 'uppercase',
    color: AURA.amber,
    marginBottom: 10,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 24,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: AURA.bg5,
  },
  dotActive: {
    backgroundColor: AURA.amber,
  },
  stepContent: {
    width: '100%',
    alignItems: 'center',
  },
  subtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 20,
    maxWidth: 280,
  },
  featureList: {
    width: '100%',
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: 0.5,
    borderBottomColor: '#111',
  },
  featureIcon: {
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: AURA.amberBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureIconText: {
    fontSize: 12,
    color: AURA.amber,
  },
  featureText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
    flex: 1,
  },
  btn: {
    backgroundColor: AURA.amber,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: '#080808',
  },
  skipText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: AURA.muted,
  },
  pairBox: {
    width: '100%',
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 22,
    gap: 10,
  },
  scanRingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanStatus: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
  },
  scanFound: {
    color: '#72cf9b',
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
  },
});
