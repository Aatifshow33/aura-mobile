import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import Svg, { Line, Polygon } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAura } from '@/context/aura-context';
import { AURA } from '@/constants/theme';

interface Message {
  id: string;
  role: 'coach' | 'user';
  text: string;
}

const SUGGESTED_PROMPTS = [
  'Why am I in a Focus state right now?',
  'My HRV has been low this week — what does that mean?',
  "What's my best time for creative work?",
];

function buildDemoReply(message: string, stateName: string, stateWord: string, hrv: number, eda: number, spo2: string, temp: string): string {
  const msg = message.toLowerCase();
  let guidance = '';
  if (/sleep|night|tired|exhaust/.test(msg)) {
    guidance = 'Your evening pattern usually settles when you dim stimulation for 20 minutes and do one slow 4-7-8 round.';
  } else if (/focus|work|study|interview|meeting/.test(msg)) {
    guidance = 'To protect focus, keep one 25-minute block distraction-free, then take a 2-minute breathing reset before the next block.';
  } else if (/anx|stress|overwhelm|panic|nervous/.test(msg)) {
    guidance = 'Start with three slow exhales longer than inhales; that usually lowers sympathetic load and steadies your signal.';
  } else if (/calm|better|good|great|happy/.test(msg)) {
    guidance = 'You\'re in a stable window — a good time to anchor the state with one intentional breath cycle and a short walk.';
  } else {
    guidance = 'Try a 90-second reset: inhale 4, exhale 6, shoulders down, attention on breath and ring light rhythm.';
  }
  return `You're currently in **${stateName} / ${stateWord}** — HRV ${hrv}ms, EDA ${eda}μS, SpO₂ ${spo2}, skin temp ${temp}. ${guidance} Would you like a quick routine for the next 5 minutes?`;
}

function parseBold(text: string): React.ReactNode[] {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <Text key={i} style={{ color: AURA.white, fontFamily: 'DMSans_500Medium' }}>
        {p}
      </Text>
    ) : (
      <Text key={i}>{p}</Text>
    ),
  );
}

function TypingIndicator() {
  const dots = [useRef(new Animated.Value(1)).current, useRef(new Animated.Value(1)).current, useRef(new Animated.Value(1)).current];

  useEffect(() => {
    dots.forEach((dot, i) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, { toValue: 1.3, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.delay(600),
        ]),
      );
      loop.start();
    });
  }, []);

  return (
    <View style={typingStyles.row}>
      <View style={typingStyles.avatar}>
        <Text style={typingStyles.avatarText}>✦</Text>
      </View>
      <View style={typingStyles.bubble}>
        <View style={typingStyles.dots}>
          {dots.map((scale, i) => (
            <Animated.View key={i} style={[typingStyles.dot, { transform: [{ scale }] }]} />
          ))}
        </View>
      </View>
    </View>
  );
}

const typingStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  avatar: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: AURA.amberBg,
    borderWidth: 0.5, borderColor: AURA.amber,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 10, color: AURA.amber },
  bubble: {
    backgroundColor: AURA.bg2, borderWidth: 0.5, borderColor: AURA.border,
    borderRadius: 12, borderTopLeftRadius: 0, padding: 12,
  },
  dots: { flexDirection: 'row', gap: 3, alignItems: 'center', paddingVertical: 4 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: AURA.muted },
});

