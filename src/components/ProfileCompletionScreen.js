import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { updateProfile } from 'firebase/auth';
import { alertImportant } from '../utils/alertStrategy';
import { getFirebaseAuth, getFirebaseDb, getFirebaseStorage } from '../firebase';
import { saveUserProfile, uploadUserProfilePhoto } from '../services/userProfile';

// eslint-disable-next-line no-unused-vars
const __ensureUsedProfileCompletion = [
  React,
  useMemo,
  useState,
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  Feather,
  SafeAreaView,
  ImagePicker,
];

function LabeledInput({
  label,
  value,
  onChangeText,
  placeholder,
  theme,
  editable = true,
  autoCapitalize,
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '900' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.sub}
        editable={editable}
        autoCapitalize={autoCapitalize}
        style={{
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: editable ? theme.bg : theme.card,
          color: theme.text,
          borderRadius: 14,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontSize: 16,
          fontWeight: '700',
        }}
      />
    </View>
  );
}

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedProfileCompletionComponents = [LabeledInput];

export default function ProfileCompletionScreen({
  theme,
  user,
  initialProfile,
  onDone,
  onSignOut,
}) {
  const { t } = useTranslation();

  const [firstName, setFirstName] = useState(String(initialProfile?.firstName ?? '').trim());
  const [lastName, setLastName] = useState(String(initialProfile?.lastName ?? '').trim());
  const [pickedUri, setPickedUri] = useState(null);
  const [saving, setSaving] = useState(false);

  const email = String(initialProfile?.email ?? user?.email ?? '').trim();

  const existingPhotoUrl = useMemo(() => {
    const p = String(initialProfile?.photoUrl ?? '').trim();
    if (p) return p;
    const u = String(user?.photoURL ?? '').trim();
    return u || '';
  }, [initialProfile?.photoUrl, user?.photoURL]);

  const previewUri = pickedUri || existingPhotoUrl || null;

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      alertImportant(t('profile.photo.permission.title'), t('profile.photo.permission.body'));
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });

    if (res.canceled) return;
    const uri = res.assets?.[0]?.uri;
    if (uri) setPickedUri(uri);
  };

  const save = async () => {
    const fn = String(firstName).trim();
    const ln = String(lastName).trim();

    if (!fn) return alertImportant(t('profile.required'), t('profile.firstName.required'));
    if (!ln) return alertImportant(t('profile.required'), t('profile.lastName.required'));
    if (!email) return alertImportant(t('profile.required'), t('profile.email.required'));

    setSaving(true);
    try {
      const auth = getFirebaseAuth();
      const db = getFirebaseDb();
      const storage = getFirebaseStorage();
      const uid = user?.uid || auth?.currentUser?.uid;
      if (!uid) throw new Error('Kullanıcı bulunamadı');

      let photoUrl = existingPhotoUrl;
      if (pickedUri) photoUrl = await uploadUserProfilePhoto(storage, uid, pickedUri);

      const profile = await saveUserProfile(db, uid, {
        firstName: fn,
        lastName: ln,
        email,
        photoUrl,
      });

      try {
        await updateProfile(auth.currentUser, {
          displayName: `${fn} ${ln}`.trim(),
          photoURL: photoUrl,
        });
      } catch {
        // ignore
      }

      onDone?.(profile);
    } catch (e) {
      alertImportant(t('profile.saveError.title'), String(e?.message || e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            borderRadius: 18,
            padding: 16,
          }}
        >
          <Text style={{ color: theme.text, fontSize: 22, fontWeight: '900' }}>
            {t('profile.complete.title', 'Profilini Tamamla')}
          </Text>
          <Text style={{ color: theme.sub, marginTop: 6, lineHeight: 18 }}>
            {t('profile.complete.subtitle')}
          </Text>
        </View>

        <View style={{ alignItems: 'center', marginTop: 16 }}>
          <Pressable onPress={pickPhoto} style={{ alignItems: 'center' }}>
            <View style={{ position: 'relative' }}>
              {previewUri ? (
                <Image
                  source={{ uri: previewUri }}
                  style={{
                    width: 104,
                    height: 104,
                    borderRadius: 52,
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.line,
                  }}
                />
              ) : (
                <View
                  style={{
                    width: 104,
                    height: 104,
                    borderRadius: 52,
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.line,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Feather name="user" size={28} color={theme.sub} />
                </View>
              )}

              <View
                style={{
                  position: 'absolute',
                  right: -2,
                  bottom: -2,
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: theme.primary,
                  borderWidth: 2,
                  borderColor: theme.card,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Feather name="camera" size={16} color={theme.primaryText ?? '#fff'} />
              </View>
            </View>

            <Text style={{ color: theme.primary, fontWeight: '900', marginTop: 10 }}>
              {t('profile.photo.pick')}
            </Text>
          </Pressable>
        </View>

        <View style={{ marginTop: 18, gap: 14 }}>
          <LabeledInput
            label={t('profile.firstName', 'Ad') + ' *'}
            value={firstName}
            onChangeText={setFirstName}
            placeholder={t('profile.firstName.placeholder')}
            theme={theme}
            autoCapitalize="words"
          />
          <LabeledInput
            label={t('profile.lastName', 'Soyad') + ' *'}
            value={lastName}
            onChangeText={setLastName}
            placeholder={t('profile.lastName.placeholder')}
            theme={theme}
            autoCapitalize="words"
          />
          <LabeledInput
            label={t('profile.email', 'E-posta') + ' *'}
            value={email}
            onChangeText={() => {}}
            placeholder="-"
            theme={theme}
            editable={false}
          />
        </View>

        <View style={{ marginTop: 18, gap: 10 }}>
          <Pressable
            onPress={saving ? undefined : save}
            style={({ pressed }) => ({
              backgroundColor: theme.primary,
              borderRadius: 14,
              paddingVertical: 14,
              alignItems: 'center',
              opacity: saving ? 0.75 : pressed ? 0.92 : 1,
            })}
          >
            {saving ? (
              <ActivityIndicator color={theme.primaryText ?? '#fff'} />
            ) : (
              <Text style={{ color: theme.primaryText ?? '#fff', fontWeight: '900', fontSize: 16 }}>
                {t('common.save', 'Kaydet')}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={onSignOut}
            style={({ pressed }) => ({
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: pressed ? theme.bg : theme.card,
              borderRadius: 14,
              paddingVertical: 12,
              alignItems: 'center',
            })}
          >
            <Text style={{ color: theme.text, fontWeight: '900' }}>
              {t('account.actions.signOut')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
