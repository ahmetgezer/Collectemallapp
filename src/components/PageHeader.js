import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function PageHeader({ theme, title, onBack, right }) {
  const { t } = useTranslation();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.line,
        marginBottom: 12,
      }}
    >
      <Pressable onPress={onBack} disabled={!onBack}>
        <Text style={{ color: theme.primary, fontWeight: '800' }}>{`< ${t('common.back')}`}</Text>
      </Pressable>
      <Text style={{ color: theme.text, fontWeight: '900', fontSize: 18 }}>{title}</Text>
      <View style={{ minWidth: 60, alignItems: 'flex-end' }}>{right || <View />}</View>
    </View>
  );
}
