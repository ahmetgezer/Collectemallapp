import { Switch, Text, View } from 'react-native';

export function SettingsRow({ label, value, onToggle, theme }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme?.line || '#ddd',
      }}
    >
      <Text style={{ fontSize: 14, color: theme?.text || '#333' }}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} />
    </View>
  );
}
