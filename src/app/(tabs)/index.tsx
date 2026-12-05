import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useSQLiteContext } from 'expo-sqlite';
import { useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { RequestBar } from '@/components/request/RequestBar';
import { RequestEditor } from '@/components/request/RequestEditor';
import { SaveRequestDialog } from '@/components/request/SaveRequestDialog';
import { ResponseView } from '@/components/response/ResponseView';
import { addHistory, shouldSaveToHistory } from '@/features/history/historyRepo';
import { useSendRequest } from '@/features/http/useSendRequest';
import { getRequestSnapshot } from '@/store/requestStore';
import { useSettingsStore } from '@/store/settingsStore';
import { colors, fontSize, spacing } from '@/theme/tokens';

export default function RequestScreen() {
  const headerHeight = useHeaderHeight();
  const db = useSQLiteContext();
  const { send, cancel, loading, response, error } = useSendRequest();
  const navigation = useNavigation();
  const [saveOpen, setSaveOpen] = useState(false);

  // Put a bookmark button in this tab's header (top right).
  // useLayoutEffect runs before the screen is painted, so the button never "pops in".
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => setSaveOpen(true)}
          hitSlop={8}
          style={styles.headerButton}
          accessibilityRole="button"
          accessibilityLabel="Save request to a collection"
        >
          <Ionicons name="bookmark-outline" size={22} color={colors.primary} />
        </Pressable>
      ),
    });
  }, [navigation]);

  async function handleSend() {
    // Read the latest values at the moment of sending. getState() doesn't subscribe,
    // so this screen doesn't re-render on every keystroke.
    const request = getRequestSnapshot();
    const outcome = await send(request, { timeoutMs: useSettingsStore.getState().timeoutMs });

    // Auto-save to history. A failed save must never break sending, so we only log it.
    if (outcome && shouldSaveToHistory(outcome)) {
      try {
        await addHistory(db, request, outcome);
      } catch (saveError) {
        console.warn('Could not save to history', saveError);
      }
    }
  }

  return (
    // Edge-to-edge Android doesn't resize the screen for the keyboard, so this view adds
    // bottom padding equal to the keyboard. The header height offset keeps the math right.
    <KeyboardAvoidingView
      style={styles.screen}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        // Lets a tap on a chip or button work even while the keyboard is open.
        keyboardShouldPersistTaps="handled"
      >
        <RequestBar loading={loading} onSend={handleSend} onCancel={cancel} />
        <RequestEditor />

        <Text style={styles.sectionTitle}>Response</Text>
        <ResponseView loading={loading} response={response} error={error} />
      </ScrollView>

      {saveOpen && (
        <SaveRequestDialog
          onClose={() => setSaveOpen(false)}
          onSaved={(collectionName) => Alert.alert('Saved', `Saved to "${collectionName}".`)}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  headerButton: { paddingHorizontal: spacing.lg },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    marginTop: spacing.md,
  },
});
