import * as Clipboard from 'expo-clipboard';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import { Dialog } from '@/components/ui/Dialog';
import { QuickKeys } from '@/components/ui/QuickKeys';
import { isCurlCommand, parseCurl } from '@/features/curl/parseCurl';
import { findVariables, maskSecrets, resolveText } from '@/features/environments/variables';
import { listRecentUrls } from '@/features/history/historyRepo';
import { applyUrlKey, looksLikeUrl, suggestUrls } from '@/features/typing/textHelpers';
import { useCursorInsert } from '@/hooks/useCursorInsert';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useRequestStore } from '@/store/requestStore';
import { cardStyle } from '@/theme/styles';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { HTTP_METHODS, METHOD_COLORS } from '@/types/http';

const PASTE = 'Paste';
const URL_KEYS = [PASTE, '{{', '}}', 'https://', '/', '?', '&', '=', '.com', 'localhost:'] as const;

type RequestBarProps = {
  loading: boolean;
  onSend: () => void;
};

// The design's "method + URL" card: a solid method pill (tap → pick a method), the URL in
// monospace, recent-URL suggestions and the resolved-URL preview, all inside one white card.
// Quick-insert keys appear under it while typing. (Send lives in the bottom thumb dock.)
export function RequestBar({ loading, onSend }: RequestBarProps) {
  const styles = useStyles();
  // Each selector picks ONE thing. This component re-renders only when the method or the URL
  // changes, not when you type in a header or the body.
  const method = useRequestStore((state) => state.method);
  const url = useRequestStore((state) => state.url);
  const setMethod = useRequestStore((state) => state.setMethod);
  const setUrl = useRequestStore((state) => state.setUrl);
  const [imported, setImported] = useState(false); // shows "Imported from cURL" once
  const [pickingMethod, setPickingMethod] = useState(false);
  const { colors } = useTheme();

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

  // A whole curl command arriving at once (a paste) is imported straight away. When someone
  // TYPES "curl -X ...", every key would otherwise try to import a half-finished command, so
  // typed text is just kept, and an "Import cURL" button appears for when they're done.
  function handleUrlChange(text: string) {
    setImported(false);
    const pasted = text.length - url.length > 1;
    if (pasted && isCurlCommand(text)) importCurl(text);
    else setUrl(text);
  }
  const typedCurl = isCurlCommand(url);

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
      <View style={styles.card}>
        <View style={styles.urlRow}>
          <Pressable
            onPress={() => setPickingMethod(true)}
            accessibilityRole="button"
            accessibilityLabel={`Method ${method}. Change method`}
            style={({ pressed }) => [
              styles.methodPill,
              { backgroundColor: METHOD_COLORS[method] },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.methodText}>{method}</Text>
            <MaterialIcons name="expand-more" size={18} color="#FFFFFF" />
          </Pressable>
          <TextInput
            style={styles.urlInput}
            value={url}
            onChangeText={handleUrlChange}
            {...cursor.inputProps}
            onFocus={handleFocus}
            onBlur={() => setFocused(false)}
            placeholder="https://api.example.com or paste cURL"
            placeholderTextColor={colors.onSurfaceVariant}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="send"
            onSubmitEditing={() => {
              if (typedCurl) importCurl(url);
              else if (!loading && url.trim() !== '') onSend();
            }}
            accessibilityLabel="Request URL"
          />
        </View>

        {typedCurl && (
          <Pressable
            onPress={() => importCurl(url)}
            accessibilityRole="button"
            accessibilityLabel="Import cURL"
            style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
          >
            <Text style={styles.suggestionText}>Import cURL</Text>
            <MaterialIcons name="input" size={18} color={colors.secondary} />
          </Pressable>
        )}

        {!typedCurl &&
          suggestions.map((suggestion) => (
            <Pressable
              key={suggestion}
              onPress={() => setUrl(suggestion)}
              accessibilityRole="button"
              accessibilityLabel={`Use ${suggestion}`}
              style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
            >
              <Text style={styles.suggestionText} numberOfLines={1}>
                Use {suggestion}
              </Text>
              <MaterialIcons name="north-west" size={18} color={colors.secondary} />
            </Pressable>
          ))}

        {preview &&
          (preview.missing.length > 0 ? (
            <Text style={[styles.preview, styles.warning]}>
              No value for {preview.missing.map((name) => `{{${name}}}`).join(', ')} in the active
              environment.
            </Text>
          ) : (
            <Text style={styles.preview} numberOfLines={1}>
              → {preview.text}
            </Text>
          ))}
      </View>

      {imported && <Text style={styles.success}>✓ Imported from cURL. Check the tabs below.</Text>}

      {focused && <QuickKeys keys={URL_KEYS} onKey={handleKey} />}

      {pickingMethod && (
        <Dialog title="Method" onClose={() => setPickingMethod(false)}>
          <View style={styles.methodGrid}>
            {HTTP_METHODS.map((m) => (
              <Pressable
                key={m}
                onPress={() => {
                  setMethod(m);
                  setPickingMethod(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={m}
                accessibilityState={{ selected: m === method }}
                style={[
                  styles.methodOption,
                  { backgroundColor: METHOD_COLORS[m] },
                  m !== method && styles.methodOptionIdle,
                ]}
              >
                <Text style={styles.methodText}>{m}</Text>
              </Pressable>
            ))}
          </View>
        </Dialog>
      )}
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { ...cardStyle(colors), padding: 10, gap: 6 },
  urlRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  methodPill: {
    minHeight: TOUCH,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  methodText: { ...type.monoMd, color: '#FFFFFF' },
  urlInput: {
    flex: 1,
    minHeight: TOUCH,
    paddingHorizontal: spacing.xs,
    ...type.monoSm,
    color: colors.onSurface,
  },
  suggestion: {
    minHeight: TOUCH,
    paddingHorizontal: spacing.md,
    borderRadius: radius.default,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  suggestionText: { flex: 1, ...type.monoSm, color: colors.secondary },
  pressed: { opacity: 0.8 },
  preview: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.default,
    backgroundColor: colors.surfaceContainerLow,
    ...type.monoSm,
    color: colors.onSurfaceVariant,
  },
  warning: { color: colors.statusWarning },
  success: { ...type.bodySm, color: colors.statusSuccess },
  methodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  methodOption: {
    minHeight: TOUCH,
    minWidth: 96,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodOptionIdle: { opacity: 0.55 },
}));
