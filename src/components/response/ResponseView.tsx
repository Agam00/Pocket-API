import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Character } from '@/components/ui/Character';
import { SearchBar } from '@/components/ui/SearchBar';
import { StatusBadge } from '@/components/ui/Pills';
import { summarize, type CheckResult } from '@/features/checks/runChecks';
import { formatMarkup } from '@/features/format/formatMarkup';
import { detectFileType, hexDump } from '@/features/format/hexDump';
import { statusLabel } from '@/features/http/statusColor';
import type { HttpResponse, RequestError } from '@/features/http/types';
import { searchText, type Segment } from '@/features/search/searchText';
import { useRequestStore } from '@/store/requestStore';
import { radius, spacing, TOUCH, type } from '@/theme/tokens';
import { makeStyles, useTheme } from '@/theme/useTheme';
import { formatBytes, formatDuration } from '@/utils/format';

// Very large bodies make <Text> slow, so we only show the start.
const MAX_BODY_CHARS = 50_000;
// Formatting huge markup on the phone would freeze the screen: show those raw.
const MAX_FORMAT_CHARS = 300_000;

type ResponseTab = 'body' | 'headers' | 'checks';

type ResponseViewProps = {
  loading: boolean;
  response: HttpResponse | null;
  error: RequestError | null;
  checkResults?: CheckResult[];
  onCancel?: () => void;
};

// Everything inside the response sheet (design screens 2, 3, 5, 6): ready / sending / error /
// the result. The character tells you at a glance which of those you're looking at.
export function ResponseView({
  loading,
  response,
  error,
  checkResults = [],
  onCancel,
}: ResponseViewProps) {
  const styles = useStyles();

  if (loading) return <SendingCard onCancel={onCancel} />;

  if (error) {
    const offline = NO_CONNECTION.has(error.kind);
    return (
      <View
        style={[styles.stateCard, offline ? styles.errorCard : styles.warningCard]}
        accessibilityRole="alert"
      >
        {/* The mechanic for "couldn't reach it", the detective for "the request is wrong". */}
        <Character who={offline ? 'mechanic' : 'detective'} size={56} />
        <View style={styles.stateText}>
          <Text style={[styles.stateTitle, offline ? styles.onError : styles.onWarning]}>
            {ERROR_TITLES[error.kind]}
          </Text>
          <Text style={[styles.stateBody, offline ? styles.onError : styles.onWarning]}>
            {error.message}
          </Text>
        </View>
      </View>
    );
  }

  if (!response) {
    return (
      <Character
        who="coder"
        title="Ready when you are"
        says="Pick a template or type a URL, then tap Send."
      />
    );
  }

  // `key` gives each response a fresh panel: tab and "Copied" state reset on every send.
  return (
    <ResponsePanel
      key={`${response.url}-${response.durationMs}`}
      response={response}
      checkResults={checkResults}
    />
  );
}

// "Sending request…" with the astronaut, the request line and a Cancel button (design 6).
function SendingCard({ onCancel }: { onCancel?: () => void }) {
  const styles = useStyles();
  const method = useRequestStore((state) => state.method);
  const url = useRequestStore((state) => state.url);
  return (
    <View style={styles.sendingRow}>
      <Character who="astronaut" size={56} />
      <View style={styles.stateText}>
        <Text style={styles.titleText}>Sending…</Text>
        <Text style={styles.monoMuted} numberOfLines={1}>
          {method} {url}
        </Text>
      </View>
      {onCancel && (
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel"
          style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      )}
    </View>
  );
}

