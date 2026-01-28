/**
 * GradeInput Component
 * Input component for selecting/entering grades
 */

import { useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GRADE_CONDITIONS, GRADE_STANDARDS } from '../utils/gradingService';
import styles from '../styles';

export function GradeInput({ value, onChange, standard = 'PSA', onStandardChange, theme }) {
  const { t } = useTranslation();
  const [showPicker, setShowPicker] = useState(false);
  const [search, setSearch] = useState('');

  const std = GRADE_STANDARDS[standard];
  const grades = std?.grades || [];

  const filteredGrades = search.trim()
    ? grades.filter((g) => String(g).includes(search.toLowerCase()))
    : grades;

  const selectedGradeLabel =
    value != null ? `${value} ${GRADE_CONDITIONS[value]?.label || ''}` : t('gradeInput.none');

  return (
    <View>
      <Pressable
        onPress={() => setShowPicker(true)}
        style={{
          borderWidth: 1,
          borderColor: theme.line,
          borderRadius: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
          backgroundColor: theme.card,
          marginBottom: 8,
        }}
      >
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Text style={{ color: value != null ? theme.text : theme.sub, fontSize: 13 }}>
            {selectedGradeLabel}
          </Text>
          <Text style={{ color: theme.sub, fontSize: 12 }}>{standard}</Text>
        </View>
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
              backgroundColor: theme.card,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 12,
              overflow: 'hidden',
            }}
          >
            {/* Standard Selector */}
            <View style={{ marginBottom: 12 }}>
              <Text style={[styles.label, { color: theme.sub }]}>{t('gradeInput.standard')}</Text>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                {Object.keys(GRADE_STANDARDS).map((std) => (
                  <Pressable
                    key={std}
                    onPress={() => onStandardChange(std)}
                    style={({ pressed }) => ({
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 8,
                      backgroundColor: standard === std ? theme.primary : theme.bgAlt,
                      opacity: pressed ? 0.8 : 1,
                    })}
                  >
                    <Text
                      style={{
                        color: standard === std ? theme.primaryText : theme.text,
                        fontSize: 12,
                        fontWeight: '600',
                      }}
                    >
                      {std}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Grade Search */}
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={t('gradeInput.searchPlaceholder')}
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
                fontSize: 13,
              }}
            />

            {/* Grades List */}
            <ScrollView style={{ maxHeight: 250, marginBottom: 8 }}>
              {filteredGrades.length === 0 ? (
                <Text style={{ color: theme.sub, textAlign: 'center', paddingVertical: 16 }}>
                  {t('common.noResults')}
                </Text>
              ) : (
                filteredGrades.map((grade) => {
                  const condition = GRADE_CONDITIONS[grade];
                  return (
                    <Pressable
                      key={grade}
                      onPress={() => {
                        onChange(grade);
                        setShowPicker(false);
                        setSearch('');
                      }}
                      style={({ pressed }) => ({
                        paddingHorizontal: 10,
                        paddingVertical: 10,
                        borderRadius: 8,
                        borderWidth: 1,
                        marginBottom: 8,
                        backgroundColor: value === grade ? theme.chip : theme.card,
                        borderColor: theme.line,
                        opacity: pressed ? 0.85 : 1,
                      })}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={{ color: theme.text, fontWeight: '600', fontSize: 13 }}>
                          {grade} {condition?.label}
                        </Text>
                        {value === grade && (
                          <Text style={{ color: theme.primary, fontWeight: '700' }}>✓</Text>
                        )}
                      </View>
                      {condition?.description && (
                        <Text style={{ color: theme.sub, fontSize: 12, marginTop: 2 }}>
                          {condition.description}
                        </Text>
                      )}
                    </Pressable>
                  );
                })
              )}
            </ScrollView>

            <Pressable
              onPress={() => {
                setShowPicker(false);
                setSearch('');
              }}
              style={({ pressed }) => ({
                padding: 12,
                borderRadius: 8,
                backgroundColor: theme.text,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={{ color: theme.bg, textAlign: 'center', fontWeight: '600' }}>
                {t('common.close')}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
