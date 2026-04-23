import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import Button from './Button';
// eslint-disable-next-line no-unused-vars
const __ensureUsedSearchBar = [Modal, Pressable, ScrollView, Text, View, Button];

const SEARCH_FIELDS = {
  comics: [
    { key: 'all' },
    { key: 'title' },
    { key: 'publisher' },
    { key: 'writer' },
    { key: 'artist' },
    { key: 'series' },
    { key: 'issueNumber' },
    { key: 'isbn' },
    { key: 'year' },
  ],

  figures: [{ key: 'all' }, { key: 'title' }, { key: 'brand' }, { key: 'series' }, { key: 'wave' }],

  modelcars: [
    { key: 'all' },
    { key: 'name' },
    { key: 'brand' },
    { key: 'line' },
    { key: 'series' },
    { key: 'scale' },
    { key: 'category' },
    { key: 'material' },
    { key: 'color' },
    { key: 'year' },
  ],

  cards: [
    { key: 'all' },
    { key: 'cardName' },
    { key: 'game' },
    { key: 'setCode' },
    { key: 'setName' },
    { key: 'cardNumber' },
    { key: 'barcode' },
    { key: 'rarity' },
    { key: 'condition' },
    { key: 'graded' },
    { key: 'grade' },
  ],
};

const FIELD_LABEL = (type, key) => {
  const safeType = type || 'comics';
  const safeKey = key || 'all';
  const commonFallback = i18n.t('search.fields.common.all');
  return i18n.t(`search.fields.${safeType}.${safeKey}`, { defaultValue: commonFallback });
};

function SearchFieldBar({ theme, type, field, onChange, embed = false }) {
  const [open, setOpen] = React.useState(false);
  const { t } = useTranslation();
  const label = FIELD_LABEL(type, field);

  const opts = SEARCH_FIELDS[type] || [];

  return (
    <View style={{ paddingHorizontal: embed ? 0 : 16 }}>
      {!embed && <View style={{ height: 1, backgroundColor: theme.line }} />}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: 8,
        }}
      >
        <Text style={{ color: theme.sub }}>
          {t('search.fieldBar.current')}{' '}
          <Text style={{ fontWeight: '800', color: theme.text }}>"{label}"</Text>
        </Text>
        <Pressable onPress={() => setOpen(true)}>
          <Text
            style={{
              color: theme.primary,
              fontWeight: '800',
              textDecorationLine: 'underline',
            }}
          >
            {t('search.fieldBar.change')}
          </Text>
        </Pressable>
      </View>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1 }} onPress={() => setOpen(false)}>
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.35)',
              padding: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: '100%',
                maxWidth: 360,
                borderRadius: 12,
                padding: 12,
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.line,
              }}
            >
              <Text
                style={{
                  color: theme.text,
                  fontWeight: '800',
                  marginBottom: 8,
                }}
              >
                {t('search.fieldBar.chooseTitle')}
              </Text>
              <ScrollView style={{ maxHeight: 360 }}>
                {opts.map((o) => (
                  <Pressable
                    key={String(o.key)}
                    onPress={() => {
                      onChange(o.key);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      {
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                        backgroundColor: pressed ? theme.bg : 'transparent',
                      },
                    ]}
                  >
                    <Text style={{ color: theme.text, fontSize: 14 }}>
                      {FIELD_LABEL(type, o.key)}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <View style={{ height: 6 }} />
              <Button
                title={t('common.close')}
                color={theme.text}
                textColor={theme.bg}
                onPress={() => setOpen(false)}
              />
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default SearchFieldBar;
export { FIELD_LABEL, SEARCH_FIELDS };
