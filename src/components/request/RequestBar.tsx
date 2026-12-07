import * as Clipboard from 'expo-clipboard';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EnvironmentPicker } from '@/components/environments/EnvironmentPicker';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { QuickKeys } from '@/components/ui/QuickKeys';
import { isCurlCommand, parseCurl } from '@/features/curl/parseCurl';
import { findVariables, maskSecrets, resolveText } from '@/features/environments/variables';
import { listRecentUrls } from '@/features/history/historyRepo';
import { applyUrlKey, looksLikeUrl, suggestUrls } from '@/features/typing/textHelpers';
import { useCursorInsert } from '@/hooks/useCursorInsert';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useRequestStore } from '@/store/requestStore';
import { fontSize, radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';
import { HTTP_METHODS, METHOD_COLORS } from '@/types/http';

const PASTE = 'Paste';
const URL_KEYS = [PASTE, '{{', '}}', 'https://', '/', '?', '&', '=', '.com', 'localhost:'] as const;

type RequestBarProps = {
  loading: boolean;
  onSend: () => void;
  onCancel: () => void;
};

// Method chips + URL (with suggestions and quick keys) + Send/Cancel.
export function RequestBar({ loading, onSend, onCancel }: RequestBarProps) {
  const styles = useStyles();
  // Each selector picks ONE thing. This component re-renders only when the method or the URL
  // changes, not when you type in a header or the body.
  const method = useRequestStore((state) => state.method);
  const url = useRequestStore((state) => state.url);
  const setMethod = useRequestStore((state) => state.setMethod);
  const setUrl = useRequestStore((state) => state.setUrl);
  const [imported, setImported] = useState(false); // shows "Imported from cURL" once

  const db = useSQLiteContext();
  const [focused, setFocused] = useState(false);
  const [recentUrls, setRecentUrls] = useState<string[]>([]);
  const cursor = useCursorInsert(url, setUrl);

  // Suggestions are computed from what you typed + your history. Nothing to store.
  const suggestions = focused ? suggestUrls(url, recentUrls) : [];

  // If the URL uses {{variables}}, preview the real URL (or say which ones are missing).
  const variables = useEnvironmentStore((state) => state.variables);
  const secretNames = useEnvironmentStore((state) => state.secretNames);
  const usesVariables = findVariables(url).length > 0;
  // Secrets show as ••• on screen (someone may be looking over your shoulder).
  const preview = usesVariables ? resolveText(url, maskSecrets(variables, secretNames)) : null;

  function handleFocus() {
    setFocused(true);
    // Refresh the recent URLs each time the field is focused (cheap: one small query).
    listRecentUrls(db)
      .then(setRecentUrls)
      .catch(() => setRecentUrls([]));
  }

  // Pasting a whole `curl ...` command fills in EVERYTHING: method, URL, headers, body, auth.
  function importCurl(command: string) {
    try {
      const { request, warnings } = parseCurl(command);
      useRequestStore.getState().loadRequest(request);
      setImported(true);
      if (warnings.length > 0) Alert.alert('Imported, with notes', warnings.join('\n\n'));
    } catch (error) {
      Alert.alert(
        "Couldn't read this curl command",
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  function handleUrlChange(text: string) {
    setImported(false);
    if (isCurlCommand(text)) importCurl(text);
    else setUrl(text);
  }

  async function handleKey(key: string) {
    if (key !== PASTE) {
      cursor.apply((text, selection) => applyUrlKey(text, selection, key));
      return;
    }
    const clipboard = (await Clipboard.getStringAsync()).trim();
    if (isCurlCommand(clipboard)) importCurl(clipboard);
    else if (looksLikeUrl(clipboard)) setUrl(clipboard);
    else Alert.alert('Nothing to paste', "Your clipboard doesn't contain a URL or a curl command.");
  }

  return (
    <>
      <EnvironmentPicker />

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
          onChangeText={handleUrlChange}
          {...cursor.inputProps}
          onFocus={handleFocus}
          onBlur={() => setFocused(false)}
          placeholder="URL, or paste a curl command"
          keyboardType="url"
          returnKeyType="send"
          onSubmitEditing={() => {
            if (!loading && url.trim() !== '') onSend();
          }}
          accessibilityLabel="Request URL"
        />
        {loading ? (
          <Button title="Cancel" variant="secondary" onPress={onCancel} />
        ) : (
          <Button
            title="Send"
            onPress={onSend}
            disabled={url.trim() === ''}
            accessibilityLabel={`Send ${method} request`}
          />
        )}
      </View>

      {imported && <Text style={styles.success}>✓ Imported from cURL. Check the tabs below.</Text>}

      {preview &&
        (preview.missing.length > 0 ? (
          <Text style={styles.warning}>
            ⚠ No value for {preview.missing.map((name) => `{{${name}}}`).join(', ')} in the active
            environment.
          </Text>
        ) : (
          <Text style={styles.preview} numberOfLines={1}>
            → {preview.text}
          </Text>
        ))}

      {focused && <QuickKeys keys={URL_KEYS} onKey={handleKey} />}

      {suggestions.length > 0 && (
        <View style={styles.suggestions} accessibilityLabel="URL suggestions">
          {suggestions.map((suggestion) => (
            <Pressable
              key={suggestion}
              onPress={() => setUrl(suggestion)}
              accessibilityRole="button"
              accessibilityLabel={`Use ${suggestion}`}
              style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
            >
              <Text style={styles.suggestionText} numberOfLines={1}>
                {suggestion}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  methods: { gap: spacing.sm },
  urlRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  urlInput: { flex: 1 },
  suggestions: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  suggestion: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.surface },
  suggestionText: { color: colors.text, fontSize: fontSize.sm },
  preview: { color: colors.textMuted, fontSize: fontSize.sm },
  success: { color: colors.success, fontSize: fontSize.sm },
  warning: { color: colors.warning, fontSize: fontSize.sm },
}));
