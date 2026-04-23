import React from 'react';
import {
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ImageBackground as ExpoImageBackground } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const gateLogoImage = require('../../assets/images/gate-logo.png');
const signInBackgrounds = [
  require('../../assets/images/account-gate-bg.png'),
  require('../../assets/images/signin-bg-1.png'),
  require('../../assets/images/signin-bg-2.png'),
  require('../../assets/images/signin-bg-3.png'),
  require('../../assets/images/signin-bg-4.png'),
  require('../../assets/images/signin-bg-5.png'),
  require('../../assets/images/signin-bg-6.png'),
  require('../../assets/images/cardback1.png'),
];
const signUpBackground = require('../../assets/images/onboarding-1.png');
const forgotBackground = require('../../assets/images/onboarding-bg.png');
const signupCardBackground = require('../../assets/images/onboarding-bg.png');
const forgotCardBackground = require('../../assets/images/onboarding-1.png');
const gateLogoStyle = { width: 350, height: 267, resizeMode: 'contain', marginBottom: 12 };

function pickNextBackgroundIndex(previousIndex, count) {
  if (count <= 1) return 0;
  const next = Math.floor(Math.random() * (count - 1));
  return next >= previousIndex ? next + 1 : next;
}

function PrimaryButton({ label, onPress, disabled }) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={!!disabled}
      style={({ pressed }) => ({
        width: '100%',
        borderRadius: 14,
        backgroundColor: '#dfd649',
        paddingVertical: 16,
        paddingHorizontal: 16,
        alignItems: 'center',
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ color: '#111827', fontWeight: '900', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

function GoogleButton({ label, onPress, disabled }) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={!!disabled}
      style={({ pressed }) => ({
        width: '100%',
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.92)',
        paddingVertical: 16,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 10,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
      })}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: 'rgba(17,24,39,0.18)',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
        }}
      >
        <Ionicons name="logo-google" size={14} color="#4285F4" />
      </View>
      <Text style={{ color: '#111827', fontWeight: '900', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

function LinkText({ label, onPress, color = '#ffffff', align = 'center' }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>
      <Text style={{ color, fontWeight: '900', textAlign: align }}>{label}</Text>
    </Pressable>
  );
}

export default function AccountGateScreen({
  theme,
  cloudBusy,
  onGoogle,
  onSignInEmail,
  onSignUpEmail,
  onResetPassword,
  onLogin,
  onCreate,
}) {
  const { t } = useTranslation();
  const scrollRef = React.useRef(null);
  const inputOffsetsRef = React.useRef({});
  const [mode, setMode] = React.useState('signin'); // signin | signup | forgot
  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';
  const previousModeRef = React.useRef(mode);
  const [signInBackgroundIndex, setSignInBackgroundIndex] = React.useState(() =>
    Math.floor(Math.random() * signInBackgrounds.length)
  );
  const [backgroundPlaceholder, setBackgroundPlaceholder] = React.useState(null);
  const previousBackgroundRef = React.useRef(null);
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [keyboardHeight, setKeyboardHeight] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');

  const onGooglePress = React.useCallback(async () => {
    try {
      setError('');
      await onGoogle?.();
    } catch (e) {
      setError(String(e?.message || e));
    }
  }, [onGoogle]);

  const registerInputOffset = React.useCallback((key, y) => {
    inputOffsetsRef.current[key] = y;
  }, []);

  const scrollToInput = React.useCallback((key) => {
    const y = inputOffsetsRef.current[key];
    if (typeof y !== 'number') return;
    const offset = Platform.OS === 'android' ? 260 : 140;
    const targetY = Math.max(0, y - offset);
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo?.({ y: targetY, animated: true });
    });
  }, []);

  const prefetchLocalAsset = React.useCallback((source) => {
    try {
      const uri = Image.resolveAssetSource(source)?.uri;
      if (uri) Image.prefetch(uri);
    } catch {}
  }, []);

  React.useEffect(() => {
    try {
      scrollRef.current?.scrollTo?.({ y: 0, animated: true });
    } catch {}

    const previousMode = previousModeRef.current;
    previousModeRef.current = mode;
    if (mode === 'signin' && previousMode !== 'signin') {
      setSignInBackgroundIndex((prev) => {
        const next = pickNextBackgroundIndex(prev, signInBackgrounds.length);
        prefetchLocalAsset(signInBackgrounds[next] || signInBackgrounds[0]);
        return next;
      });
    }
  }, [mode, prefetchLocalAsset]);

  React.useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const handleShow = (event) => {
      const nextHeight = event?.endCoordinates?.height ?? 0;
      setKeyboardHeight(Math.max(0, nextHeight));
    };
    const handleHide = () => setKeyboardHeight(0);

    const showSub = Keyboard.addListener(showEvent, handleShow);
    const hideSub = Keyboard.addListener(hideEvent, handleHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const canSubmit =
    email.trim().length > 0 &&
    !cloudBusy &&
    !submitting &&
    (isForgot || (password.length > 0 && (!isSignup || fullName.trim().length > 0)));

  const submit = React.useCallback(async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      if (mode === 'forgot') {
        await onResetPassword?.({ email });
        return;
      }

      const fn = mode === 'signup' ? onSignUpEmail : onSignInEmail;
      const ok = fn
        ? await fn(
            mode === 'signup'
              ? { fullName, email, password, setError }
              : { email, password, setError }
          )
        : false;

      if (!ok) {
        if (!fn && mode === 'signup' && onCreate) {
          onCreate();
          return;
        }
        if (!fn && mode !== 'signup' && onLogin) {
          onLogin();
          return;
        }
        return;
      }
      setPassword('');
      if (mode === 'signup') {
        setFullName('');
        setMode('signin');
      }
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setSubmitting(false);
    }
  }, [
    canSubmit,
    email,
    fullName,
    mode,
    onCreate,
    onLogin,
    onResetPassword,
    onSignInEmail,
    onSignUpEmail,
    password,
  ]);

  const toggleMode = React.useCallback(() => {
    setMode((m) => (m === 'signup' ? 'signin' : 'signup'));
    setError('');
    setPassword('');
    setFullName('');
  }, []);

  const screenBackground = isSignup
    ? signUpBackground
    : isForgot
      ? forgotBackground
      : signInBackgrounds[signInBackgroundIndex] || signInBackgrounds[0];
  const isKeyboardOpen = keyboardHeight > 0;
  const isCompactSignIn = !isSignup && !isForgot && isKeyboardOpen;
  const baseBottomPadding = isSignup || isForgot ? 50 : 70;
  const androidKeyboardOffset =
    Platform.OS === 'android' && keyboardHeight > 0 ? keyboardHeight + 12 : 0;

  React.useEffect(() => {
    const previous = previousBackgroundRef.current;
    previousBackgroundRef.current = screenBackground;
    if (previous && previous !== screenBackground) {
      setBackgroundPlaceholder(previous);
    }
  }, [screenBackground]);

  const openForgot = React.useCallback(() => {
    setMode('forgot');
    setError('');
    setPassword('');
    setFullName('');
  }, []);

  const backToSignIn = React.useCallback(() => {
    setMode('signin');
    setError('');
    setPassword('');
    setFullName('');
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0b1020' }} edges={['top', 'bottom']}>
      <StatusBar style="light" translucent={false} backgroundColor="#0b1020" />
      <ExpoImageBackground
        source={screenBackground}
        placeholder={backgroundPlaceholder}
        transition={160}
        cachePolicy="memory-disk"
        contentFit="cover"
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(54, 9, 122, 0.35)' }}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1 }}
              keyboardDismissMode="on-drag"
              contentContainerStyle={
                isSignup || isForgot
                  ? {
                      paddingTop: 75,
                      paddingHorizontal: 24,
                      paddingBottom: baseBottomPadding + androidKeyboardOffset,
                      flexGrow: 1,
                      justifyContent: 'flex-start',
                    }
                  : {
                      paddingTop: isCompactSignIn ? 16 : 75,
                      paddingHorizontal: 24,
                      paddingBottom: baseBottomPadding + androidKeyboardOffset,
                      flexGrow: 1,
                      justifyContent: 'flex-start',
                    }
              }
              keyboardShouldPersistTaps="handled"
            >
              {isSignup || isForgot ? (
                <View style={{ alignItems: 'center' }}>
                  <Image source={gateLogoImage} style={gateLogoStyle} />
                </View>
              ) : (
                <View style={{ alignItems: 'center' }}>
                  <Image
                    source={gateLogoImage}
                    style={
                      isCompactSignIn
                        ? { width: 230, height: 132, resizeMode: 'contain', marginBottom: 4 }
                        : gateLogoStyle
                    }
                  />
                  {!isCompactSignIn && (
                    <Text
                      style={{
                        marginTop: 6,
                        color: 'rgba(255,255,255,0.85)',
                        textAlign: 'center',
                        lineHeight: 20,
                        maxWidth: 420,
                      }}
                    >
                      {t('account.gate.subtitle')}
                    </Text>
                  )}
                </View>
              )}

              {isSignup ? (
                <View style={{ width: '100%', alignSelf: 'stretch', marginTop: 28 }}>
                  <View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: -24,
                      right: -24,
                      bottom: -75,
                      borderRadius: 35,
                      overflow: 'hidden',
                    }}
                  >
                    <ImageBackground
                      source={signupCardBackground}
                      style={{ flex: 1 }}
                      imageStyle={{ opacity: 0 }}
                      resizeMode="cover"
                    />
                  </View>

                  <View
                    style={{
                      width: '100%',
                      maxWidth: 520,
                      alignSelf: 'center',
                      paddingVertical: 18,
                    }}
                  >
                    {!!error && (
                      <Text
                        style={{
                          color: '#b91c1c',
                          fontWeight: '900',
                          textAlign: 'center',
                          marginBottom: 12,
                        }}
                      >
                        {error}
                      </Text>
                    )}

                    <View onLayout={(e) => registerInputOffset('signup_fullname', e.nativeEvent.layout.y)}>
                      <Text style={{ color: '#ffffff', fontWeight: '900', marginBottom: 8 }}>
                        {t('account.gate.fullNameLabel')}
                      </Text>
                      <TextInput
                        value={fullName}
                        onChangeText={setFullName}
                        autoCapitalize="words"
                        placeholder={t('account.gate.fullNamePlaceholder')}
                        placeholderTextColor="rgba(0, 0, 0, 0.65)"
                        onFocus={() => scrollToInput('signup_fullname')}
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.88)',
                          borderRadius: 14,
                          paddingHorizontal: 12,
                          paddingVertical: 12,
                          color: '#111827',
                          borderWidth: 1,
                          borderColor: 'rgba(255,255,255,0.12)',
                        }}
                      />
                    </View>

                    <View style={{ height: 12 }} />

                    <View onLayout={(e) => registerInputOffset('signup_email', e.nativeEvent.layout.y)}>
                      <Text style={{ color: '#ffffff', fontWeight: '900', marginBottom: 8 }}>
                        {t('account.fields.email')}
                      </Text>
                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder={t('account.placeholders.email')}
                        placeholderTextColor="rgba(0, 0, 0, 0.65)"
                        onFocus={() => scrollToInput('signup_email')}
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.88)',
                          borderRadius: 14,
                          paddingHorizontal: 12,
                          paddingVertical: 12,
                          color: '#111827',
                          borderWidth: 1,
                          borderColor: 'rgba(255,255,255,0.12)',
                        }}
                      />
                    </View>

                    <View style={{ height: 12 }} />

                    <View onLayout={(e) => registerInputOffset('signup_password', e.nativeEvent.layout.y)}>
                      <Text style={{ color: '#ffffff', fontWeight: '900', marginBottom: 8 }}>
                        {t('account.fields.password')}
                      </Text>
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        autoCapitalize="none"
                        secureTextEntry
                        placeholder={t('account.placeholders.password')}
                        placeholderTextColor="rgba(0, 0, 0, 0.65)"
                        onFocus={() => scrollToInput('signup_password')}
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.88)',
                          borderRadius: 14,
                          paddingHorizontal: 12,
                          paddingVertical: 12,
                          color: '#111827',
                          borderWidth: 1,
                          borderColor: 'rgba(255,255,255,0.12)',
                        }}
                      />
                    </View>

                    <View style={{ height: 18 }} />

                    <PrimaryButton
                      label={t('account.gate.signUpCta')}
                      onPress={submit}
                      disabled={!canSubmit}
                    />

                    <View style={{ height: 12 }} />

                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
                      <Text style={{ color: '#ffffff', fontWeight: '900' }}>
                        {t('account.gate.haveAccount')}
                      </Text>
                      <LinkText
                        label={t('account.gate.signInLink')}
                        onPress={toggleMode}
                        color="#ffffff"
                      />
                    </View>
                  </View>
                </View>
              ) : isForgot ? (
                <View style={{ width: '100%', alignSelf: 'stretch', marginTop: 28 }}>
                  <View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: -24,
                      right: -24,
                      bottom: -75,
                      borderRadius: 35,
                      overflow: 'hidden',
                    }}
                  >
                    <ImageBackground
                      source={forgotCardBackground}
                      style={{ flex: 1 }}
                      imageStyle={{ opacity: 0 }}
                      resizeMode="cover"
                    />
                  </View>

                  <View
                    style={{
                      width: '100%',
                      maxWidth: 520,
                      alignSelf: 'center',
                      paddingVertical: 18,
                    }}
                  >
                    {!!error && (
                      <Text
                        style={{
                          color: '#b91c1c',
                          fontWeight: '900',
                          textAlign: 'center',
                          marginBottom: 12,
                        }}
                      >
                        {error}
                      </Text>
                    )}

                    <Text
                      style={{
                        color: '#ffffff',
                        fontWeight: '900',
                        fontSize: 22,
                        textAlign: 'center',
                        textTransform: 'uppercase',
                      }}
                    >
                      {t('account.reset.title')}
                    </Text>
                    <Text
                      style={{
                        marginTop: 10,
                        color: 'rgba(255, 255, 255, 0.85)',
                        fontWeight: '800',
                        textAlign: 'center',
                        lineHeight: 20,
                      }}
                    >
                      {t('account.reset.instructions')}
                    </Text>

                    <View style={{ height: 18 }} />

                    <View onLayout={(e) => registerInputOffset('forgot_email', e.nativeEvent.layout.y)}>
                      <TextInput
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        placeholder={t('account.reset.emailPlaceholder')}
                        placeholderTextColor="rgba(17, 11, 58, 0.65)"
                        onFocus={() => scrollToInput('forgot_email')}
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.88)',
                          borderRadius: 14,
                          paddingHorizontal: 12,
                          paddingVertical: 12,
                          color: '#111827',
                          borderWidth: 1,
                          borderColor: 'rgba(255,255,255,0.12)',
                        }}
                      />
                    </View>

                    <View style={{ height: 18 }} />

                    <PrimaryButton
                      label={t('account.reset.sendCta')}
                      onPress={submit}
                      disabled={!canSubmit}
                    />

                    <View style={{ height: 18 }} />

                    <Text
                      style={{
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontWeight: '900',
                        textAlign: 'center',
                        lineHeight: 20,
                      }}
                    >
                      {t('account.reset.help', { email: 'hello@collectemallapp.com' })}
                    </Text>

                    <View style={{ height: 12 }} />

                    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
                      <LinkText
                        label={t('account.gate.signInLink')}
                        onPress={backToSignIn}
                        color="#ffffff"
                      />
                    </View>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    width: '100%',
                    maxWidth: 520,
                    alignSelf: 'center',
                    marginTop: isCompactSignIn ? 8 : 22,
                  }}
                >
                  {!!error && (
                    <Text
                      style={{
                        color: '#fecaca',
                        fontWeight: '800',
                        textAlign: 'center',
                        marginBottom: 10,
                      }}
                    >
                      {error}
                    </Text>
                  )}

                  <View onLayout={(e) => registerInputOffset('signin_email', e.nativeEvent.layout.y)}>
                    <Text style={{ color: '#ffffff', fontWeight: '900', marginBottom: 8 }}>
                      {t('account.fields.email')}
                    </Text>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      placeholder={t('account.gate.emailPlaceholder')}
                      placeholderTextColor="rgba(17,24,39,0.45)"
                      onFocus={() => scrollToInput('signin_email')}
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.92)',
                        borderRadius: 14,
                        paddingHorizontal: 12,
                        paddingVertical: 12,
                        color: '#111827',
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.18)',
                      }}
                    />
                  </View>

                  <View style={{ height: 12 }} />

                  <View onLayout={(e) => registerInputOffset('signin_password', e.nativeEvent.layout.y)}>
                    <Text style={{ color: '#ffffff', fontWeight: '900', marginBottom: 8 }}>
                      {t('account.fields.password')}
                    </Text>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      autoCapitalize="none"
                      secureTextEntry
                      placeholder={t('account.gate.passwordPlaceholder')}
                      placeholderTextColor="rgba(17,24,39,0.45)"
                      onFocus={() => scrollToInput('signin_password')}
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.92)',
                        borderRadius: 14,
                        paddingHorizontal: 12,
                        paddingVertical: 12,
                        color: '#111827',
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.18)',
                      }}
                    />
                  </View>

                  <View style={{ height: 10 }} />

                  <View style={{ alignItems: 'flex-end' }}>
                    <LinkText
                      label={t('account.actions.forgot')}
                      onPress={openForgot}
                      align="right"
                    />
                  </View>

                  <View style={{ height: 14 }} />

                  <PrimaryButton
                    label={t('account.gate.signInCta')}
                    onPress={submit}
                    disabled={!canSubmit}
                  />

                  {!!onGoogle && (
                    <>
                      <View style={{ height: 12 }} />
                      <GoogleButton
                        label={t('account.actions.google')}
                        onPress={onGooglePress}
                        disabled={!!cloudBusy || submitting}
                      />
                    </>
                  )}

                  <View style={{ height: 12 }} />

                  <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
                    <Text style={{ color: 'rgba(255,255,255,0.82)', fontWeight: '800' }}>
                      {t('account.gate.noAccount')}
                    </Text>
                    <LinkText
                      label={t('account.gate.signUpLink')}
                      onPress={toggleMode}
                      color="#ffffff"
                    />
                  </View>
                </View>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </ExpoImageBackground>
    </SafeAreaView>
  );
}
