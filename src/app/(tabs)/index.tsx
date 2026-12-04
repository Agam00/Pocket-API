import { useHeaderHeight } from 'expo-router/react-navigation';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';

import { RequestBar } from '@/components/request/RequestBar';
import { RequestEditor } from '@/components/request/RequestEditor';
import { ResponseView } from '@/components/response/ResponseView';
import { useSendRequest } from '@/features/http/useSendRequest';
import { getRequestSnapshot } from '@/store/requestStore';
import { useSettingsStore } from '@/store/settingsStore';
import { colors, fontSize, spacing } from '@/theme/tokens';

export default function RequestScreen() {
  const headerHeight = useHeaderHeight();
  const { send, cancel, loading, response, error } = useSendRequest();

  function handleSend() {
    // Read the latest values at the moment of sending. getState() doesn't subscribe,
    // so this screen doesn't re-render on every keystroke.
    send(getRequestSnapshot(), { timeoutMs: useSettingsStore.getState().timeoutMs });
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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    marginTop: spacing.md,
  },
});
