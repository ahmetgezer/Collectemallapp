import React from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const onboardingImage = require('../../assets/images/onboarding.png');

function TabButton({ theme, active, label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: active ? theme.primary : theme.bg,
        borderWidth: 1,
        borderColor: active ? theme.primary : theme.line,
        alignItems: 'center',
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ color: active ? theme.primaryText : theme.text, fontWeight: '900' }}>
        {label}
      </Text>
    </Pressable>
  );
}

function PrimaryButton({ theme, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={!!disabled}
      style={({ pressed }) => ({
        borderRadius: 999,
        backgroundColor: theme.primary,
        paddingVertical: 12,
        paddingHorizontal: 14,
        alignItems: 'center',
        opacity: disabled ? 0.55 : pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ color: theme.primaryText, fontWeight: '900' }}>{label}</Text>
    </Pressable>
  );
}

function SecondaryButton({ theme, label, onPress, disabled }) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={!!disabled}
      style={({ pressed }) => ({
        borderRadius: 999,
        borderWidth: 1,
        borderColor: theme.line,
        backgroundColor: theme.card,
        paddingVertical: 11,
        paddingHorizontal: 14,
        alignItems: 'center',
        opacity: disabled ? 0.55 : pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ color: theme.text, fontWeight: '900' }}>{label}</Text>
    </Pressable>
  );
}

export default function AccountScreen({
  theme,
  cloudConnected,
  cloudUserEmail,
  cloudBusy,
  initialMode,
  onBack,
  onSignInGoogle,
  onSignInApple,
  onSignInEmail,
  onSignUpEmail,
  onResetPassword,
  onSignOut,
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = React.useState(initialMode === 'signup' ? 'signup' : 'signin'); // signin | signup
  React.useEffect(() => {
    setMode(initialMode === 'signup' ? 'signup' : 'signin');
  }, [initialMode]);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');

  const canSubmit = email.trim().length > 0 && password.length > 0 && !cloudBusy && !submitting;

  const submit = React.useCallback(async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      const ok =
        mode === 'signup'
          ? await onSignUpEmail?.({ email, password, setError })
          : await onSignInEmail?.({ email, password, setError });
      if (ok) {
        setPassword('');
        if (mode === 'signup') setMode('signin');
      }
    } catch (err) {
      // fallback: bilinmeyen hata
      setError(String(err?.message || err));
    } finally {
      setSubmitting(false);
    }
  }, [canSubmit, email, mode, onSignInEmail, onSignUpEmail, password]);

  const onForgot = React.useCallback(async () => {
    await onResetPassword?.({ email });
  }, [email, onResetPassword]);

  const showApple = Platform.OS === 'ios';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={['top', 'bottom']}>
      <StatusBar style="auto" translucent={false} backgroundColor={theme.card} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 12,
            paddingTop: 12 + (insets?.top || 0),
            borderBottomWidth: 1,
            borderBottomColor: theme.line,
            backgroundColor: theme.card,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Pressable
            onPress={onBack}
            style={({ pressed }) => ({ padding: 8, opacity: pressed ? 0.7 : 1 })}
          >
            <Text
              style={{ color: theme.primary, fontWeight: '900' }}
            >{`< ${t('common.back')}`}</Text>
          </Pressable>
          <Text style={{ color: theme.text, fontWeight: '900', fontSize: 18 }}>
            {t('account.title')}
          </Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              alignItems: 'center',
              padding: 16,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.card,
            }}
          >
            <View
              style={{
                width: 92,
                height: 92,
                borderRadius: 28,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
              }}
            >
              <Image source={onboardingImage} style={{ width: '100%', height: '100%' }} />
            </View>
            <Text style={{ marginTop: 12, color: theme.text, fontWeight: '900', fontSize: 18 }}>
              {t('account.subtitle')}
            </Text>
            <Text style={{ marginTop: 6, color: theme.sub, textAlign: 'center', lineHeight: 18 }}>
              {t('account.helper')}
            </Text>

            {cloudConnected && (
              <View
                style={{
                  marginTop: 12,
                  width: '100%',
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: theme.line,
                  backgroundColor: theme.bg,
                  padding: 12,
                }}
              >
                <Text style={{ color: theme.text, fontWeight: '900' }}>
                  {t('account.signedInAs', { email: cloudUserEmail || '-' })}
                </Text>
                <View style={{ height: 10 }} />
                <SecondaryButton
                  theme={theme}
                  label={t('account.actions.signOut')}
                  onPress={onSignOut}
                />
              </View>
            )}
          </View>

          {!cloudConnected && (
            <>
              <View style={{ height: 14 }} />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TabButton
                  theme={theme}
                  active={mode === 'signin'}
                  label={t('account.tabs.signIn')}
                  onPress={() => setMode('signin')}
                />
                <TabButton
                  theme={theme}
                  active={mode === 'signup'}
                  label={t('account.tabs.signUp')}
                  onPress={() => setMode('signup')}
                />
              </View>

              <View style={{ height: 12 }} />

              <View
                style={{
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: theme.line,
                  backgroundColor: theme.card,
                  padding: 14,
                }}
              >
                <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
                  {mode === 'signup' ? t('account.labels.create') : t('account.labels.signIn')}
                </Text>

                {!!error && (
                  <Text
                    style={{
                      color: '#e11d48',
                      fontWeight: '700',
                      marginTop: 8,
                      marginBottom: 4,
                      textAlign: 'center',
                    }}
                  >
                    {error}
                  </Text>
                )}

                <View style={{ height: 10 }} />

                <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800' }}>
                  {t('account.fields.email')}
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder={t('account.placeholders.email')}
                  placeholderTextColor={theme.sub}
                  style={{
                    marginTop: 6,
                    borderWidth: 1,
                    borderColor: theme.line,
                    backgroundColor: theme.bg,
                    color: theme.text,
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                />

                <View style={{ height: 10 }} />

                <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800' }}>
                  {t('account.fields.password')}
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                  secureTextEntry
                  placeholder={t('account.placeholders.password')}
                  placeholderTextColor={theme.sub}
                  style={{
                    marginTop: 6,
                    borderWidth: 1,
                    borderColor: theme.line,
                    backgroundColor: theme.bg,
                    color: theme.text,
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                  }}
                />

                <View style={{ height: 12 }} />
                <PrimaryButton
                  theme={theme}
                  label={
                    mode === 'signup' ? t('account.actions.create') : t('account.actions.signIn')
                  }
                  onPress={submit}
                  disabled={!canSubmit}
                />

                <View style={{ height: 10 }} />
                <Pressable
                  onPress={onForgot}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <Text style={{ color: theme.primary, fontWeight: '900', textAlign: 'center' }}>
                    {t('account.actions.forgot')}
                  </Text>
                </Pressable>

                <View style={{ height: 14 }} />
                <Text style={{ color: theme.sub, fontWeight: '900', textAlign: 'center' }}>
                  {t('account.or')}
                </Text>
                <View style={{ height: 14 }} />

                <SecondaryButton
                  theme={theme}
                  label={t('account.actions.google')}
                  onPress={onSignInGoogle}
                  disabled={!!cloudBusy}
                />

                {showApple && (
                  <>
                    <View style={{ height: 10 }} />
                    <SecondaryButton
                      theme={theme}
                      label={t('account.actions.apple')}
                      onPress={onSignInApple}
                      disabled={!!cloudBusy}
                    />
                  </>
                )}
              </View>

              <View style={{ height: 14 }} />
              <Text style={{ color: theme.sub, fontSize: 12, lineHeight: 18 }}>
                {t('account.note')}
              </Text>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
