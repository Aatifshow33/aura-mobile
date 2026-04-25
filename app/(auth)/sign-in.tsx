import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Link, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { AuraRing } from '@/components/aura-ring';
import { STATES } from '@/constants/states';
import { AURA } from '@/constants/theme';

const RING_STATE = STATES[1]; // Arctic / Calm

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async () => {
    if (!email.trim() || !password) return;
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      setError(error.message);
    }
    // Auth state change in _layout.tsx will redirect automatically
  };

  const handleMagicLink = async () => {
    if (!email.trim()) {
      setError('Enter your email to receive a magic link.');
      return;
    }
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setError('Check your email — a magic link is on its way.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: AURA.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Ring + logo */}
        <AuraRing state={RING_STATE} size={80} ledCount={12} />
        <Text style={styles.logo}>AURA</Text>
        <Text style={styles.tagline}>Sign in to your account</Text>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={AURA.muted2}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={AURA.muted2}
              secureTextEntry
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleSignIn}
            />
          </View>

          {error ? (
            <Text
              style={[
                styles.errorText,
                error.startsWith('Check') && { color: AURA.sage },
              ]}
            >
              {error}
            </Text>
          ) : null}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSignIn}
            activeOpacity={0.85}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#080808" size="small" />
            ) : (
              <Text style={styles.btnText}>Sign in</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.ghostBtn}
            onPress={handleMagicLink}
            activeOpacity={0.7}
            disabled={loading}
          >
            <Text style={styles.ghostBtnText}>Send magic link instead</Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>new to AURA?</Text>
          <View style={styles.dividerLine} />
        </View>

        <Link href={"/(auth)/sign-up" as any} asChild>
          <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.7}>
            <Text style={styles.secondaryBtnText}>Create account →</Text>
          </TouchableOpacity>
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  logo: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 28,
    letterSpacing: 7,
    color: AURA.amber,
    marginTop: 20,
  },
  tagline: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
    marginTop: 4,
    marginBottom: 36,
    letterSpacing: 0.5,
  },
  form: {
    width: '100%',
    gap: 14,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  input: {
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border2,
    borderRadius: 10,
    padding: 13,
    paddingHorizontal: 16,
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: AURA.white,
  },
  errorText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.ember,
    textAlign: 'center',
    lineHeight: 18,
  },
  btn: {
    backgroundColor: AURA.amber,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: '#080808',
  },
  ghostBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  ghostBtnText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 28,
    width: '100%',
  },
  dividerLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: AURA.border,
  },
  dividerText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  secondaryBtn: {
    borderWidth: 0.5,
    borderColor: AURA.amber,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  secondaryBtnText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: AURA.amber,
  },
});
