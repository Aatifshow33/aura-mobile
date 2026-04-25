import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAura } from '@/context/aura-context';
import { AURA } from '@/constants/theme';

const MOOD_TAGS = ['Grateful', 'Anxious', 'Clear', 'Tired', 'Energized'];

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const { currentState, journalEntries, addJournalEntry } = useAura();

  const [text, setText] = useState('');
  const [activeTags, setActiveTags] = useState<string[]>([]);

  const now = useMemo(() => new Date(), []);
  const h = now.getHours() % 12 || 12;
  const m = String(now.getMinutes()).padStart(2, '0');
  const ap = now.getHours() >= 12 ? 'pm' : 'am';
  const timeLabel = `${h}:${m}${ap}`;

  const toggleTag = (tag: string) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSave = () => {
    if (!text.trim()) return;
    addJournalEntry(text.trim(), activeTags);
    setText('');
    setActiveTags([]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: AURA.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>Journal</Text>
          <Text style={styles.subheading}>State-aware emotional notes</Text>
        </View>

        {/* Compose card */}
        <View style={styles.composeCard}>
          <View style={styles.composeHeader}>
            <Text style={styles.composeLabel}>
              New entry ·{' '}
              <Text style={{ color: currentState.color }}>
                {currentState.name} / {currentState.word}
              </Text>
            </Text>
            <Text style={styles.timeLabel}>{timeLabel}</Text>
          </View>

          {/* Mood tags */}
          <View style={styles.moodRow}>
            {MOOD_TAGS.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[
                  styles.moodTag,
                  activeTags.includes(tag) && {
                    borderColor: AURA.amber,
                    backgroundColor: AURA.amberBg,
                  },
                ]}
                onPress={() => toggleTag(tag)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.moodTagText,
                    activeTags.includes(tag) && { color: AURA.amber },
                  ]}
                >
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Text input */}
          <TextInput
            style={styles.textarea}
            placeholder="What are you noticing right now?"
            placeholderTextColor={AURA.muted2}
            value={text}
            onChangeText={setText}
            multiline
            textAlignVertical="top"
            maxLength={1000}
          />

          {/* Save button */}
          <View style={styles.composeFooter}>
            <TouchableOpacity
              style={[styles.saveBtn, !text.trim() && styles.saveBtnDisabled]}
              onPress={handleSave}
              activeOpacity={0.8}
            >
              <Text style={styles.saveBtnText}>Save entry</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Past entries */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Past entries</Text>
          <Text style={styles.sectionAction}>Filter</Text>
        </View>

        <View style={styles.entriesList}>
          {journalEntries.map((entry) => (
            <View key={entry.id} style={styles.entryCard}>
              <View style={styles.entryHeader}>
                <View style={styles.entryBadge}>
                  <View
                    style={[styles.entryDot, { backgroundColor: entry.state.color }]}
                  />
                  <Text style={[styles.entryStateName, { color: entry.state.color }]}>
                    {entry.state.name} · {entry.state.word}
                  </Text>
                </View>
                <Text style={styles.entryTime}>{entry.time}</Text>
              </View>

              {entry.tags.length > 0 && (
                <View style={styles.entryTags}>
                  {entry.tags.map((tag) => (
                    <View
                      key={tag}
                      style={[styles.entryTag, { backgroundColor: AURA.amberBg, borderColor: AURA.amberBorder }]}
                    >
                      <Text style={[styles.entryTagText, { color: AURA.amber }]}>{tag}</Text>
                    </View>
                  ))}
                </View>
              )}

              <Text style={styles.entryText}>{entry.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  },
  composeCard: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border2,
    borderRadius: 16,
    padding: 14,
  },
  composeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  composeLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: AURA.muted,
  },
  timeLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    color: AURA.muted2,
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  moodTag: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: AURA.border2,
  },
  moodTagText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    color: AURA.muted,
  },
  textarea: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.white,
    lineHeight: 20,
    minHeight: 56,
    maxHeight: 160,
  },
  composeFooter: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
  saveBtn: {
    backgroundColor: AURA.amber,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 6,
  },
  saveBtnDisabled: {
    opacity: 0.4,
  },
  saveBtnText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: '#080808',
  },
  sectionHeader: {
    paddingHorizontal: 24,
    paddingTop: 16,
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
  entriesList: {
    paddingHorizontal: 16,
    gap: 10,
  },
  entryCard: {
    backgroundColor: AURA.bg2,
    borderWidth: 0.5,
    borderColor: AURA.border,
    borderRadius: 14,
    padding: 14,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  entryDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  entryStateName: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  entryTime: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 10,
    color: AURA.muted2,
  },
  entryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 6,
  },
  entryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 0.5,
  },
  entryTagText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  entryText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: AURA.muted,
    lineHeight: 21,
  },
});
