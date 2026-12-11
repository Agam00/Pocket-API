import { useState } from 'react';
import { Text, View } from 'react-native';

import { AuthPanel } from '@/components/request/AuthPanel';
import { ChecksPanel } from '@/components/request/ChecksPanel';
import { BodyEditor } from '@/components/request/BodyEditor';
import { KeyValueEditor } from '@/components/request/KeyValueEditor';
import { Chip } from '@/components/ui/Chip';
import { PillTabs } from '@/components/ui/PillTabs';
import { activeRows } from '@/features/http/activeRows';
import {
  HEADER_PRESETS,
  applyHeaderPreset,
  suggestHeaderNames,
} from '@/features/typing/headerPresets';
import { useRequestStore } from '@/store/requestStore';
import { cardStyle } from '@/theme/styles';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type EditorTab = 'params' | 'headers' | 'body' | 'auth' | 'checks';

function withCount(label: string, count: number): string {
  return count > 0 ? `${label} (${count})` : label;
}

// Params | Headers | Body | Auth | Checks tabs.
export function RequestEditor() {
  const styles = useStyles();
  // Which tab is open is UI state that only this component cares about → local useState.
  const [tab, setTab] = useState<EditorTab>('params');

  // A selector can return a computed value. A number only changes when the count changes,
  // so editing a header's *value* doesn't re-render this component.
  const paramCount = useRequestStore((state) => activeRows(state.params).length);
  const headerCount = useRequestStore((state) => activeRows(state.headers).length);
  const authType = useRequestStore((state) => state.auth.type);
  const checkCount = useRequestStore((state) => state.checks.filter((c) => c.enabled).length);

  return (
    <>
      <PillTabs
        options={[
          { value: 'params', label: withCount('Params', paramCount) },
          { value: 'headers', label: withCount('Headers', headerCount) },
          { value: 'body', label: 'Body' },
          { value: 'auth', label: authType === 'none' ? 'Auth' : 'Auth ✓' },
          { value: 'checks', label: withCount('Checks', checkCount) },
        ]}
        value={tab}
        onChange={setTab}
      />

      {/* The open section sits in a white card (design). */}
      <View style={styles.card}>
        {tab === 'params' && <ParamsPanel />}
        {tab === 'headers' && <HeadersPanel />}
        {tab === 'body' && <BodyPanel />}
        {tab === 'auth' && <AuthPanel />}
        {tab === 'checks' && <ChecksPanel />}
      </View>
    </>
  );
}

// Each panel subscribes only to the data it shows.

function ParamsPanel() {
  const params = useRequestStore((state) => state.params);
  const setParams = useRequestStore((state) => state.setParams);
  return (
    <KeyValueEditor
      rows={params}
      onChange={setParams}
      keyPlaceholder="Param"
      emptyText="No query params yet."
    />
  );
}

function HeadersPanel() {
  const styles = useStyles();
  const headers = useRequestStore((state) => state.headers);
  const setHeaders = useRequestStore((state) => state.setHeaders);
  return (
    <>
      {/* One tap adds common headers. */}
      <View style={styles.presets}>
        {HEADER_PRESETS.map((preset) => (
          <Chip
            key={preset.label}
            label={`+ ${preset.label}`}
            variant="outline"
            selected={false}
            onPress={() => setHeaders(applyHeaderPreset(headers, preset.headers))}
          />
        ))}
      </View>
      <KeyValueEditor
        rows={headers}
        onChange={setHeaders}
        keyPlaceholder="Header"
        emptyText="No headers yet."
        suggestKeys={suggestHeaderNames}
      />
    </>
  );
}

function BodyPanel() {
  const styles = useStyles();
  const method = useRequestStore((state) => state.method);
  const bodyType = useRequestStore((state) => state.bodyType);
  const body = useRequestStore((state) => state.body);
  const formFields = useRequestStore((state) => state.formFields);
  const setBodyType = useRequestStore((state) => state.setBodyType);
  const setBody = useRequestStore((state) => state.setBody);
  const setFormFields = useRequestStore((state) => state.setFormFields);

  const bodyIgnored = (method === 'GET' || method === 'HEAD') && bodyType !== 'none';

  return (
    <>
      {bodyIgnored && (
        <Text style={styles.warning}>
          {method} requests can&apos;t have a body, so it won&apos;t be sent. Switch to POST, PUT or
          PATCH.
        </Text>
      )}
      <BodyEditor
        bodyType={bodyType}
        onBodyTypeChange={setBodyType}
        body={body}
        onBodyChange={setBody}
        formFields={formFields}
        onFormFieldsChange={setFormFields}
      />
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  card: { ...cardStyle(colors), padding: 10, gap: spacing.sm },
  warning: { ...type.bodySm, color: colors.statusWarning },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
