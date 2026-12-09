import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { authOverrides } from '@/features/http/applyAuth';
import { findVariables } from '@/features/environments/variables';
import { useRequestStore } from '@/store/requestStore';
import { fonts, fontSize, spacing } from '@/theme/tokens';
import { makeStyles } from '@/theme/useTheme';
import { AUTH_TYPES, type AuthType } from '@/types/http';

const AUTH_LABELS: Record<AuthType, string> = {
  none: 'No auth',
  bearer: 'Bearer token',
  basic: 'Basic',
  'api-key': 'API key',
};

// A typed value is "safe" when it's only a {{variable}}: History then stores the name, not the secret.
function isPlainSecret(value: string): boolean {
  return value.trim() !== '' && findVariables(value).length === 0;
}

export function AuthPanel() {
  const styles = useStyles();
  const auth = useRequestStore((state) => state.auth);
  const headers = useRequestStore((state) => state.headers);
  const params = useRequestStore((state) => state.params);
  const setAuth = useRequestStore((state) => state.setAuth);
  const [showSecret, setShowSecret] = useState(false);

  const override = authOverrides({ auth, headers, params });
  const typedSecret =
    (auth.type === 'bearer' && isPlainSecret(auth.token)) ||
    (auth.type === 'basic' && isPlainSecret(auth.password)) ||
    (auth.type === 'api-key' && isPlainSecret(auth.keyValue));

  return (
    <View style={styles.container}>
      <View style={styles.chips}>
        {AUTH_TYPES.map((type) => (
          <Chip
            key={type}
            label={AUTH_LABELS[type]}
            selected={auth.type === type}
            onPress={() => setAuth({ type })}
          />
        ))}
      </View>

      {auth.type === 'none' && (
        <Text style={styles.hint}>
          This request sends no credentials. Pick a type above, or add headers yourself.
        </Text>
      )}

      {auth.type === 'bearer' && (
        <>
          <Text style={styles.label}>Token</Text>
          <Input
            value={auth.token}
            onChangeText={(token) => setAuth({ token })}
            placeholder="{{token}}"
            secureTextEntry={!showSecret}
            accessibilityLabel="Bearer token"
          />
          <Text style={styles.hint}>Sent as: Authorization: Bearer &lt;token&gt;</Text>
        </>
      )}

      {auth.type === 'basic' && (
        <>
          <Text style={styles.label}>Username</Text>
          <Input
            value={auth.username}
            onChangeText={(username) => setAuth({ username })}
            placeholder="Username"
            accessibilityLabel="Username"
          />
          <Text style={styles.label}>Password</Text>
          <Input
            value={auth.password}
            onChangeText={(password) => setAuth({ password })}
            placeholder="{{password}}"
            secureTextEntry={!showSecret}
            accessibilityLabel="Password"
          />
          <Text style={styles.hint}>
            Sent as: Authorization: Basic base64(username:password). Base64 is encoding, not
            encryption: only use it over https.
          </Text>
        </>
      )}

      {auth.type === 'api-key' && (
        <>
          <Text style={styles.label}>Key name</Text>
          <Input
            value={auth.keyName}
            onChangeText={(keyName) => setAuth({ keyName })}
            placeholder="x-api-key"
            accessibilityLabel="API key name"
          />
          <Text style={styles.label}>Value</Text>
          <Input
            value={auth.keyValue}
            onChangeText={(keyValue) => setAuth({ keyValue })}
            placeholder="{{apiKey}}"
            secureTextEntry={!showSecret}
            accessibilityLabel="API key value"
          />
          <Text style={styles.label}>Add to</Text>
          <View style={styles.chips}>
            <Chip
              label="Header"
              selected={auth.keyIn === 'header'}
              onPress={() => setAuth({ keyIn: 'header' })}
            />
            <Chip
              label="Query param"
              selected={auth.keyIn === 'query'}
              onPress={() => setAuth({ keyIn: 'query' })}
            />
          </View>
        </>
      )}

      {auth.type !== 'none' && (
        <View style={styles.row}>
          <Button
            title={showSecret ? 'Hide' : 'Show'}
            variant="secondary"
            onPress={() => setShowSecret((value) => !value)}
          />
        </View>
      )}

      {override && (
        <Text style={styles.warning}>
          Replaces the &quot;{override.key}&quot; {override.in === 'header' ? 'header' : 'param'}{' '}
          you added in the {override.in === 'header' ? 'Headers' : 'Params'} tab.
        </Text>
      )}

      {typedSecret && (
        <Text style={styles.tip}>
          🔒 Tip: save this value as a Secret in your environment and type {'{{name}}'} here. Then
          it&apos;s encrypted, and History stores only the name, not the value.
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  row: { flexDirection: 'row' },
  label: { color: colors.text, fontSize: fontSize.sm, fontFamily: fonts.semibold },
  hint: { color: colors.textMuted, fontSize: fontSize.sm },
  warning: { color: colors.warning, fontSize: fontSize.sm },
  tip: { color: colors.primary, fontSize: fontSize.sm },
}));