function ResponsePanel({
  response,
  checkResults,
}: {
  response: HttpResponse;
  checkResults: CheckResult[];
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  const checks = summarize(checkResults);
  const allPassed = checks.passed === checks.total;
  // A failed check is the most important news: open the Checks tab straight away.
  const [tab, setTab] = useState<ResponseTab>(checks.total > 0 && !allPassed ? 'checks' : 'body');
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState(''); // search inside the body
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear the "Copied" timer if the panel disappears first.
  useEffect(() => {
    return () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);

  const headerEntries = Object.entries(response.headers);
  const body = response.isBinary ? '' : prettyBody(response.bodyText, response.contentType);
  const truncated = body.endsWith(TRUNCATED_MARK);
  const failed = checkResults.filter((r) => !r.passed);

  // What the Copy button copies depends on the open tab.
  const copyText =
    tab === 'body'
      ? body
      : tab === 'headers'
        ? headerEntries.map(([name, value]) => `${name}: ${value}`).join('\n')
        : checkResults
            .map((r) => `${r.passed ? '✅' : '❌'} ${r.label}${r.passed ? '' : ` (${r.actual})`}`)
            .join('\n');

  async function handleCopy() {
    await Clipboard.setStringAsync(copyText);
    setCopied(true);
    if (copiedTimer.current) clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 1500);
  }

  const tabs: { value: ResponseTab; label: string }[] = [
    { value: 'body', label: 'Body' },
    { value: 'headers', label: `Headers (${headerEntries.length})` },
    ...(checks.total > 0
      ? [{ value: 'checks' as const, label: `Checks ${checks.passed}/${checks.total}` }]
      : []),
  ];

  return (
    <>
      {/* The celebration (or the bad news), with its character (design 3 and 6). */}
      {checks.total > 0 &&
        (allPassed ? (
          <View style={[styles.banner, styles.successBanner]}>
            <Character who="hero" size={48} />
            <View style={styles.stateText}>
              <Text style={[styles.titleText, styles.onSuccess]}>
                {checks.total === 1 ? 'Your check passed!' : `All ${checks.total} checks passed!`}
              </Text>
              <Text style={[styles.stateBody, styles.onSuccess]} numberOfLines={2}>
                {checkResults.map((r) => r.label).join(' • ')}
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.banner, styles.warningCard]}>
            <Character who="detective" size={48} />
            <View style={styles.stateText}>
              <Text style={[styles.titleText, styles.onWarning]}>
                {failed.length} of {checks.total} {checks.total === 1 ? 'check' : 'checks'} failed
              </Text>
              <Text style={[styles.stateBody, styles.onWarning]} numberOfLines={2}>
                {failed[0]?.label}: {failed[0]?.actual}
              </Text>
            </View>
          </View>
        ))}

      {/* Result row: status badge · time · size · checks · Copy (design 3). */}
      <View style={styles.resultRow}>
        <View style={styles.meta}>
          <StatusBadge
            status={response.status}
            label={statusLabel(response.status, response.statusText)}
          />
          <Text style={styles.monoMuted}>{formatDuration(response.durationMs)}</Text>
          <Text style={styles.monoMuted}>{formatBytes(response.sizeBytes)}</Text>
          {checks.total > 0 && (
            <Text
              style={[styles.monoMd, { color: allPassed ? colors.statusSuccess : colors.error }]}
              accessibilityLabel={`${checks.passed} of ${checks.total} checks passed`}
            >
              {allPassed ? '✓' : '✗'} {checks.passed}/{checks.total}
            </Text>
          )}
        </View>
        <Pressable
          onPress={handleCopy}
          disabled={copyText === ''}
          accessibilityRole="button"
          accessibilityLabel={`Copy response ${tab}`}
          style={({ pressed }) => [
            styles.copy,
            copyText === '' && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <MaterialIcons name="content-copy" size={16} color={colors.onSurface} />
          <Text style={styles.copyText}>{copied ? 'Copied ✓' : 'Copy'}</Text>
        </Pressable>
      </View>

      <Text style={styles.monoMuted} numberOfLines={1}>
        {response.url}
      </Text>

      {/* Body · Headers · Checks: equal pills, the open one solid (design 5). */}
      <View style={styles.tabs} accessibilityRole="tablist">
        {tabs.map((option) => {
          const selected = option.value === tab;
          return (
            <Pressable
              key={option.value}
              onPress={() => setTab(option.value)}
              accessibilityRole="tab"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              style={[styles.tab, selected && styles.tabSelected]}
            >
              <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'body' &&
        (response.isBinary ? (
          <BinaryBody response={response} />
        ) : body === '' ? (
          <Text style={styles.muted}>Empty body.</Text>
        ) : (
          <BodyWithSearch
            body={body}
            query={query}
            onQueryChange={setQuery}
            truncated={truncated}
          />
        ))}

      {tab === 'headers' &&
        (headerEntries.length === 0 ? (
          <Text style={styles.muted}>No headers.</Text>
        ) : (
          <View style={styles.listCard}>
            {headerEntries.map(([name, value]) => (
              <View key={name} style={styles.headerRow}>
                <Text style={styles.headerName} selectable>
                  {name}
                </Text>
                <Text style={styles.headerValue} selectable>
                  {value}
                </Text>
              </View>
            ))}
          </View>
        ))}

      {tab === 'checks' && (
        <View style={styles.checkList}>
          {checkResults.map((result) => (
            <View
              key={result.id}
              style={[styles.checkRow, result.passed ? styles.checkPass : styles.checkFail]}
              // accessible: read the row as ONE sentence ("Failed: Status equals 404, got 200")
              // instead of separate bits. Android ignores the label without it.
              accessible
              accessibilityLabel={`${result.passed ? 'Passed' : 'Failed'}: ${result.label}${result.passed ? '' : `, ${result.actual}`}`}
            >
              <Text style={[styles.checkLabel, !result.passed && styles.onError]}>
                {result.passed ? '✅' : '❌'} {result.label}
              </Text>
              <Text style={[styles.checkActual, result.passed ? styles.secondary : styles.onError]}>
                {result.actual}
              </Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}

// The body with a search field (design 5). While searching, only matching lines are shown,
// numbered, with the matches highlighted: easier on a phone than scrolling a long JSON.
function BodyWithSearch({
  body,
  query,
  onQueryChange,
  truncated,
}: {
  body: string;
  query: string;
  onQueryChange: (query: string) => void;
  truncated: boolean;
}) {
  const styles = useStyles();
  // Derived during render: recomputed only when body/query change (cheap, even for 50 KB).
  const result = searchText(body, query);
  const matches =
    result === null
      ? undefined
      : `${result.matchCount} ${result.matchCount === 1 ? 'match' : 'matches'}`;

  return (
    <View style={styles.bodyArea}>
      <SearchBar
        value={query}
        onChangeText={onQueryChange}
        placeholder="Search in body"
        variant="soft"
        mono
        trailing={matches}
      />
      {truncated && (
        <View style={styles.truncated}>
          <Text style={[styles.stateBody, styles.onWarning]}>
            Showing the first {Math.round(MAX_BODY_CHARS / 1000)} K characters
          </Text>
          <Text style={[styles.labelSm, styles.onWarning]}>Truncated</Text>
        </View>
      )}
      {result === null ? (
        <View style={styles.codeBox}>
          <Text style={styles.code} selectable>
            {body}
          </Text>
        </View>
      ) : result.matchCount === 0 ? (
        <Text style={styles.muted}>No matches.</Text>
      ) : (
        <View style={styles.codeBox}>
          <Text style={styles.muted}>
            {result.matchCount} {result.matchCount === 1 ? 'match' : 'matches'} in{' '}
            {result.lineCount} {result.lineCount === 1 ? 'line' : 'lines'}
            {result.truncated ? ` (showing the first ${result.lines.length})` : ''}
          </Text>
          {result.lines.map((line) => (
            <View key={line.lineNumber} style={styles.matchLine}>
              <Text style={[styles.code, styles.lineNumber]}>
                {String(line.lineNumber).padStart(2, '0')}
              </Text>
              <Text style={[styles.code, styles.lineText]} selectable>
                {/* Leading spaces (JSON indentation) only waste width in this list. */}
                {trimLeadingSpace(line.segments).map((segment, i) =>
                  segment.match ? (
                    <Text key={i} style={styles.highlight}>
                      {segment.text}
                    </Text>
                  ) : (
                    segment.text
                  ),
                )}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// Binary bodies (images, PDFs, zips): what kind of file it probably is, and its first bytes
// as a hex dump (design 6).
function BinaryBody({ response }: { response: HttpResponse }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const preview = response.binaryPreview ?? new Uint8Array();
  const fileType = detectFileType(preview);
  return (
    <View style={styles.bodyArea}>
      <View style={styles.binaryTitle}>
        <MaterialIcons name="image" size={22} color={colors.tertiary} />
        <Text style={[styles.titleText, styles.flex]}>
          {fileType ? `Looks like a ${fileType}` : 'Binary response'}
        </Text>
        <Text style={styles.monoMuted}>{formatBytes(response.sizeBytes)}</Text>
      </View>
      <Text style={styles.muted}>{response.contentType || 'unknown type'}</Text>
      {preview.length > 0 && (
        <>
          <View style={styles.codeBox}>
            <ScrollView horizontal nestedScrollEnabled>
              <Text style={[styles.code, styles.hex]} selectable accessibilityLabel="Hex dump">
                {hexDump(preview)}
              </Text>
            </ScrollView>
          </View>
          <Text style={styles.muted}>
            First {preview.length} of {response.sizeBytes} bytes.
          </Text>
        </>
      )}
    </View>
  );
}

function trimLeadingSpace(segments: Segment[]): Segment[] {
  const [first, ...rest] = segments;
  if (!first || first.match) return segments;
  return [{ ...first, text: first.text.trimStart() }, ...rest];
}

// Errors where the request never reached a server (vs. a problem with the request itself).
const NO_CONNECTION = new Set<RequestError['kind']>(['network', 'timeout']);

const ERROR_TITLES: Record<RequestError['kind'], string> = {
  'invalid-url': 'Invalid URL',
  'invalid-json': 'Invalid JSON body',
  'unknown-variable': 'Unknown variable',
  timeout: 'Request timed out',
  cancelled: 'Cancelled',
  network: "Couldn't reach the server",
};

const TRUNCATED_MARK = '\n\n… (truncated)';

// JSON gets indented; XML/HTML one tag per line; everything else is shown as it came.
function prettyBody(text: string, contentType: string): string {
  let result = text;
  if (contentType.includes('json')) {
    try {
      result = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Server said JSON but sent something else. Show it raw.
    }
  } else if (/xml|html/.test(contentType) && text.length <= MAX_FORMAT_CHARS) {
    // XML / HTML: one tag per line, indented. formatMarkup never throws.
    result = formatMarkup(text);
  }
  if (result.length > MAX_BODY_CHARS) {
    return `${result.slice(0, MAX_BODY_CHARS)}${TRUNCATED_MARK}`;
  }
  return result;
}

const useStyles = makeStyles((colors) => ({
  flex: { flex: 1 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
  // ---- states ----
  sendingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: 14,
    borderRadius: radius.md,
  },
  errorCard: { backgroundColor: colors.errorContainer },
  warningCard: { backgroundColor: colors.statusWarningContainer },
  stateText: { flex: 1, gap: 2 },
  titleText: { ...type.titleMd, color: colors.onSurface },
  stateTitle: { ...type.titleMd },
  stateBody: { ...type.bodySm },
  onError: { color: colors.onErrorContainer },
  onWarning: { color: colors.onStatusWarningContainer },
  onSuccess: { color: colors.onStatusSuccessContainer },
  secondary: { color: colors.secondary },
  cancel: {
    minHeight: TOUCH,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    justifyContent: 'center',
    backgroundColor: colors.error,
  },
  cancelText: { ...type.labelLg, color: colors.onError },
  // ---- result ----
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: radius.md,
  },
  successBanner: { backgroundColor: colors.statusSuccessContainer },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap', flex: 1 },
  monoMd: { ...type.monoMd },
  monoMuted: { ...type.monoSm, color: colors.onSurfaceVariant },
  labelSm: { ...type.labelSm },
  copy: {
    minHeight: TOUCH,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceContainer,
  },
  copyText: { ...type.labelLg, color: colors.onSurface },
  tabs: { flexDirection: 'row', gap: 6 },
  tab: {
    flex: 1,
    minHeight: TOUCH,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 4,
  },
  tabSelected: { backgroundColor: colors.primary },
  tabText: { ...type.labelLg, color: colors.onSurfaceVariant },
  tabTextSelected: { color: colors.onPrimary },
  // ---- body ----
  bodyArea: { gap: spacing.sm },
  truncated: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.default,
    backgroundColor: colors.statusWarningContainer,
  },
  codeBox: {
    padding: spacing.md,
    gap: 2,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLow,
  },
  code: { ...type.monoSm, lineHeight: 20, color: colors.onSurface },
  hex: { color: colors.onSurfaceVariant },
  matchLine: { flexDirection: 'row', gap: spacing.md },
  lineNumber: { color: colors.outline, minWidth: 22 },
  lineText: { flex: 1 },
  highlight: { backgroundColor: colors.primary, color: colors.onPrimary },
  muted: { ...type.bodySm, color: colors.onSurfaceVariant },
  binaryTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  // ---- headers ----
  listCard: {
    padding: spacing.md,
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainer,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  headerName: { ...type.monoSm, color: colors.secondary, flexShrink: 0, maxWidth: '45%' },
  headerValue: { ...type.monoSm, color: colors.onSurface, flex: 1, textAlign: 'right' },
  // ---- checks ----
  checkList: { gap: 6 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: spacing.sm,
    borderRadius: radius.default,
  },
  checkPass: { backgroundColor: colors.surfaceContainerHigh },
  checkFail: { backgroundColor: colors.errorContainer },
  checkLabel: { ...type.bodySm, color: colors.onSurface, flex: 1 },
  checkActual: { ...type.monoSm },
}));
