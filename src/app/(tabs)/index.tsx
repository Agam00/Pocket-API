import { StyleSheet, Text, View } from 'react-native';

export default function RequestScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Request builder</Text>
      <Text style={styles.subtitle}>Method, URL, params, headers and body will go here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  title: { fontSize: 20, fontWeight: '600' },
  subtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
});
