import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { alertCritical, alertImportant } from '../utils/alertStrategy';

export default function PinSettingsModal({
  visible,
  onClose,
  onSetPin,
  onClearPin,
  hasPin,
  theme,
}) {
  const { t } = useTranslation();
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');

  const handleSetPin = () => {
    if (pin.length < 4) {
      alertImportant(t('common.error'), t('profile.pinError'));
      return;
    }
    if (pin !== pinConfirm) {
      alertImportant(t('common.error'), t('profile.pinMismatch'));
      return;
    }
    onSetPin(pin);
    setPin('');
    setPinConfirm('');
    onClose();
  };

  const handleClearPin = () => {
    alertCritical(t('profile.pinRemoveTitle'), t('profile.pinRemoveDesc'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('ok', 'Tamam'),
        onPress: () => {
          onClearPin();
          onClose();
        },
      },
    ]);
  };

  if (!visible) return null;

  return (
    <View style={[styles.overlay, { backgroundColor: theme.modalBg || 'rgba(0,0,0,0.5)' }]}>
      <View style={[styles.modal, { backgroundColor: theme.card }]}>
        <Text style={[styles.title, { color: theme.text }]}>{t('profile.pinSettings')}</Text>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          placeholder={t('profile.enterPin', 'Yeni PIN')}
          placeholderTextColor={theme.sub}
          secureTextEntry
          keyboardType="number-pad"
          value={pin}
          onChangeText={setPin}
          maxLength={8}
        />
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          placeholder={t('profile.confirmPin', 'PIN Tekrar')}
          placeholderTextColor={theme.sub}
          secureTextEntry
          keyboardType="number-pad"
          value={pinConfirm}
          onChangeText={setPinConfirm}
          maxLength={8}
        />
        <Pressable style={styles.button} onPress={handleSetPin}>
          <Text style={{ color: theme.primary, fontWeight: '700' }}>
            {t('profile.savePin', 'PIN Kaydet')}
          </Text>
        </Pressable>
        {hasPin && (
          <Pressable style={styles.button} onPress={handleClearPin}>
            <Text style={{ color: '#e11d48', fontWeight: '700' }}>{t('profile.removePin')}</Text>
          </Pressable>
        )}
        <Pressable style={styles.button} onPress={onClose}>
          <Text style={{ color: theme.text }}>{t('cancel')}</Text>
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
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 18,
  },
  button: {
    padding: 12,
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 8,
  },
});
