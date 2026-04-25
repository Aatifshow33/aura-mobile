import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAura } from '@/context/aura-context';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/lib/supabase';
import { AURA } from '@/constants/theme';
import type { Database } from '@/types/database';

type Profile = Database['public']['Tables']['profiles']['Row'];

const COLOR_SWATCHES = [
  { gradient: [AURA.amber2, AURA.amber] },
  { gradient: [AURA.arctic2, AURA.arctic] },
  { gradient: [AURA.violet2, AURA.violet] },
  { gradient: ['#f0b090', '#d4907a'] },
  { gradient: [AURA.sage2, AURA.sage] },
  { gradient: [AURA.amber, AURA.violet] },
];

function Toggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const pos = React.useRef(new Animated.Value(value ? 1 : 0)).current;

  const toggle = () => {
    const next = !value;
    onChange(next);
    Animated.timing(pos, {
      toValue: next ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={toggle}
      activeOpacity={0.9}
      style={[styles.toggle, value && styles.toggleOn]}
    >
      <Animated.View
        style={[
          styles.toggleKnob,
          {
            transform: [
              {
                translateX: pos.interpolate({
                  inputRange: [0, 1],
                  outputRange: [2, 20],
                }),
              },
            ],
          },
        ]}
      />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { showOnboarding, settings, updateSettings } = useAura();
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({ data }) => { if (data) setProfile(data); });
  }, [user]);

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          await supabase.auth.signOut();
          // Root layout AuthGuard will redirect to sign-in automatically
        },
      },
    ]);
  };

  const displayName = profile?.name || user?.email?.split('@')[0] || '—';
  const avatarLetter = displayName[0]?.toUpperCase() ?? '?';
  const tier = profile?.tier ?? 'Arctic';
  const ringNumber = profile?.ring_number ? `Ring #${profile.ring_number}` : 'Ring not paired';
  const ringModel = profile?.ring_model ?? 'AURA Arctic';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarLetter}>{avatarLetter}</Text>
        </View>
        <Text style={styles.profileName}>{displayName}</Text>
        <View style={styles.tierBadge}>
          <Text style={styles.tierText}>{tier} · {ringNumber}</Text>
        </View>
      </View>

      {/* Ring status */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Ring status</Text>
        {[
          { label: 'Battery', value: '41 days remaining', style: 'good' },
          { label: 'Model', value: ringModel, style: 'normal' },
          { label: 'Firmware', value: 'v2.1.4 ✓', style: 'normal' },
          { label: 'Connected', value: '● Active', style: 'good' },
          { label: 'AURA Insight', value: '2 months remaining', style: 'warn' },
        ].map((row, i) => (
          <View key={i} style={[styles.ringRow, i < 4 && styles.ringRowBorder]}>
            <Text style={styles.ringLabel}>{row.label}</Text>
            <Text
              style={[
                styles.ringValue,
                row.style === 'good' && { color: AURA.sage },
                row.style === 'warn' && { color: AURA.amber },
              ]}
            >
              {row.value}
            </Text>
          </View>
        ))}
      </View>

      {/* Light color profiles */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Light color profiles</Text>
        <View style={[styles.tag, { backgroundColor: AURA.arcticBg, borderColor: AURA.arcticBorder }]}>
          <Text style={[styles.tagText, { color: AURA.arctic }]}>Arctic+</Text>
        </View>
      </View>

      <View style={styles.swatchRow}>
        {COLOR_SWATCHES.map((sw, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => updateSettings({ activeSwatchIdx: i })}
            activeOpacity={0.8}
            style={[
              styles.swatchWrap,
              i === settings.activeSwatchIdx && styles.swatchActive,
            ]}
          >
            <View style={[styles.swatch, { backgroundColor: sw.gradient[0] }]} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Settings */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Settings</Text>
      </View>

      <View style={styles.settingsList}>
        <View style={styles.settingsItem}>
          <View style={styles.settingsLeft}>
            <View style={styles.settingsIcon}>
              <Text style={{ fontSize: 13 }}>💡</Text>
            </View>
            <Text style={styles.settingsLabel}>LED intensity</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              const cycle: Record<string, 'Low' | 'Medium' | 'High'> = {
                Low: 'Medium',
                Medium: 'High',
                High: 'Low',
              };
              updateSettings({ ledIntensity: cycle[settings.ledIntensity] });
            }}
          >
            <Text style={styles.settingsRight}>{settings.ledIntensity}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.settingsItem}>
          <View style={styles.settingsLeft}>
            <View style={styles.settingsIcon}>
              <Text style={{ fontSize: 13 }}>🔔</Text>
            </View>
            <Text style={styles.settingsLabel}>State notifications</Text>
          </View>
          <Toggle
            value={settings.notificationsEnabled}
            onChange={(v) => updateSettings({ notificationsEnabled: v })}
          />
        </View>

        <View style={styles.settingsItem}>
          <View style={styles.settingsLeft}>
            <View style={styles.settingsIcon}>
              <Text style={{ fontSize: 13 }}>🔒</Text>
            </View>
            <Text style={styles.settingsLabel}>Privacy mode</Text>
          </View>
          <Toggle
            value={settings.privacyMode}
            onChange={(v) => updateSettings({ privacyMode: v })}
          />
        </View>

        <TouchableOpacity
          style={styles.settingsItem}
          onPress={showOnboarding}
          activeOpacity={0.7}
        >
          <View style={styles.settingsLeft}>
            <View style={styles.settingsIcon}>
              <Text style={{ fontSize: 13, color: AURA.muted }}>◎</Text>
            </View>
            <Text style={styles.settingsLabel}>Onboarding</Text>
          </View>
          <Text style={[styles.settingsRight, { color: AURA.amber }]}>Replay →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingsItem, { marginBottom: 0 }]}
          onPress={handleSignOut}
          activeOpacity={0.7}
          disabled={signingOut}
        >
          <View style={styles.settingsLeft}>
            <View style={styles.settingsIcon}>
              <Text style={{ fontSize: 13 }}>↩</Text>
            </View>
            <Text style={[styles.settingsLabel, { color: AURA.ember }]}>Sign out</Text>
          </View>
          {signingOut ? (
            <ActivityIndicator size="small" color={AURA.ember} />
          ) : (
            <Text style={[styles.settingsRight, { color: AURA.ember }]}>→</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Subscription */}
      <View style={styles.subscriptionCard}>
        <Text style={styles.subscriptionTitle}>AURA Noir</Text>
        <Text style={styles.subscriptionBody}>
          Unlock AI emotional memory, advanced pattern recognition, and unlimited partner sync history.
        </Text>
        <TouchableOpacity style={styles.subscriptionBtn} activeOpacity={0.85}>
          <Text style={styles.subscriptionBtnText}>Upgrade to Noir →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AURA.bg },
  profileHeader: { alignItems: 'center', paddingHorizontal: 24, paddingBottom: 4 },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: AURA.bg3, borderWidth: 2, borderColor: AURA.amber,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarLetter: { fontFamily: 'CormorantGaramond_300Light', fontSize: 26, color: AURA.amber },
  profileName: { fontFamily: 'CormorantGaramond_300Light', fontSize: 22, color: AURA.white, marginBottom: 6 },
  tierBadge: {
    backgroundColor: AURA.amberBg, borderWidth: 0.5, borderColor: '#3a2e10',
    borderRadius: 3, paddingHorizontal: 10, paddingVertical: 3,
  },
  tierText: { fontFamily: 'DMSans_400Regular', fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: AURA.amber },
  card: {
    marginHorizontal: 16, marginTop: 14,
    backgroundColor: AURA.bg2, borderWidth: 0.5, borderColor: AURA.border, borderRadius: 16, padding: 16,
  },
  cardLabel: { fontFamily: 'DMSans_400Regular', fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: AURA.muted, marginBottom: 12 },
  ringRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  ringRowBorder: { borderBottomWidth: 0.5, borderBottomColor: '#111' },
  ringLabel: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: AURA.muted },
  ringValue: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: AURA.white },
  sectionHeader: {
    paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  sectionTitle: { fontFamily: 'DMSans_400Regular', fontSize: 9, letterSpacing: 3.5, textTransform: 'uppercase', color: AURA.muted },
  tag: { borderWidth: 0.5, borderRadius: 3, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontFamily: 'DMSans_400Regular', fontSize: 9, letterSpacing: 2, textTransform: 'uppercase' },
  swatchRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, flexWrap: 'wrap' },
  swatchWrap: { padding: 4, borderRadius: 50, borderWidth: 1.5, borderColor: 'transparent' },
  swatchActive: { borderColor: AURA.white },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  settingsList: { marginHorizontal: 16, gap: 6 },
  settingsItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: AURA.bg2, borderWidth: 0.5, borderColor: AURA.border,
    borderRadius: 10, padding: 12, paddingHorizontal: 16,
  },
  settingsLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingsIcon: {
    width: 28, height: 28, borderRadius: 7,
    backgroundColor: '#111', alignItems: 'center', justifyContent: 'center',
  },
  settingsLabel: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: AURA.white },
  settingsRight: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: AURA.muted },
  toggle: {
    width: 40, height: 22, backgroundColor: AURA.bg5,
    borderRadius: 11, justifyContent: 'center', borderWidth: 0.5, borderColor: AURA.border2,
  },
  toggleOn: { backgroundColor: AURA.amber },
  toggleKnob: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: AURA.white, position: 'absolute', top: 2,
  },
  subscriptionCard: {
    marginHorizontal: 16, marginTop: 16,
    backgroundColor: AURA.amberBg, borderWidth: 0.5, borderColor: AURA.amberBorder,
    borderRadius: 16, padding: 16,
  },
  subscriptionTitle: { fontFamily: 'CormorantGaramond_300Light', fontSize: 18, color: AURA.amber, marginBottom: 6 },
  subscriptionBody: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: AURA.muted, lineHeight: 20, marginBottom: 12 },
  subscriptionBtn: {
    alignSelf: 'flex-start', borderWidth: 0.5, borderColor: AURA.amber,
    borderRadius: 4, paddingHorizontal: 14, paddingVertical: 6,
  },
  subscriptionBtnText: { fontFamily: 'DMSans_400Regular', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: AURA.amber },
});
