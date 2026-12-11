import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { EnvironmentPicker } from '@/components/environments/EnvironmentPicker';
import { CodeExportDialog } from '@/components/request/CodeExportDialog';
import { RequestBar } from '@/components/request/RequestBar';
import { RequestEditor } from '@/components/request/RequestEditor';
import { RequestSourceBanner } from '@/components/request/RequestSourceBanner';
import { TemplatePicker } from '@/components/request/TemplatePicker';
import { SaveRequestDialog } from '@/components/request/SaveRequestDialog';
import { SendDock } from '@/components/request/SendDock';
import { IconButton } from '@/components/ui/IconButton';
import { ResponseView } from '@/components/response/ResponseView';
import { resolveChecks, runChecks, type CheckResult } from '@/features/checks/runChecks';
import { addHistory, shouldSaveToHistory } from '@/features/history/historyRepo';
import { useSendRequest } from '@/features/http/useSendRequest';
import { getRequestSnapshot, useRequestStore } from '@/store/requestStore';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';
import { radius, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

export default function RequestScreen() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const db = useSQLiteContext();
  const { send, cancel, reset, loading, response, error } = useSendRequest();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const responseY = useRef(0); // where the "Response" title sits inside the scroll content
  const [saveOpen, setSaveOpen] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  // Results of the checks for the LAST response (they belong to that Send, not to later edits).
  const [checkResults, setCheckResults] = useState<CheckResult[]>([]);

  // "New request": clear the editor and the last response. Asks first only if there's
  // something to lose (sent requests are safe in History anyway).
  // useCallback keeps the same function between renders, so the header effect below
  // doesn't re-run for nothing.
  const confirmNewRequest = useCallback(() => {
    function startNewRequest() {
      useRequestStore.getState().reset();
      reset();
      setCheckResults([]);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
    const { url, body } = useRequestStore.getState();
    if (url.trim() === '' && body.trim() === '') return startNewRequest();
    Alert.alert('Start a new request?', 'The current one will be cleared.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'New request', style: 'destructive', onPress: startNewRequest },
    ]);
  }, [reset]);

  async function handleSend() {
    // Read the latest values at the moment of sending. getState() doesn't subscribe,
    // so this screen doesn't re-render on every keystroke.
    const request = getRequestSnapshot();
    const variables = useEnvironmentStore.getState().variables; // fills in {{baseUrl}}, {{token}}...
    setCheckResults([]);
    const outcome = await send(request, {
      timeoutMs: useSettingsStore.getState().timeoutMs,
      variables,
    });

    // Judge the response with the checks as they were when Send was tapped.
    if (outcome && 'response' in outcome) {
      setCheckResults(runChecks(resolveChecks(request.checks, variables), outcome.response));
    }

    // Bring the result into view instead of making the user scroll down to find it.
    if (outcome) scrollRef.current?.scrollTo({ y: responseY.current, animated: true });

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
    // bottom padding equal to the keyboard.
    <KeyboardAvoidingView style={[styles.screen, { paddingTop: insets.top }]} behavior="padding">
      {/* Top row (design): environment pill on the left, round actions on the right. */}
      <View style={styles.header}>
        <EnvironmentPicker />
        <View style={styles.actions}>
          <IconButton
            icon="note-add"
            onPress={confirmNewRequest}
            accessibilityLabel="New request"
          />
          <IconButton
            icon="code"
            onPress={() => setCodeOpen(true)}
            accessibilityLabel="Copy request as code"
          />
          <IconButton
            icon="speed"
            onPress={() => router.push('/speed-test')}
            accessibilityLabel="Speed test"
          />
          <IconButton
            icon="bookmark-add"
            onPress={() => setSaveOpen(true)}
            accessibilityLabel="Save request to a collection"
          />
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        // Lets a tap on a chip or button work even while the keyboard is open.
        keyboardShouldPersistTaps="handled"
      >
        <RequestSourceBanner onUpdate={() => setSaveOpen(true)} />
        <RequestBar loading={loading} onSend={handleSend} />
        <TemplatePicker />
        <RequestEditor />

        {/* The response "sheet": rounded top, a handle bar, everything about the result. */}
        <View
          style={styles.sheet}
          // onLayout tells us where the sheet ended up, so we can scroll to it after Send.
          onLayout={(event) => {
            responseY.current = event.nativeEvent.layout.y;
          }}
        >
          <View style={styles.handle} />
          <ResponseView
            loading={loading}
            response={response}
            error={error}
            checkResults={checkResults}
            onCancel={cancel}
          />
        </View>
      </ScrollView>

      <SendDock loading={loading} onSend={handleSend} onCancel={cancel} />

      {codeOpen && <CodeExportDialog onClose={() => setCodeOpen(false)} />}
      {saveOpen && (
        <SaveRequestDialog
          onClose={() => setSaveOpen(false)}
          onSaved={(title, message) => Alert.alert(title, message)}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  actions: { flexDirection: 'row', gap: spacing.xs },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: 10 },
  sheet: {
    marginTop: spacing.xs,
    padding: 14,
    gap: 10,
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderBottomLeftRadius: radius.md,
    borderBottomRightRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.outlineVariant,
  },
}));
