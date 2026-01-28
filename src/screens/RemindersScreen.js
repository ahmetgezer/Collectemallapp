import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ConfirmModal from '../components/ConfirmModal';
import { ensureArray } from '../utils/collectionHelpers';

export default function RemindersScreen({
  theme,
  locale,
  pageScrollStyle,
  pageContentStyle,
  renderPageHeader,
  collectionType,
  setCollectionType,
  setSelected,
  setView,
  collection,
  manga,
  wishlist,
  comicReminders,
  onDeleteComicReminder,
  mangaReminders,
  onDeleteMangaReminder,
}) {
  const { t } = useTranslation();
  const [confirmState, setConfirmState] = React.useState(null);

  const openConfirm = React.useCallback((opts) => {
    setConfirmState(opts || null);
  }, []);

  const closeConfirm = React.useCallback(() => {
    setConfirmState(null);
  }, []);

  const handleConfirm = React.useCallback(async () => {
    const action = confirmState?.onConfirm;
    closeConfirm();
    if (action) await action();
  }, [confirmState, closeConfirm]);

  const handleCancel = React.useCallback(() => {
    const action = confirmState?.onCancel;
    closeConfirm();
    if (action) action();
  }, [confirmState, closeConfirm]);

  const comicsById = React.useMemo(() => {
    const m = new Map();
    ensureArray(collection).forEach((c) => {
      const id = c?.id || c?.isbn;
      if (id) m.set(String(id), c);
    });
    return m;
  }, [collection]);

  const mangaById = React.useMemo(() => {
    const m = new Map();
    ensureArray(manga).forEach((c) => {
      const id = c?.id || c?.isbn;
      if (id) m.set(String(id), c);
    });
    return m;
  }, [manga]);

  const remindersList = React.useMemo(() => {
    const now = Date.now();
    return ensureArray(comicReminders)
      .map((r) => ({
        ...r,
        itemId: String(r?.itemId || ''),
        scheduledAtMs:
          Number(r?.scheduledAtMs) || (r?.scheduledAt ? new Date(r.scheduledAt).getTime() : NaN),
      }))
      .filter((r) => r?.id && r.itemId && Number.isFinite(r.scheduledAtMs) && r.scheduledAtMs > now)
      .sort((a, b) => Number(a.scheduledAtMs) - Number(b.scheduledAtMs));
  }, [comicReminders]);

  const mangaRemindersList = React.useMemo(() => {
    const now = Date.now();
    return ensureArray(mangaReminders)
      .map((r) => ({
        ...r,
        itemId: String(r?.itemId || ''),
        scheduledAtMs:
          Number(r?.scheduledAtMs) || (r?.scheduledAt ? new Date(r.scheduledAt).getTime() : NaN),
      }))
      .filter((r) => r?.id && r.itemId && Number.isFinite(r.scheduledAtMs) && r.scheduledAtMs > now)
      .sort((a, b) => Number(a.scheduledAtMs) - Number(b.scheduledAtMs));
  }, [mangaReminders]);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.bg }}
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView style={pageScrollStyle} contentContainerStyle={{ ...pageContentStyle, gap: 12 }}>
        {renderPageHeader(
          t('reminders.title'),
          () =>
            setView(
              collectionType === 'modelcars'
                ? 'modelcars_home'
                : collectionType === 'figures'
                  ? 'figures_home'
                  : collectionType === 'manga'
                    ? 'manga_home'
                    : 'library'
            ),
          null
        )}

        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 12,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 4 }}>
            {t('reminders.comics.title')}
          </Text>
          <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 10 }}>
            {t('reminders.comics.count', { count: remindersList.length })}
          </Text>

          {remindersList.length === 0 ? (
            <Text style={{ color: theme.sub, fontSize: 12 }}>{t('reminders.comics.empty')}</Text>
          ) : (
            <View style={{ gap: 10 }}>
              {remindersList.slice(0, 50).map((r) => {
                const comic = comicsById.get(r.itemId) || null;
                const title = comic?.trTitle || comic?.title || t('common.noTitle');
                const image = comic?.image || comic?.images?.[0] || null;
                const when = new Date(r.scheduledAtMs);
                const whenLabel = when.toLocaleString(locale, {
                  year: 'numeric',
                  month: 'short',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <Pressable
                    key={String(r.id)}
                    onPress={() => {
                      setCollectionType('comics');
                      setSelected(r.itemId);
                      setView('detail');
                    }}
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.75 : 1,
                      padding: 10,
                      borderRadius: 12,
                      backgroundColor: theme.bg,
                      borderWidth: 1,
                      borderColor: theme.line,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                    })}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        overflow: 'hidden',
                        backgroundColor: theme.bgAlt,
                        borderWidth: 1,
                        borderColor: theme.line,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {image ? (
                        <Image source={{ uri: image }} style={{ width: '100%', height: '100%' }} />
                      ) : (
                        <Feather name="clock" size={18} color={theme.sub} />
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '800' }} numberOfLines={1}>
                        {title}
                      </Text>
                      <Text style={{ color: theme.sub, fontSize: 12 }} numberOfLines={1}>
                        {whenLabel}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() =>
                        openConfirm({
                          title: t('common.delete'),
                          message: t('reminders.comics.deleteConfirm'),
                          confirmText: t('common.delete'),
                          cancelText: t('common.cancel'),
                          destructive: true,
                          onConfirm: async () => onDeleteComicReminder(String(r.id)),
                        })
                      }
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.6 : 1,
                        padding: 8,
                        borderRadius: 10,
                        backgroundColor: theme.bgAlt,
                        borderWidth: 1,
                        borderColor: theme.line,
                      })}
                    >
                      <Feather name="trash-2" size={16} color={theme.sub} />
                    </Pressable>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 12,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 4 }}>
            {t('reminders.manga.title')}
          </Text>
          <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 10 }}>
            {t('reminders.manga.count', { count: mangaRemindersList.length })}
          </Text>

          {mangaRemindersList.length === 0 ? (
            <Text style={{ color: theme.sub, fontSize: 12 }}>{t('reminders.manga.empty')}</Text>
          ) : (
            <View style={{ gap: 10 }}>
              {mangaRemindersList.slice(0, 50).map((r) => {
                const item = mangaById.get(r.itemId) || null;
                const title = item?.trTitle || item?.title || t('common.noTitle');
                const image = item?.image || item?.images?.[0] || null;
                const when = new Date(r.scheduledAtMs);
                const whenLabel = when.toLocaleString(locale, {
                  year: 'numeric',
                  month: 'short',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <Pressable
                    key={String(r.id)}
                    onPress={() => {
                      setCollectionType('manga');
                      setSelected(r.itemId);
                      setView('mangaDetail');
                    }}
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.75 : 1,
                      padding: 10,
                      borderRadius: 12,
                      backgroundColor: theme.bg,
                      borderWidth: 1,
                      borderColor: theme.line,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                    })}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        overflow: 'hidden',
                        backgroundColor: theme.bgAlt,
                        borderWidth: 1,
                        borderColor: theme.line,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {image ? (
                        <Image source={{ uri: image }} style={{ width: '100%', height: '100%' }} />
                      ) : (
                        <Feather name="clock" size={18} color={theme.sub} />
                      )}
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={{ color: theme.text, fontWeight: '800' }} numberOfLines={1}>
                        {title}
                      </Text>
                      <Text style={{ color: theme.sub, fontSize: 12 }} numberOfLines={1}>
                        {whenLabel}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() =>
                        openConfirm({
                          title: t('common.delete'),
                          message: t('reminders.manga.deleteConfirm'),
                          confirmText: t('common.delete'),
                          cancelText: t('common.cancel'),
                          destructive: true,
                          onConfirm: async () =>
                            onDeleteMangaReminder && (await onDeleteMangaReminder(String(r.id))),
                        })
                      }
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.6 : 1,
                        padding: 8,
                        borderRadius: 10,
                        backgroundColor: theme.bgAlt,
                        borderWidth: 1,
                        borderColor: theme.line,
                      })}
                    >
                      <Feather name="trash-2" size={16} color={theme.sub} />
                    </Pressable>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {(() => {
          const active = ensureArray(wishlist).filter(
            (w) => w?.alarmEnabled && w?.targetDate && !w?.completed
          );
          return (
            <View
              style={{
                backgroundColor: theme.card,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: theme.line,
                padding: 12,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 4 }}>
                {t('reminders.wishlist.title')}
              </Text>
              <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 10 }}>
                {t('reminders.wishlist.count', { count: active.length })}
              </Text>
              <Pressable
                onPress={() => setView('wishlist')}
                style={{
                  backgroundColor: theme.bg,
                  borderWidth: 1,
                  borderColor: theme.line,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  alignSelf: 'flex-start',
                }}
              >
                <Text style={{ color: theme.text, fontWeight: '700' }}>
                  {t('reminders.wishlist.open')}
                </Text>
              </Pressable>
            </View>
          );
        })()}
      </ScrollView>

      <ConfirmModal
        visible={!!confirmState}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmText={confirmState?.confirmText || t('common.ok')}
        cancelText={confirmState?.cancelText || t('common.cancel')}
        destructive={!!confirmState?.destructive}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        theme={theme}
      />
    </SafeAreaView>
  );
}
