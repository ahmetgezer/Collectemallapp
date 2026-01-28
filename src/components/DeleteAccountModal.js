import React from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function DeleteAccountModal({ visible, onClose, onDelete, theme }) {
  const { t } = useTranslation();
  if (!visible) return null;
  return (
    <View style={[styles.overlay, { backgroundColor: theme.modalBg || 'rgba(0,0,0,0.5)' }]}>
      <View style={[styles.modal, { backgroundColor: theme.card }]}>
        <Text style={[styles.title, { color: theme.text }]}>
          {t('profile.deleteAccount', 'Hesabı Sil')}
        </Text>
        <Text style={[styles.desc, { color: theme.sub }]}>
          {t(
            'profile.deleteAccountDesc',
            'Hesabınızı ve tüm verilerinizi kalıcı olarak silmek üzeresiniz. Bu işlem geri alınamaz! Emin misiniz?'
          )}
        </Text>
        <Pressable style={styles.button} onPress={onDelete}>
          <Text style={{ color: '#e11d48', fontWeight: '700' }}>
            {t('profile.confirmDelete', 'Hesabımı Kalıcı Olarak Sil')}
          </Text>
        </Pressable>
        <Pressable style={styles.button} onPress={onClose}>
          <Text style={{ color: theme.text }}>{t('cancel', 'İptal')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    width: 320,
    borderRadius: 16,
    padding: 24,
    alignItems: 'stretch',
    elevation: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 16,
    textAlign: 'center',
  },
  desc: {
    fontSize: 15,
    marginBottom: 18,
    textAlign: 'center',
  },
  button: {
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 8,
  },
});
