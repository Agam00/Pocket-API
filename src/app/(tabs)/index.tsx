import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useNavigation } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { CodeExportDialog } from '@/components/request/CodeExportDialog';
import { RequestBar } from '@/components/request/RequestBar';
import { RequestEditor } from '@/components/request/RequestEditor';
import { RequestSourceBanner } from '@/components/request/RequestSourceBanner';
import { TemplatePicker } from '@/components/request/TemplatePicker';
import { SaveRequestDialog } from '@/components/request/SaveRequestDialog';
import { ResponseView } from '@/components/response/ResponseView';
import { resolveChecks, runChecks, type CheckResult } from '@/features/checks/runChecks';
import { addHistory, shouldSaveToHistory } from '@/features/history/historyRepo';
import { useSendRequest } from '@/features/http/useSendRequest';
import { getRequestSnapshot, useRequestStore } from '@/store/requestStore';
import { useEnvironmentStore } from '@/store/environmentStore';
import { useSettingsStore } from '@/store/settingsStore';
import { fonts, fontSize, spacing } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';

export default function RequestScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const headerHeight = useHeaderHeight();
  const db = useSQLiteContext();
  const { send, cancel, reset, loading, response, error } = useSendRequest();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const responseY = useRef(0); // where the "Response" title sits inside the scroll content
  const navigation = useNavigation();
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

  // Put "New", "Copy as code", "Speed test" and "Save" buttons in this tab's header (top right).
  // useLayoutEffect runs before the screen is painted, so the buttons never "pop in".
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <Pressable
            onPress={confirmNewRequest}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="New request"
          >
            <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={() => setCodeOpen(true)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Copy request as code"
          >
            <Ionicons name="code-slash-outline" size={22} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/speed-test')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Speed test"
          >
            <Ionicons name="speedometer-outline" size={22} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={() => setSaveOpen(true)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Save request to a collection"
          >
            <Ionicons name="bookmark-outline" size={22} color={colors.primary} />
          </Pressable>
        </View>
      ),
    });
    // colors/styles: re-render the header buttons when the theme changes.
  }, [navigation, confirmNewRequest, colors, styles]);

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
    // bottom padding equal to the keyboard. The header height offset keeps the math right.
    <KeyboardAvoidingView
      style={styles.screen}
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        // Lets a tap on a chip or button work even while the keyboard is open.
        keyboardShouldPersistTaps="handled"
      >
        <RequestSourceBanner />
        <RequestBar loading={loading} onSend={handleSend} onCancel={cancel} />
        <TemplatePicker />
        <RequestEditor />

        <Text
          style={styles.sectionTitle}
          // onLayout tells us where this title ended up, so we can scroll to it later.
          onLayout={(event) => {
            responseY.current = event.nativeEvent.layout.y;
          }}
        >
          Response
        </Text>
        <ResponseView
          loading={loading}
          response={response}
          error={error}
          checkResults={checkResults}
        />
      </ScrollView>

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
  content: { padding: spacing.lg, gap: spacing.md },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontFamily: fonts.bold,
    marginTop: spacing.md,
  },
}));
