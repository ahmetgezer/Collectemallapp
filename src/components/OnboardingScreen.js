import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

const onboardingImage = require('../../assets/images/onboarding.png');

export default function OnboardingScreen({
  theme,
  appTitle,
  profileName,
  onSetProfileName,
  onContinueGuest,
  onSignIn,
}) {
  const { t } = useTranslation();
  const cleanName = typeof profileName === 'string' ? profileName.trim() : '';

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg, padding: 24, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center' }}>
        <View
          style={{
            width: 160,
            height: 160,
            borderRadius: 36,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
          }}
        >
          <Image source={onboardingImage} style={{ width: '100%', height: '100%' }} />
        </View>

        <Text style={{ marginTop: 18, color: theme.text, fontSize: 24, fontWeight: '900' }}>
          {appTitle}
        </Text>
        <Text
          style={{
            marginTop: 8,
            color: theme.sub,
            fontSize: 14,
            textAlign: 'center',
            lineHeight: 20,
          }}
        >
          {t('onboarding.subtitle')}
        </Text>

        <View style={{ height: 18 }} />

        <Pressable
          onPress={onSignIn}
          style={({ pressed }) => ({
            width: '100%',
            maxWidth: 520,
            borderRadius: 999,
            backgroundColor: theme.primary,
            paddingVertical: 14,
            paddingHorizontal: 16,
            alignItems: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={{ color: theme.primaryText, fontWeight: '900', fontSize: 15 }}>
            {t('onboarding.signIn')}
          </Text>
        </Pressable>

        <View style={{ height: 10 }} />

        <Pressable
          onPress={onSetProfileName}
          style={({ pressed }) => ({
            width: '100%',
            maxWidth: 520,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            paddingVertical: 12,
            paddingHorizontal: 16,
            alignItems: 'center',
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 14 }}>
            {cleanName ? t('onboarding.editName') : t('onboarding.setName')}
          </Text>
        </Pressable>

        {!!onContinueGuest && (
          <>
            <View style={{ height: 10 }} />
            <Pressable
              onPress={onContinueGuest}
              style={({ pressed }) => ({
                width: '100%',
                maxWidth: 520,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                paddingVertical: 12,
                paddingHorizontal: 16,
                alignItems: 'center',
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text style={{ color: theme.sub, fontWeight: '900', fontSize: 14 }}>
                {t('onboarding.continueGuest')}
              </Text>
            </Pressable>
          </>
        )}

        {!!cleanName && (
          <Text style={{ marginTop: 10, color: theme.sub, fontSize: 12 }}>
            {t('onboarding.currentName', { name: cleanName })}
          </Text>
        )}
      </View>
    </View>
  );
}
