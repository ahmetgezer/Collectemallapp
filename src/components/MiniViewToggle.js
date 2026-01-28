// src/components/MiniViewToggle.js
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function MiniViewToggle({ mode, onChange, theme }) {
  const { t } = useTranslation();

  const Btn = ({ val, label, glyph }) => {
    const active = mode === val;
    return (
      <Pressable
        onPress={() => onChange(val)}
        accessibilityLabel={label}
        style={({ pressed }) => [
          {
            width: 36,
            height: 36,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: active ? theme.primary : theme.line,
            backgroundColor: active ? theme.chip : theme.card,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Text
          style={{
            fontSize: 14,
            color: active ? theme.primary : theme.text,
            fontWeight: '800',
          }}
        >
          {glyph}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Btn val="list" label={t('viewModes.list')} glyph="≡" />
      <Btn val="grid" label={t('viewModes.grid')} glyph="▦" />
      <Btn val="covers" label={t('viewModes.covers')} glyph="🖼️" />
    </View>
  );
}
