import { useHeaderHeight } from 'expo-router/react-navigation';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BodyEditor } from '@/components/request/BodyEditor';
import { KeyValueEditor } from '@/components/request/KeyValueEditor';
import { ResponseView } from '@/components/response/ResponseView';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { activeRows } from '@/features/http/activeRows';
import { paramsFromUrl, urlWithParams } from '@/features/http/urlParams';
import { useSendRequest } from '@/features/http/useSendRequest';
import { colors, fontSize, spacing } from '@/theme/tokens';
import {
  HTTP_METHODS,
  METHOD_COLORS,
  type BodyType,
  type HttpMethod,
  type KeyValue,
} from '@/types/http';

type EditorTab = 'params' | 'headers' | 'body' | 'auth';

function withCount(label: string, count: number): string {
  return count > 0 ? `${label} (${count})` : label;
}

export default function RequestScreen() {
  const headerHeight = useHeaderHeight();

  const [method, setMethod] = useState<HttpMethod>('GET');
  const [url, setUrl] = useState('');
  const [editorTab, setEditorTab] = useState<EditorTab>('params');
  const [params, setParams] = useState<KeyValue[]>([]);
  const [headers, setHeaders] = useState<KeyValue[]>([]);
  const [bodyType, setBodyType] = useState<BodyType>('none');
  const [body, setBody] = useState('');
  const [formFields, setFormFields] = useState<KeyValue[]>([]);

  const { send, cancel, loading, response, error } = useSendRequest();

  // Params ↔ URL sync: whichever one the user edits, update the other to match.
  function handleUrlChange(text: string) {
    setUrl(text);
    setParams(paramsFromUrl(text, params));
  }

  function handleParamsChange(rows: KeyValue[]) {
    setParams(rows);
    setUrl(urlWithParams(url, rows));
  }

  function handleSend() {
    send({ method, url, params, headers, bodyType, body, formFields });
  }

  const editorTabs: { value: EditorTab; label: string }[] = [
    { value: 'params', label: withCount('Params', activeRows(params).length) },
    { value: 'headers', label: withCount('Headers', activeRows(headers).length) },
    { value: 'body', label: 'Body' },
    { value: 'auth', label: 'Auth' },
  ];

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
            placeholder="https://api.example.com/users"
            keyboardType="url"
            accessibilityLabel="Request URL"
          />
          {loading ? (
            <Button title="Cancel" variant="secondary" onPress={cancel} />
          ) : (
            <Button
              title="Send"
              onPress={handleSend}
              disabled={url.trim() === ''}
              accessibilityLabel={`Send ${method} request`}
            />
          )}
        </View>

        <SegmentedTabs options={editorTabs} value={editorTab} onChange={setEditorTab} />

        {editorTab === 'params' && (
          <KeyValueEditor
            rows={params}
            onChange={handleParamsChange}
            keyPlaceholder="Param"
            emptyText="No query params yet."
          />
        )}
        {editorTab === 'headers' && (
          <KeyValueEditor
            rows={headers}
            onChange={setHeaders}
            keyPlaceholder="Header"
            emptyText="No headers yet."
          />
        )}
        {editorTab === 'body' && (method === 'GET' || method === 'HEAD') && bodyType !== 'none' && (
          <Text style={styles.warning}>
            {method} requests can&apos;t have a body, so it won&apos;t be sent. Switch to POST, PUT
            or PATCH.
          </Text>
        )}
        {editorTab === 'body' && (
          <BodyEditor
            bodyType={bodyType}
            onBodyTypeChange={setBodyType}
            body={body}
            onBodyChange={setBody}
            formFields={formFields}
            onFormFieldsChange={setFormFields}
          />
        )}
        {editorTab === 'auth' && <Text style={styles.hint}>Auth settings come in Phase 5.</Text>}

        <Text style={styles.sectionTitle}>Response</Text>
        <ResponseView loading={loading} response={response} error={error} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  methods: { gap: spacing.sm },
  urlRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  urlInput: { flex: 1 },
  hint: { color: colors.textMuted, fontSize: fontSize.sm, textAlign: 'center' },
  warning: { color: '#B54708', fontSize: fontSize.sm },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
    marginTop: spacing.md,
  },
});
