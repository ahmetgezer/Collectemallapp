import React from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import SearchFieldBar from './SearchFieldBar';
// eslint-disable-next-line no-unused-vars
const __ensureUsedAppTopBar = [
  React,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
  SearchFieldBar,
  Feather,
];

function AppTopBar({
  theme,
  title,
  onPressSearch,
  onPressMenu,
  onPressProfile,
  collectionType,
  logoSource,
  profileName,
  searchOpen = false,
  searchValue = '',
  searchPlaceholder,
  onChangeSearch,
  onCancelSearch,
  searchType, // eslint-disable-line no-unused-vars
  searchField,
  onChangeSearchField,
}) {
  const { t } = useTranslation();
  const effectivePlaceholder = searchPlaceholder ?? t('common.searchPlaceholder');
  const cleanProfileName = typeof profileName === 'string' ? profileName.trim() : '';

  return (
    <View
      style={[
        styles.top,
        {
          borderBottomColor: theme.line,
          backgroundColor: theme.card,
          flexDirection: 'column',
        },
      ]}
    >
      {/* Üst satır: logo + input + butonlar */}
      <View
        style={{
          width: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        {/* Sol: logo + başlık / arama kutusu */}
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.chip,
              borderWidth: 1,
              borderColor: theme.line,
            }}
          >
            {logoSource ? (
              <Image
                source={logoSource}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <Text style={{ fontSize: 18 }}>📚</Text>
            )}
          </View>

          {searchOpen ? (
            <TextInput
              value={searchValue}
              onChangeText={onChangeSearch}
              placeholder={effectivePlaceholder}
              placeholderTextColor={theme.sub}
              autoFocus
              returnKeyType="search"
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                color: theme.text,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 8,
              }}
            />
          ) : (
            <View style={{ flex: 1 }}>
              {!!cleanProfileName && (
                <Text
                  style={{ color: theme.sub, fontSize: 12, fontWeight: '700' }}
                  numberOfLines={1}
                >
                  {t('profile.greeting', { name: cleanProfileName })}
                </Text>
              )}
              <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
                {title}
              </Text>
            </View>
          )}
        </View>

        {/* Sağ: arama/iptal + menü */}
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          {!searchOpen ? (
            <Pressable
              onPress={onPressProfile}
              style={({ pressed }) => [
                {
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  borderRadius: 8,
                  backgroundColor: pressed ? theme.line : theme.bg,
                },
              ]}
            >
              <Feather name="user" size={18} color={theme.text} />
            </Pressable>
          ) : null}

          {!searchOpen ? (
            <Pressable
              onPress={onPressSearch}
              style={({ pressed }) => [
                {
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  borderRadius: 8,
                  backgroundColor: pressed ? theme.line : theme.bg,
                },
              ]}
            >
              <Feather name="search" size={18} color={theme.text} />
            </Pressable>
          ) : (
            <Pressable
              onPress={onCancelSearch}
              style={({ pressed }) => [
                {
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  borderRadius: 8,
                  backgroundColor: pressed ? theme.line : theme.bg,
                },
              ]}
            >
              <Feather name="x" size={18} color={theme.text} />
            </Pressable>
          )}

          <Pressable
            onPress={onPressMenu}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 8,
              backgroundColor: theme.primary,
            }}
          >
            <Feather name="menu" size={18} color={theme.primaryText ?? '#fff'} />
          </Pressable>
        </View>
      </View>

      {/* Arama açıkken: bilgi şeridi TopBar'ın içinde */}
      {searchOpen ? (
        <View
          style={{
            width: '100%',
            marginTop: 8,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: theme.line,
          }}
        >
          <SearchFieldBar
            theme={theme}
            type={collectionType}
            field={searchField}
            onChange={onChangeSearchField}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '800' },
});

export default AppTopBar;
