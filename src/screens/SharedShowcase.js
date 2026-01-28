import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, SafeAreaView, TextInput, Modal } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { alertImportant } from '../utils/alertStrategy';
import { useShareStore } from '../store/slices/shareSlice';
import { verifyPassword } from '../utils/shareUtils';

export default function SharedShowcase({ shareId, password, theme, onClose }) {
  const { t } = useTranslation();
  const [passwordInput, setPasswordInput] = useState('');
  const [isVerified, setIsVerified] = useState(!password);
  const [showPasswordModal, setShowPasswordModal] = useState(!!password);

  const share = useShareStore((state) => state.getShare(shareId));

  const handlePasswordSubmit = async () => {
    if (!password) {
      setIsVerified(true);
      setShowPasswordModal(false);
      return;
    }

    const isValid = await verifyPassword(passwordInput, password);
    if (isValid) {
      setIsVerified(true);
      setShowPasswordModal(false);
      setPasswordInput('');
    } else {
      alertImportant(t('common.error'), t('share.showcase.password.invalid'));
      setPasswordInput('');
    }
  };

  if (!share && isVerified) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          <Feather name="alert-circle" size={48} color={theme.sub} />
          <Text
            style={{
              color: theme.text,
              fontSize: 16,
              fontWeight: '700',
              marginTop: 16,
              textAlign: 'center',
            }}
          >
            {t('share.showcase.notFound')}
          </Text>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => ({
              marginTop: 20,
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderRadius: 8,
              backgroundColor: theme.primary,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text style={{ color: '#fff', fontWeight: '700' }}>{t('common.close')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      {showPasswordModal && (
        <Modal visible={true} transparent animationType="fade">
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.5)',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 16,
            }}
          >
            <View
              style={{
                width: '100%',
                maxWidth: 360,
                backgroundColor: theme.card,
                borderRadius: 12,
                padding: 20,
                borderWidth: 1,
                borderColor: theme.line,
              }}
            >
              <Text
                style={{ color: theme.text, fontSize: 16, fontWeight: '800', marginBottom: 16 }}
              >
                {t('share.showcase.password.title')}
              </Text>
              <Text style={{ color: theme.sub, fontSize: 14, marginBottom: 16 }}>
                {t('share.showcase.password.message')}
              </Text>
              <TextInput
                placeholder={t('share.showcase.password.placeholder')}
                placeholderTextColor={theme.sub}
                secureTextEntry
                value={passwordInput}
                onChangeText={setPasswordInput}
                style={{
                  borderWidth: 1,
                  borderColor: theme.line,
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  marginBottom: 16,
                }}
              />
              <Pressable
                onPress={handlePasswordSubmit}
                style={({ pressed }) => ({
                  backgroundColor: theme.primary,
                  paddingVertical: 12,
                  borderRadius: 8,
                  alignItems: 'center',
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>{t('common.continue')}</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      {isVerified && share && (
        <ScrollView style={{ flex: 1, padding: 16 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: '800' }}>
              {share.title || t('share.showcase.fallbackTitle')}
            </Text>
            <Pressable onPress={onClose}>
              <Feather name="x" size={24} color={theme.sub} />
            </Pressable>
          </View>

          <View
            style={{
              backgroundColor: theme.card,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 12,
            }}
          >
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginBottom: 8 }}>
              {t('share.showcase.items', { count: share.items?.length || 0 })}
            </Text>
            {share.items && share.items.length > 0 ? (
              share.items.map((item, idx) => (
                <View
                  key={idx}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 8,
                    borderBottomWidth: idx < share.items.length - 1 ? 1 : 0,
                    borderBottomColor: theme.line,
                  }}
                >
                  <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>
                    {item.name || item.title || t('common.unnamed')}
                  </Text>
                  {item.issueNumber && (
                    <Text style={{ color: theme.sub, fontSize: 12, marginTop: 4 }}>
                      {t('share.showcase.issue')}: {item.issueNumber}
                    </Text>
                  )}
                </View>
              ))
            ) : (
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('share.showcase.noItems')}</Text>
            )}
          </View>

          <View style={{ marginTop: 16 }}>
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginBottom: 8 }}>
              {t('share.showcase.details')}
            </Text>
            <Text style={{ color: theme.text, fontSize: 13, marginBottom: 4 }}>
              <Text style={{ fontWeight: '700' }}>{t('share.showcase.createdBy')}:</Text>{' '}
              {share.createdBy || t('common.unknown')}
            </Text>
            <Text style={{ color: theme.text, fontSize: 13, marginBottom: 4 }}>
              <Text style={{ fontWeight: '700' }}>{t('share.showcase.type')}:</Text>{' '}
              {share.itemType || 'comics'}
            </Text>
            {share.createdAt && (
              <Text style={{ color: theme.sub, fontSize: 12 }}>
                {t('share.showcase.createdAt')}:{' '}
                {new Date(share.createdAt).toLocaleDateString('tr-TR')}
              </Text>
            )}
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
