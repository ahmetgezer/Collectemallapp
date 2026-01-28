import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export function ViewModeChip({ theme, children, ...props }) {
  const { t } = useTranslation();
  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 16,
        backgroundColor: theme?.colors?.card || theme?.card || '#ccc',
        margin: 4,
      }}
      {...props}
    >
      <Text style={{ color: theme?.text }}>{children || t('viewModeChip.default')}</Text>
    </View>
  );
}
