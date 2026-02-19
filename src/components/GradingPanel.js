import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { pickImage } from '../utils/pickImage';
import { alertImportant } from '../utils/alertStrategy';
import SmartImage from './SmartImage';
import { useGradingStore } from '../store/slices/gradingSlice';

function formatTs(ts) {
  const v = Date.parse(String(ts || ''));
  if (!Number.isFinite(v)) return '';
  return new Date(v).toLocaleString();
}

function HistoryRow({ entry, theme }) {
  const prev = entry?.prevGrade;
  const next = entry?.grade;
  const label =
    prev != null && next != null && prev !== next
      ? `${prev} \u2192 ${next} (${entry?.standard || ''})`
      : `${next ?? '-'} (${entry?.standard || ''})`;
  return (
    <View style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: theme.line }}>
      <Text style={{ color: theme.text, fontWeight: '800' }}>{label}</Text>
      <Text style={{ color: theme.sub, marginTop: 2, fontSize: 12 }}>{formatTs(entry?.date)}</Text>
    </View>
  );
}

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedGradingPanel = [
  React,
  Pressable,
  ScrollView,
  Text,
  View,
  Feather,
  SmartImage,
  HistoryRow,
];

export default function GradingPanel({ theme, itemId, showWhenEmpty = false }) {
  const { t } = useTranslation();
  const id = String(itemId || '').trim();
  const entry = useGradingStore((s) => (id ? s.gradedItems?.[id] : null));
  const history = useGradingStore((s) => (id ? s.gradeHistory?.[id] : []));
  const timeline = useGradingStore((s) => (id ? s.gradeTimeline?.[id] : []));
  const addCertificatePhoto = useGradingStore((s) => s.addCertificatePhoto);
  const removeCertificatePhoto = useGradingStore((s) => s.removeCertificatePhoto);

  const certPhotos = Array.isArray(entry?.certificatePhotos) ? entry.certificatePhotos : [];
  const hasAnything =
    !!entry ||
    (Array.isArray(history) && history.length) ||
    (Array.isArray(timeline) && timeline.length);
  if (!id || (!hasAnything && !showWhenEmpty)) return null;

  return (
    <View
      style={{
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.line,
        backgroundColor: theme.card,
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <Text style={{ color: theme.text, fontWeight: '900' }}>
          {t('grading.panel.title', 'Grading')}
        </Text>
        <Pressable
          onPress={async () => {
            try {
              const uri = await pickImage('gallery');
              if (!uri) return;
              addCertificatePhoto?.(id, uri);
            } catch (e) {
              alertImportant(t('common.error'), String(e?.message || e));
            }
          }}
          style={({ pressed }) => ({
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: pressed ? theme.bg : theme.card,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          })}
        >
          <Feather name="camera" size={14} color={theme.text} />
          <Text style={{ color: theme.text, fontWeight: '900', fontSize: 12 }}>
            {t('grading.panel.addCertPhoto', 'Cert photo')}
          </Text>
        </Pressable>
      </View>

      {certPhotos.length ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 12, gap: 10 }}
        >
          {certPhotos.map((uri) => (
            <View
              key={uri}
              style={{
                width: 84,
                height: 84,
                borderRadius: 12,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: theme.line,
              }}
            >
              <SmartImage uri={uri} cachePolicy="disk" style={{ width: '100%', height: '100%' }} />
              <Pressable
                onPress={() => removeCertificatePhoto?.(id, uri)}
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: '#ef4444',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Feather name="x" size={14} color="#fff" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      ) : null}

      {Array.isArray(history) && history.length ? (
        <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
          <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '900', marginBottom: 8 }}>
            {t('grading.panel.history', 'Grade history')}
          </Text>
          {history
            .slice()
            .sort((a, b) => String(b?.date || '').localeCompare(String(a?.date || '')))
            .slice(0, 10)
            .map((h, idx) => (
              <HistoryRow key={idx} entry={h} theme={theme} />
            ))}
        </View>
      ) : null}
    </View>
  );
}
