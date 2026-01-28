import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';

export default function ConfirmModal({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  theme,
  destructive,
}) {
  if (!visible) return null;

  const safeTheme = theme || {};
  const cardBg = safeTheme.card || '#ffffff';
  const textColor = safeTheme.text || '#0f172a';
  const subColor = safeTheme.sub || '#475569';
  const lineColor = safeTheme.line || '#e2e8f0';
  const primary = safeTheme.primary || '#2563eb';
  const danger = safeTheme.danger || '#ef4444';

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: 420,
            backgroundColor: cardBg,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: lineColor,
          }}
        >
          {!!title && (
            <Text style={{ color: textColor, fontSize: 18, fontWeight: '800', marginBottom: 8 }}>
              {title}
            </Text>
          )}
          {!!message && (
            <Text style={{ color: subColor, fontSize: 15, marginBottom: 16 }}>{message}</Text>
          )}
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            {!!cancelText && (
              <Pressable
                onPress={onCancel}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: lineColor,
                  marginRight: 10,
                }}
              >
                <Text style={{ color: textColor, fontWeight: '700' }}>{cancelText}</Text>
              </Pressable>
            )}
            <Pressable
              onPress={onConfirm}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 10,
                backgroundColor: destructive ? danger : primary,
              }}
            >
              <Text style={{ color: '#ffffff', fontWeight: '800' }}>{confirmText || 'OK'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
