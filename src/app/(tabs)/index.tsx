import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { colors, fontSize, spacing } from '@/theme/tokens';
import { HTTP_METHODS, METHOD_COLORS, type HttpMethod } from '@/types/http';

type EditorTab = 'params' | 'headers' | 'body' | 'auth';

const EDITOR_TABS = [
  { value: 'params', label: 'Params' },
  { value: 'headers', label: 'Headers' },
  { value: 'body', label: 'Body' },
  { value: 'auth', label: 'Auth' },
] as const;

export default function RequestScreen() {
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [url, setUrl] = useState('');
  const [editorTab, setEditorTab] = useState<EditorTab>('params');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      // Lets a tap on a chip or button work even while the keyboard is open.
      keyboardShouldPersistTaps="handled"
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.methods}
      >
        {HTTP_METHODS.map((m) => (
          <Chip
            key={m}
            label={m}
            selected={m === method}
            color={METHOD_COLORS[m]}
            onPress={() => setMethod(m)}
          />
        ))}
      </ScrollView>

      <View style={styles.urlRow}>
        <Input
          style={styles.urlInput}
          value={url}
          onChangeText={setUrl}
          placeholder="https://api.example.com/users"
          keyboardType="url"
          accessibilityLabel="Request URL"
        />
        <Button
          title="Send"
          onPress={() => {
            // Sending real requests comes in Phase 2.
          }}
          disabled={url.trim() === ''}
          accessibilityLabel={`Send ${method} request`}
        />
      </View>

      <SegmentedTabs options={EDITOR_TABS} value={editorTab} onChange={setEditorTab} />

      <View style={styles.editor}>
        <Text style={styles.placeholder}>
          {editorTab === 'params' && 'Query params editor goes here.'}
          {editorTab === 'headers' && 'Headers editor goes here.'}
          {editorTab === 'body' && 'Body editor goes here.'}
          {editorTab === 'auth' && 'Auth settings go here.'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  methods: { gap: spacing.sm },
  urlRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  urlInput: { flex: 1 },
  editor: {
    minHeight: 160,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  placeholder: { color: colors.textMuted, fontSize: fontSize.md },
});
