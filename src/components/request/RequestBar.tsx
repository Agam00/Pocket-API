import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { useRequestStore } from '@/store/requestStore';
import { spacing } from '@/theme/tokens';
import { HTTP_METHODS, METHOD_COLORS } from '@/types/http';

type RequestBarProps = {
  loading: boolean;
  onSend: () => void;
  onCancel: () => void;
};

// Method chips + URL + Send/Cancel.
export function RequestBar({ loading, onSend, onCancel }: RequestBarProps) {
  // Each selector picks ONE thing. This component re-renders only when the method or the URL
  // changes, not when you type in a header or the body.
  const method = useRequestStore((state) => state.method);
  const url = useRequestStore((state) => state.url);
  const setMethod = useRequestStore((state) => state.setMethod);
  const setUrl = useRequestStore((state) => state.setUrl);

  return (
    <>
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
          onChangeText={setUrl}
          placeholder="https://api.example.com/users"
          keyboardType="url"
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
    </>
  );
}

const styles = StyleSheet.create({
  methods: { gap: spacing.sm },
  urlRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  urlInput: { flex: 1 },
});
