import AsyncStorage from '@react-native-async-storage/async-storage';
/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import styles from '../styles';

const selectInputDismissers = new Set();

export function dismissAllSelectInputs() {
  selectInputDismissers.forEach((fn) => {
    try {
      fn?.();
    } catch (e) {
      // ignore
    }
  });
}

export default function SelectInput({
  label,
  value,
  onChange,
  options = [],
  placeholder,
  theme = {
    text: '#111',
    sub: '#888',
    card: '#fff',
    line: '#ddd',
    bg: '#000',
  },
  allowCustom = false, // sadece belirli alanlarda aktif olacak
  storageKey,
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value || '');
  const [customs, setCustoms] = useState([]);
  const inputRef = useRef(null);
  const effectivePlaceholder = placeholder ?? t('common.select');
  const isOptionObject = (opt) =>
    opt && typeof opt === 'object' && ('value' in opt || 'label' in opt);
  const getOptionValue = (opt) => (isOptionObject(opt) ? opt.value : opt);
  const getOptionLabel = (opt) =>
    isOptionObject(opt) ? (opt.label ?? String(opt.value ?? '')) : opt;

  useEffect(() => {
    const close = () => setOpen(false);
    selectInputDismissers.add(close);
    return () => selectInputDismissers.delete(close);
  }, []);

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => sub.remove();
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!storageKey) return;
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        const arr = raw ? JSON.parse(raw) : [];
        if (mounted && Array.isArray(arr)) setCustoms(arr);
      } catch (e) {
        console.log('SelectInput load error:', e);
      }
    })();
    return () => (mounted = false);
  }, [storageKey]);

  const saveCustom = async (text) => {
    if (!storageKey) return;
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    const merged = Array.from(new Set([...(customs || []), trimmed]));
    setCustoms(merged);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(merged));
    } catch (e) {
      console.log('SelectInput save error:', e);
    }
  };

  const data = useMemo(() => {
    const base = Array.isArray(options) ? options.filter(Boolean) : [];
    if (!allowCustom) return base;

    const baseLabels = base.map((opt) => getOptionLabel(opt));
    const extra = Array.isArray(customs) ? customs.filter(Boolean) : [];
    const merged = Array.from(new Set([...baseLabels, ...extra]));
    const sorted = merged;
    const q = (query || '').toLowerCase();
    return q ? sorted.filter((i) => String(i).toLowerCase().includes(q)) : sorted;
  }, [options, customs, query, allowCustom]);

  const displayValue = useMemo(() => {
    if (!value) return '';
    const base = Array.isArray(options) ? options.filter(Boolean) : [];
    const match = base.find((opt) => getOptionValue(opt) === value);
    return match ? getOptionLabel(match) : value;
  }, [options, value]);

  useEffect(() => {
    if (!allowCustom) return;
    setQuery(value || '');
  }, [value, allowCustom]);

  if (!allowCustom) {
    return (
      <View style={{ marginBottom: 12, position: 'relative' }}>
        {label ? <Text style={[styles.label, { color: theme.sub }]}>{label}</Text> : null}

        <Pressable
          onPress={() => setOpen((v) => !v)}
          style={{
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: value ? theme.text : theme.sub, fontSize: 13 }}>
            {value ? displayValue : effectivePlaceholder}
          </Text>
        </Pressable>

        {open ? (
          <View
            style={{
              position: 'absolute',
              top: 52, // directly below input
              left: 0,
              right: 0,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.card,
              borderRadius: 8,
              maxHeight: 360, // taller dropdown
              zIndex: 9999,
              elevation: 20, // Android
              overflow: 'hidden',
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              style={{ maxHeight: 360 }}
            >
              {data.map((item, idx) => {
                const label = getOptionLabel(item);
                const nextValue = getOptionValue(item);
                return (
                  <Pressable
                    key={`${nextValue}-${idx}`}
                    onPress={() => {
                      onChange?.(nextValue);
                      setOpen(false);
                    }}
                    style={({ pressed }) => ({
                      paddingHorizontal: 12,
                      paddingVertical: 12,
                      backgroundColor: pressed ? theme.line : 'transparent',
                    })}
                  >
                    <Text style={{ color: theme.text, fontSize: 13 }}>{label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={[styles.label, { color: theme.sub }]}>{label}</Text> : null}

      <TextInput
        ref={inputRef}
        value={query}
        onChangeText={(t) => {
          setQuery(t);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        placeholder={effectivePlaceholder}
        placeholderTextColor={theme.sub}
        style={{
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card,
          color: theme.text,
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 12,
          fontSize: 13,
        }}
      />

      {open ? (
        <View
          style={{
            marginTop: 8,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            borderRadius: 8,
            maxHeight: 220,
            overflow: 'hidden',
          }}
        >
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{ maxHeight: 360 }}
          >
            {data.map((item, idx) => (
              <Pressable
                key={`${item}-${idx}`}
                onPress={() => {
                  onChange?.(item);
                  setQuery(item);
                  setOpen(false);
                  Keyboard.dismiss();
                }}
                style={({ pressed }) => ({
                  paddingHorizontal: 12,
                  paddingVertical: 12,
                  backgroundColor: pressed ? theme.line : 'transparent',
                })}
              >
                <Text style={{ color: theme.text, fontSize: 13 }}>{item}</Text>
              </Pressable>
            ))}

            {/* Add new value */}
            {query && !data.some((i) => String(i).toLowerCase() === query.toLowerCase()) && (
              <Pressable
                onPress={async () => {
                  await saveCustom(query);
                  onChange?.(query);
                  setOpen(false);
                  Keyboard.dismiss();
                }}
                style={({ pressed }) => ({
                  paddingHorizontal: 12,
                  paddingVertical: 12,
                  backgroundColor: pressed ? theme.line : 'transparent',
                  borderTopWidth: data.length ? 1 : 0,
                  borderColor: theme.line,
                })}
              >
                <Text style={{ color: theme.text }}>
                  + {t('common.addValue', { value: query })}
                </Text>
              </Pressable>
            )}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}
