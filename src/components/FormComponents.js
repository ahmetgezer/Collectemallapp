/* eslint-disable no-unused-vars */
import { Text, View } from 'react-native';
/* eslint-enable no-unused-vars */
import styles from '../styles/styles';

/**
 * KV - Key-Value pair display component
 */
export function KV({ k, v, theme }) {
  return (
    <Text style={{ color: theme.text, fontSize: 14, marginBottom: 4 }}>
      {k}: <Text style={{ fontWeight: '600' }}>{String(v)}</Text>
    </Text>
  );
}

/**
 * Field - Conditional key-value display (only renders if value exists)
 */
export function Field({ k, v, theme }) {
  if (v == null || v === '') return null;
  return <KV k={k} v={v} theme={theme} />;
}

/**
 * Section - Card-style section container with title
 */
export function Section({ title, theme, children }) {
  const t = theme || { text: '#fff', sub: '#ccc', card: '#1e1e1e', line: '#333' };
  const baseCard =
    styles && styles.card ? styles.card : { padding: 12, borderWidth: 1, borderRadius: 12 };
  return (
    <View
      style={[
        baseCard,
        {
          backgroundColor: t.card,
          borderColor: t.line,
          marginBottom: 16,
        },
      ]}
    >
      <Text
        style={{
          color: t.sub,
          fontSize: 14,
          fontWeight: '800',
          marginBottom: 8,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
