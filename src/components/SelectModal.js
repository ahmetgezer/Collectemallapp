import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export function Select({ value, onChange, options = [], placeholder, theme, allowCustom, label }) {
  const { t } = useTranslation();
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch] = useState('');

  const safeOptions = Array.isArray(options) ? options.filter(Boolean) : [];
  const isOptionObject = (opt) =>
    opt && typeof opt === 'object' && ('value' in opt || 'label' in opt);
  const getOptionValue = (opt) => (isOptionObject(opt) ? opt.value : opt);
  const getOptionLabel = (opt) =>
    isOptionObject(opt) ? (opt.label ?? String(opt.value ?? '')) : opt;

  const normalizedValue = value != null ? String(value) : '';
  const hasValue = normalizedValue !== '';

  const allOptions =
    allowCustom &&
    hasValue &&
    !safeOptions.some((opt) => String(getOptionValue(opt)) === normalizedValue)
      ? [{ value: normalizedValue, label: normalizedValue }, ...safeOptions]
      : safeOptions;

  const filtered = search.trim()
    ? allOptions.filter((opt) =>
        String(getOptionLabel(opt)).toLowerCase().includes(search.toLowerCase())
      )
    : allOptions;

  const displayValue = hasValue
    ? (() => {
        const match = safeOptions.find((opt) => String(getOptionValue(opt)) === normalizedValue);
        return match ? getOptionLabel(match) : normalizedValue;
      })()
    : '';

  return (
    <View>
      {!!label && (
        <Text style={{ fontSize: 12, color: theme.sub, marginBottom: 6, fontWeight: '700' }}>
          {label}
        </Text>
      )}

      <Pressable
        onPress={() => setShowPicker(true)}
        style={({ pressed }) => ({
          borderWidth: 1,
          borderColor: theme.line || '#ccc',
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          backgroundColor: theme.bgAlts || '#f5f5f5',
          opacity: pressed ? 0.9 : 1,
        })}
      >
        <Text style={{ color: value ? theme.text : theme.sub }}>
          {value ? displayValue : placeholder || t('common.select')}
        </Text>
      </Pressable>

      <Modal
        visible={showPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPicker(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.35)',
            padding: 16,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 380,
              maxHeight: '80%',
              backgroundColor: theme.card || '#fff',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 12,
              overflow: 'hidden',
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 8 }}>
              {label || placeholder || t('common.selection')}
            </Text>

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={t('common.searchPlaceholder')}
              placeholderTextColor={theme.sub}
              style={{
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                color: theme.text,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                marginBottom: 8,
              }}
            />

            <ScrollView style={{ maxHeight: 320 }}>
              {filtered.length === 0 ? (
                <Text style={{ color: theme.sub, textAlign: 'center', paddingVertical: 16 }}>
                  {t('common.noResults')}
                </Text>
              ) : (
                filtered.map((opt, idx) => {
                  const labelText = getOptionLabel(opt);
                  const nextValue = getOptionValue(opt);
                  const isActive = hasValue && String(nextValue) === normalizedValue;
                  return (
                    <Pressable
                      key={`${String(nextValue)}-${idx}`}
                      onPress={() => {
                        onChange(nextValue);
                        setShowPicker(false);
                        setSearch('');
                      }}
                      style={({ pressed }) => ({
                        paddingHorizontal: 10,
                        paddingVertical: 10,
                        borderRadius: 8,
                        borderWidth: 1,
                        marginBottom: 8,
                        backgroundColor: isActive ? theme.chip || '#e0e0e0' : theme.card,
                        borderColor: theme.line,
                        opacity: pressed ? 0.85 : 1,
                      })}
                    >
                      <Text style={{ color: theme.text, fontWeight: '600' }}>{labelText}</Text>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>

            <View style={{ height: 8 }} />

            <Pressable
              onPress={() => {
                setShowPicker(false);
                setSearch('');
              }}
              style={({ pressed }) => ({
                padding: 12,
                borderRadius: 8,
                backgroundColor: theme.text || '#000',
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={{ color: theme.bg || '#fff', textAlign: 'center', fontWeight: '600' }}>
                {t('common.close')}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export const SelectInput = Select;
export default Select;
