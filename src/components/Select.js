/* eslint-disable no-unused-vars */
import React from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from './Button';

export default function Select({
  label,
  value,
  onChange,
  options = [],
  theme,
  placeholder,
  allowCustom = true,
}) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  const [custom, setCustom] = React.useState('');

  const safeOptions = Array.isArray(options) ? options.filter(Boolean) : [];
  const isOptionObject = (opt) =>
    opt && typeof opt === 'object' && ('value' in opt || 'label' in opt);
  const getOptionValue = (opt) => (isOptionObject(opt) ? opt.value : opt);
  const getOptionLabel = (opt) =>
    isOptionObject(opt) ? (opt.label ?? String(opt.value ?? '')) : opt;
  const filtered = safeOptions.filter((o) =>
    String(getOptionLabel(o)).toLowerCase().includes(q.trim().toLowerCase())
  );

  const displayValue = React.useMemo(() => {
    if (!value) return '';
    const match = safeOptions.find((opt) => getOptionValue(opt) === value);
    return match ? getOptionLabel(match) : value;
  }, [value, safeOptions]);

  const close = () => {
    setOpen(false);
    setQ('');
    setCustom('');
  };

  const resolvedPlaceholder = placeholder ?? t('common.select');

  return (
    <View>
      {!!label && (
        <Text
          style={{
            fontSize: 12,
            color: theme.sub,
            marginBottom: 6,
            fontWeight: '700',
          }}
        >
          {label}
        </Text>
      )}

      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          {
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.bgAlts,
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Text style={{ color: value ? theme.text : theme.sub }}>
          {value ? displayValue : resolvedPlaceholder}
        </Text>
        <Text style={{ color: theme.sub }}>▾</Text>
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={close}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.35)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <View
            style={[
              {
                width: '100%',
                maxWidth: 380,
                maxHeight: '80%',
                borderRadius: 12,
                padding: 12,
              },
              {
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.line,
              },
            ]}
          >
            <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 8 }}>
              {label || t('common.selection')}
            </Text>

            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder={t('common.searchPlaceholder')}
              placeholderTextColor={theme.sub}
              style={[
                {
                  borderWidth: 1,
                  borderColor: theme.line,
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  marginBottom: 8,
                },
              ]}
            />

            <ScrollView style={{ maxHeight: 320 }}>
              {filtered.map((opt, idx) => {
                const labelText = getOptionLabel(opt);
                const nextValue = getOptionValue(opt);
                return (
                  <Pressable
                    key={`${String(nextValue)}-${idx}`}
                    onPress={() => {
                      onChange(nextValue);
                      close();
                    }}
                    style={({ pressed }) => [
                      {
                        paddingHorizontal: 10,
                        paddingVertical: 10,
                        borderRadius: 8,
                        borderWidth: 1,
                        marginBottom: 8,
                        backgroundColor: theme.card,
                        borderColor: theme.line,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text style={{ color: theme.text, fontWeight: '600' }}>{labelText}</Text>
                  </Pressable>
                );
              })}
              {filtered.length === 0 && (
                <Text
                  style={{
                    color: theme.sub,
                    textAlign: 'center',
                    paddingVertical: 10,
                  }}
                >
                  {t('common.noResults')}
                </Text>
              )}
            </ScrollView>

            {allowCustom && (
              <>
                <Text
                  style={{
                    color: theme.sub,
                    marginTop: 8,
                    marginBottom: 4,
                    fontSize: 12,
                  }}
                >
                  {t('common.customValue')}
                </Text>
                <TextInput
                  value={custom}
                  onChangeText={setCustom}
                  placeholder={t('common.typeManually')}
                  placeholderTextColor={theme.sub}
                  style={[
                    {
                      borderWidth: 1,
                      borderColor: theme.line,
                      backgroundColor: theme.bg,
                      color: theme.text,
                      borderRadius: 10,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      marginBottom: 8,
                    },
                  ]}
                />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Button
                    title={t('common.clear')}
                    color={theme.text}
                    textColor={theme.bg}
                    onPress={() => {
                      onChange('');
                      close();
                    }}
                  />
                  <Button
                    title={t('common.save')}
                    onPress={() => {
                      if (custom.trim()) onChange(custom.trim());
                      close();
                    }}
                  />
                </View>
              </>
            )}

            <View style={{ height: 8 }} />
            <Button
              title={t('common.close')}
              color={theme.text}
              textColor={theme.bg}
              onPress={close}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