export default function CoachScreen() {
  const insets = useSafeAreaInsets();
  const { currentState, liveHRV } = useAura();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const scrollRef = useRef<ScrollView>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      setMessages([
        {
          id: '0',
          role: 'coach',
          text: `I can see your ring right now. You're in **${currentState.name} / ${currentState.word}** — HRV at ${liveHRV}ms, EDA ${currentState.eda}μS. What's on your mind?`,
        },
      ]);
    }
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: String(Date.now()), role: 'user', text: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setShowSuggestions(false);
    setIsTyping(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    await new Promise((r) => setTimeout(r, 700 + Math.random() * 400));

    const reply = buildDemoReply(
      text,
      currentState.name,
      currentState.word,
      liveHRV,
      currentState.eda,
      currentState.spo2,
      currentState.temp,
    );
    setIsTyping(false);
    setMessages((prev) => [...prev, { id: String(Date.now() + 1), role: 'coach', text: reply }]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [currentState, liveHRV]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: AURA.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.heading}>AURA Coach</Text>
        <Text style={styles.subheading}>AI · reads your live biometrics</Text>
        <View style={styles.liveTag}>
          <Text style={styles.liveTagText}>Live session</Text>
        </View>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        {messages.map((msg) =>
          msg.role === 'coach' ? (
            <View key={msg.id} style={styles.coachRow}>
              <View style={styles.coachAvatar}>
                <Text style={styles.coachAvatarText}>✦</Text>
              </View>
              <View style={styles.coachBubble}>
                <Text style={styles.coachText}>{parseBold(msg.text)}</Text>
              </View>
            </View>
          ) : (
            <View key={msg.id} style={styles.userRow}>
              <View style={styles.userBubble}>
                <Text style={styles.userText}>{msg.text}</Text>
              </View>
            </View>
          ),
        )}
        {isTyping && <TypingIndicator />}

        {/* Suggested prompts */}
        {showSuggestions && (
          <View style={styles.suggestions}>
            {SUGGESTED_PROMPTS.map((p) => (
              <TouchableOpacity
                key={p}
                style={styles.suggestionBtn}
                onPress={() => sendMessage(p)}
                activeOpacity={0.7}
              >
                <Text style={styles.suggestionText}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Input row */}
      <View style={[styles.inputRow, { paddingBottom: insets.bottom + 78 }]}>
        <TextInput
          style={styles.input}
          placeholder="Ask your coach anything…"
          placeholderTextColor={AURA.muted2}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={() => sendMessage(input)}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={styles.sendBtn}
          onPress={() => sendMessage(input)}
          activeOpacity={0.8}
        >
          <Svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="#080808" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <Line x1="22" y1="2" x2="11" y2="13" />
            <Polygon points="22 2 15 22 11 13 2 9 22 2" fill="#080808" stroke="none" />
          </Svg>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  heading: {
    fontFamily: 'CormorantGaramond_300Light',
    fontSize: 26,
    color: AURA.white,
    marginBottom: 2,
  },
  subheading: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: AURA.muted,
    letterSpacing: 1,
    marginBottom: 8,
  },
  liveTag: {
    alignSelf: 'flex-start',
    backgroundColor: AURA.amberBg,
    borderWidth: 0.5,
    borderColor: AURA.amberBorder,
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  liveTagText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: AURA.amber,
  },
  messages: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    gap: 10,
    paddingBottom: 24,
  },
  coachRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  coachAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: AURA.amberBg,
    borderWidth: 0.5,
    borderColor: AURA.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachAvatarText: {
    fontSize: 10,
    color: AURA.amber,
  },
  coachBubble: {
    flex: 1,
    maxWidth: 285,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 12,
    borderTopLeftRadius: 0,
    padding: 12,
    paddingHorizontal: 14,
  },
  coachText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.white2,
    lineHeight: 21,
  },
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  userBubble: {
    maxWidth: 265,
    backgroundColor: AURA.amberBg,
    borderWidth: 0.5,
    borderColor: AURA.amberBorder,
    borderRadius: 12,
    borderTopRightRadius: 0,
    padding: 10,
    paddingHorizontal: 14,
  },
  userText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.amber,
    lineHeight: 21,
  },
  suggestions: {
    gap: 6,
    marginTop: 4,
  },
  suggestionBtn: {
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 8,
    padding: 8,
    paddingHorizontal: 14,
  },
  suggestionText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: AURA.muted,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    alignItems: 'flex-end',
    borderTopWidth: 0.5,
    borderTopColor: AURA.border,
  },
  input: {
    flex: 1,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border2,
    borderRadius: 10,
    padding: 10,
    paddingHorizontal: 14,
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.white,
    minHeight: 40,
    maxHeight: 100,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: AURA.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
