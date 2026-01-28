import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { useShareStore } from '../store/slices/shareSlice';
import { generateShareLink, hashPassword, generateQRPayload } from '../utils/shareUtils';
import { alertImportant, alertInfo } from '../utils/alertStrategy';

export default function ShareModal({ visible, items = [], itemType = 'comic', onClose, theme }) {
  const { t } = useTranslation();
  const [step, setStep] = useState('config'); // 'config' | 'qr' | 'link'
  const [title, setTitle] = useState(t('share.showcase.fallbackTitle'));
  const [password, setPassword] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [shareId, setShareId] = useState(null);
  const [shareLink, setShareLink] = useState(null);

  const createShare = useShareStore((state) => state.createShare);

  const handleCreateShare = async () => {
    if (!items || items.length === 0) {
      alertImportant(t('common.error'), t('share.errors.noItems'));
      return;
    }

    setIsLoading(true);

    try {
      const hashedPassword = password ? await hashPassword(password) : null;
      const id = createShare(itemType, items, {
        title: title || t('share.showcase.fallbackTitle'),
      });

      setShareId(id);
      setShareLink(generateShareLink(id, password));
      setStep('qr');
    } catch (error) {
      console.error('Share creation error:', error);
      alertImportant(t('common.error'), t('share.errors.createFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareLink) return;
    try {
      await Clipboard.setStringAsync(shareLink);
      alertInfo(t('share.copy.title'), t('share.copy.message'));
    } catch (e) {
      alertImportant(t('common.error'), t('share.copy.failed'));
    }
  };

  const handleReset = () => {
    setStep('config');
    setTitle(t('share.showcase.fallbackTitle'));
    setPassword('');
    setIsPublic(false);
    setShareId(null);
    setShareLink(null);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={{ flex: 1, backgroundColor: theme.bg }}>
        <View
          style={{
            paddingTop: 16,
            paddingHorizontal: 16,
            paddingBottom: 12,
            borderBottomWidth: 1,
            borderBottomColor: theme.line,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '800', color: theme.text }}>
            {t('share.title')}
          </Text>
          <Pressable onPress={onClose}>
            <Feather name="x" size={24} color={theme.sub} />
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1, padding: 16 }}>
          {step === 'config' && (
            <View>
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginBottom: 6 }}
                >
                  {t('share.config.titleLabel')}
                </Text>
                <TextInput
                  style={{
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.line,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    color: theme.text,
                    fontSize: 14,
                  }}
                  placeholder={t('share.config.titlePlaceholder')}
                  placeholderTextColor={theme.sub}
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginBottom: 6 }}
                >
                  {t('share.config.passwordLabel')}
                </Text>
                <TextInput
                  style={{
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.line,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    color: theme.text,
                    fontSize: 14,
                  }}
                  placeholder={t('share.config.passwordPlaceholder')}
                  placeholderTextColor={theme.sub}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
                <Text style={{ color: theme.sub, fontSize: 11, marginTop: 4 }}>
                  {t('share.config.passwordHint')}
                </Text>
              </View>

              <Pressable
                onPress={() => setIsPublic(!isPublic)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 20,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  backgroundColor: theme.card,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: isPublic ? theme.primary : theme.line,
                }}
              >
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 4,
                    backgroundColor: isPublic ? theme.primary : theme.bgAlt,
                    borderWidth: 1,
                    borderColor: isPublic ? theme.primary : theme.line,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {isPublic && <Feather name="check" size={14} color="#fff" />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontWeight: '600' }}>
                    {t('share.config.publicLabel')}
                  </Text>
                  <Text style={{ color: theme.sub, fontSize: 12, marginTop: 2 }}>
                    {t('share.config.publicHint')}
                  </Text>
                </View>
              </Pressable>

              <View style={{ marginBottom: 20 }}>
                <Text
                  style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginBottom: 8 }}
                >
                  Seçili Öğeler ({items.length})
                </Text>
                <View
                  style={{
                    backgroundColor: theme.card,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: theme.line,
                    padding: 12,
                  }}
                >
                  {items.map((item, idx) => (
                    <View key={item.id || idx} style={{ marginBottom: 8 }}>
                      <Text
                        style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}
                        numberOfLines={1}
                      >
                        {item.name || item.title || t('common.unnamed')}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <Pressable
                onPress={handleCreateShare}
                disabled={isLoading}
                style={({ pressed }) => ({
                  backgroundColor: isLoading ? theme.line : theme.primary,
                  paddingVertical: 12,
                  borderRadius: 8,
                  alignItems: 'center',
                  opacity: pressed || isLoading ? 0.7 : 1,
                })}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>
                    Paylaşım Oluştur
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {step === 'qr' && shareId && (
            <View style={{ alignItems: 'center', paddingVertical: 20 }}>
              <View
                style={{
                  backgroundColor: '#fff',
                  padding: 20,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: theme.line,
                  marginBottom: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <QRCode
                  value={shareLink || `celapp://share/${shareId}`}
                  size={220}
                  color="#000"
                  backgroundColor="#fff"
                  logo={require('../../assets/icon.png')}
                  logoSize={40}
                  logoBackgroundColor="transparent"
                />
              </View>

              <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text, marginBottom: 8 }}>
                Paylaşım Oluşturuldu!
              </Text>

              <Pressable
                onPress={handleCopyLink}
                style={({ pressed }) => ({
                  backgroundColor: theme.bgAlt,
                  borderWidth: 1,
                  borderColor: theme.line,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  marginBottom: 16,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text style={{ color: theme.text, fontWeight: '600', textAlign: 'center' }}>
                  {t('share.copy.link')}
                </Text>
              </Pressable>

              <View
                style={{
                  backgroundColor: theme.card,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: theme.line,
                  padding: 12,
                  marginBottom: 20,
                  width: '100%',
                }}
              >
                <Text style={{ color: theme.sub, fontSize: 11, marginBottom: 4 }}>
                  {t('share.copy.label')}
                </Text>
                <Text
                  style={{
                    color: theme.text,
                    fontSize: 12,
                    fontFamily: 'monospace',
                    lineHeight: 20,
                  }}
                  selectable
                >
                  {shareLink}
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  handleReset();
                  onClose();
                }}
                style={({ pressed }) => ({
                  backgroundColor: theme.primary,
                  paddingVertical: 12,
                  borderRadius: 8,
                  alignItems: 'center',
                  opacity: pressed ? 0.7 : 1,
                  width: '100%',
                })}
              >
                <Text style={{ color: '#fff', fontWeight: '700' }}>{t('common.done')}</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
