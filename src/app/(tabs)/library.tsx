import { useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CollectionsPane } from '@/components/library/CollectionsPane';
import { HistoryPane } from '@/components/library/HistoryPane';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { spacing, type } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';

type Section = 'collections' | 'history';

// Library (design 10 / 12): Collections and History share one tab with a switcher. The header's
// action depends on the section ("New collection" / "Clear all"), so each pane draws the
// header itself, with the title and switcher handed to it by `renderHeader`.
export default function LibraryScreen() {
  const styles = useStyles();
  const { top } = useSafeAreaInsets();
  const [section, setSection] = useState<Section>('collections');

  const renderHeader = (action: ReactNode) => (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={styles.title} accessibilityRole="header">
          Library
        </Text>
        {action}
      </View>
      <SegmentedTabs
        options={[
          { value: 'collections', label: 'Collections', icon: 'folder' },
          { value: 'history', label: 'History', icon: 'history' },
        ]}
        value={section}
        onChange={setSection}
      />
    </View>
  );

  return (
    <View style={[styles.screen, { paddingTop: top }]}>
      {/* Only the visible pane is mounted: it loads its data when it appears. */}
      {section === 'collections' ? (
        <CollectionsPane renderHeader={renderHeader} />
      ) : (
        <HistoryPane renderHeader={renderHeader} />
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { ...type.headlineLg, color: colors.onSurface },
}));
