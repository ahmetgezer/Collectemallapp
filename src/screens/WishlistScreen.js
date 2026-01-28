import React from 'react';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { Image, Modal, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AnimatedPressable from '../components/AnimatedPressable';

const ss = {
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
};

export default function WishlistScreen({
  theme,
  locale,
  pageScrollStyle,
  pageContentStyle,
  renderPageHeader,
  collectionType,
  setView,
  wishlist,
  editingWish,
  setEditingWish,
  updateWishInStore,
  addWishInStore,
  deleteWish,
  cancelScheduled,
  scheduleOneTimeReminder,
  alertImportant,
}) {
  const { t } = useTranslation();

  return (
    <>
      <SafeAreaView
        style={{ flex: 1, backgroundColor: theme.bg }}
        edges={['left', 'right', 'bottom']}
      >
        <ScrollView
          style={pageScrollStyle}
          contentContainerStyle={{ ...pageContentStyle, flexGrow: 1 }}
        >
          {renderPageHeader(
            t('wishlist.title'),
            () =>
              setView(
                collectionType === 'modelcars'
                  ? 'modelcars_home'
                  : collectionType === 'figures'
                    ? 'figures_home'
                    : 'library'
              ),
            <Pressable onPress={() => setEditingWish({})}>
              <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '600' }}>
                + {t('common.new')}
              </Text>
            </Pressable>
          )}

          {wishlist.length === 0 ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: 0.7 }}>
              <Feather name="heart" size={48} color={theme.sub} style={{ marginBottom: 12 }} />
              <Text style={{ color: theme.sub, fontSize: 16, textAlign: 'center' }}>
                {t('wishlist.empty')}
              </Text>
              <View style={{ width: 180, marginTop: 16 }}>
                <AnimatedPressable
                  onPress={() => setEditingWish({})}
                  haptic={true}
                  style={[
                    ss.btn,
                    {
                      backgroundColor: theme.primary,
                      borderRadius: 22,
                      minHeight: 44,
                    },
                  ]}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                    }}
                  >
                    <Feather name="plus-circle" size={20} color={theme.primaryText} />
                    <Text
                      style={[
                        ss.btnText,
                        { color: theme.primaryText, fontWeight: '700', fontSize: 16 },
                      ]}
                    >
                      {t('wishlist.add')}
                    </Text>
                  </View>
                </AnimatedPressable>
              </View>
            </View>
          ) : (
            <View>
              {wishlist.map((wish) => {
                const completed = wish.completed;
                return (
                  <View
                    key={wish.id}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: completed ? theme.chip : theme.card,
                      borderRadius: 14,
                      padding: 14,
                      marginBottom: 12,
                      borderWidth: 1,
                      borderColor: completed ? theme.primary : theme.line,
                      shadowColor: '#000',
                      shadowOpacity: 0.06,
                      shadowRadius: 4,
                      elevation: 2,
                    }}
                  >
                    {wish.imageUrl ? (
                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          overflow: 'hidden',
                          marginRight: 14,
                          backgroundColor: theme.line,
                        }}
                      >
                        <Image
                          source={{ uri: wish.imageUrl }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      </View>
                    ) : (
                      <View
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 22,
                          backgroundColor: completed ? theme.primary : theme.line,
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 14,
                        }}
                      >
                        <Feather
                          name={completed ? 'check-circle' : 'bookmark'}
                          size={28}
                          color={completed ? '#fff' : theme.text}
                        />
                      </View>
                    )}
                    <Pressable onPress={() => setEditingWish(wish)} style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: 'bold',
                          color: completed ? theme.primary : theme.text,
                          textDecorationLine: completed ? 'line-through' : 'none',
                        }}
                      >
                        {wish.title}
                      </Text>
                      {wish.description ? (
                        <Text
                          style={{
                            color: theme.sub,
                            marginTop: 2,
                            fontSize: 13,
                            textDecorationLine: completed ? 'line-through' : 'none',
                          }}
                        >
                          {wish.description}
                        </Text>
                      ) : null}
                      {wish.targetDate ? (
                        <Text style={{ color: theme.sub, marginTop: 2, fontSize: 12 }}>
                          {t('wishlist.targetPrefix') + wish.targetDate}
                        </Text>
                      ) : null}
                    </Pressable>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 8 }}>
                      <Pressable
                        onPress={() => {
                          const w = wishlist.find((x) => x.id === wish.id);
                          if (w) updateWishInStore(wish.id, { completed: !w.completed });
                        }}
                        style={({ pressed }) => [
                          {
                            backgroundColor: completed ? theme.primary : theme.chip,
                            borderRadius: 8,
                            padding: 6,
                            marginRight: 6,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                      >
                        <Feather
                          name={completed ? 'rotate-ccw' : 'check-circle'}
                          size={22}
                          color={completed ? '#fff' : theme.text}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() => deleteWish(wish.id)}
                        style={({ pressed }) => [
                          {
                            backgroundColor: theme.chip,
                            borderRadius: 8,
                            padding: 6,
                            opacity: pressed ? 0.7 : 1,
                          },
                        ]}
                      >
                        <Feather name="trash-2" size={22} color={theme.text} />
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Wishlist Item Form Modal */}
      <Modal
        visible={editingWish !== null && editingWish !== undefined}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingWish(null)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
          <View style={{ padding: 16, flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
              }}
            >
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text }}>
                {editingWish?.id ? t('wishlist.form.editTitle') : t('wishlist.form.newTitle')}
              </Text>
              <Pressable onPress={() => setEditingWish(null)}>
                <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '600' }}>
                  {t('common.close')}
                </Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Title */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.form.fields.title')} *
              </Text>
              <TextInput
                placeholder={t('wishlist.form.placeholders.title')}
                placeholderTextColor={theme.subtext}
                value={editingWish?.title || ''}
                onChangeText={(text) => setEditingWish({ ...editingWish, title: text })}
                style={{
                  backgroundColor: theme.card,
                  color: theme.text,
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: theme.line,
                }}
              />

              {/* Description */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.form.fields.description')}
              </Text>
              <TextInput
                placeholder={t('wishlist.form.placeholders.description')}
                placeholderTextColor={theme.subtext}
                value={editingWish?.description || ''}
                onChangeText={(text) => setEditingWish({ ...editingWish, description: text })}
                multiline
                numberOfLines={4}
                style={{
                  backgroundColor: theme.card,
                  color: theme.text,
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: theme.line,
                  textAlignVertical: 'top',
                }}
              />

              {/* Priority */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.form.fields.priority')}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                {['low', 'medium', 'high'].map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => setEditingWish({ ...editingWish, priority: p })}
                    style={{
                      flex: 1,
                      padding: 10,
                      borderRadius: 8,
                      backgroundColor: editingWish?.priority === p ? theme.primary : theme.card,
                      borderWidth: 1,
                      borderColor: editingWish?.priority === p ? theme.primary : theme.line,
                    }}
                  >
                    <Text
                      style={{
                        color: editingWish?.priority === p ? theme.primaryText : theme.text,
                        fontWeight: '600',
                        textAlign: 'center',
                      }}
                    >
                      {p === 'low'
                        ? t('wishlist.form.priority.low')
                        : p === 'medium'
                          ? t('wishlist.form.priority.medium')
                          : t('wishlist.form.priority.high')}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Target Date - Calendar Picker */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.form.fields.targetDate')}
              </Text>
              <View style={{ marginBottom: 16 }}>
                {/* Date Display Button */}
                <Pressable
                  onPress={() =>
                    setEditingWish({ ...editingWish, showCalendar: !editingWish?.showCalendar })
                  }
                  style={{
                    backgroundColor: theme.card,
                    padding: 12,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: editingWish?.showCalendar ? theme.primary : theme.line,
                    marginBottom: editingWish?.showCalendar ? 12 : 0,
                  }}
                >
                  <Text style={{ color: theme.text, textAlign: 'center', fontWeight: '600' }}>
                    {editingWish?.targetDate
                      ? new Date(editingWish.targetDate).toLocaleDateString(locale, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : t('wishlist.form.selectDate')}
                  </Text>
                </Pressable>

                {/* Calendar Grid */}
                {editingWish?.showCalendar && (
                  <View
                    style={{
                      backgroundColor: theme.card,
                      borderRadius: 8,
                      padding: 12,
                      borderWidth: 1,
                      borderColor: theme.line,
                    }}
                  >
                    {/* Month/Year Navigation */}
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <Pressable
                        onPress={() => {
                          const date = editingWish?.targetDate
                            ? new Date(editingWish.targetDate)
                            : new Date();
                          date.setMonth(date.getMonth() - 1);
                          setEditingWish({
                            ...editingWish,
                            targetDate: date.toISOString().split('T')[0],
                          });
                        }}
                        style={{ padding: 8 }}
                      >
                        <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>
                          {'<'}
                        </Text>
                      </Pressable>
                      <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>
                        {editingWish?.targetDate
                          ? new Date(editingWish.targetDate).toLocaleDateString(locale, {
                              month: 'long',
                              year: 'numeric',
                            })
                          : new Date().toLocaleDateString(locale, {
                              month: 'long',
                              year: 'numeric',
                            })}
                      </Text>
                      <Pressable
                        onPress={() => {
                          const date = editingWish?.targetDate
                            ? new Date(editingWish.targetDate)
                            : new Date();
                          date.setMonth(date.getMonth() + 1);
                          setEditingWish({
                            ...editingWish,
                            targetDate: date.toISOString().split('T')[0],
                          });
                        }}
                        style={{ padding: 8 }}
                      >
                        <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>
                          {'>'}
                        </Text>
                      </Pressable>
                    </View>

                    {/* Day Labels */}
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-around',
                        marginBottom: 8,
                      }}
                    >
                      {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => (
                        <Text
                          key={day}
                          style={{
                            color: theme.subtext,
                            fontWeight: '600',
                            flex: 1,
                            textAlign: 'center',
                            fontSize: 12,
                          }}
                        >
                          {t(`calendar.weekdaysShort.${day}`)}
                        </Text>
                      ))}
                    </View>

                    {/* Days Grid */}
                    <View>
                      {(() => {
                        const displayDate = editingWish?.targetDate
                          ? new Date(editingWish.targetDate)
                          : new Date();
                        const year = displayDate.getFullYear();
                        const month = displayDate.getMonth();
                        const firstDay = new Date(year, month, 1);
                        const lastDay = new Date(year, month + 1, 0);
                        const startDate = new Date(firstDay);
                        startDate.setDate(startDate.getDate() - firstDay.getDay());

                        const weeks = [];
                        let currentDate = new Date(startDate);
                        while (currentDate <= lastDay || weeks[weeks.length - 1].length < 7) {
                          if (!weeks[weeks.length - 1] || weeks[weeks.length - 1].length === 7) {
                            weeks.push([]);
                          }
                          weeks[weeks.length - 1].push(new Date(currentDate));
                          currentDate.setDate(currentDate.getDate() + 1);
                        }

                        return weeks.map((week, weekIdx) => (
                          <View
                            key={weekIdx}
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-around',
                              marginBottom: 6,
                            }}
                          >
                            {week.map((date, dateIdx) => {
                              const isCurrentMonth = date.getMonth() === month;
                              const isSelected =
                                editingWish?.targetDate &&
                                new Date(editingWish.targetDate).toDateString() ===
                                  date.toDateString();
                              return (
                                <Pressable
                                  key={dateIdx}
                                  onPress={() => {
                                    const dateStr = date.toISOString().split('T')[0];
                                    setEditingWish({
                                      ...editingWish,
                                      targetDate: dateStr,
                                      showCalendar: false,
                                    });
                                  }}
                                  style={{
                                    flex: 1,
                                    aspectRatio: 1,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    borderRadius: 6,
                                    backgroundColor: isSelected
                                      ? theme.primary
                                      : isCurrentMonth
                                        ? theme.card
                                        : 'transparent',
                                    borderWidth: isSelected ? 0 : 1,
                                    borderColor: isCurrentMonth ? theme.line : 'transparent',
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: isSelected
                                        ? theme.background
                                        : isCurrentMonth
                                          ? theme.text
                                          : theme.subtext,
                                      fontWeight: isSelected ? '700' : '500',
                                      fontSize: 12,
                                    }}
                                  >
                                    {date.getDate()}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>
                        ));
                      })()}
                    </View>
                  </View>
                )}
              </View>

              {/* Category */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.form.fields.category')}
              </Text>
              <TextInput
                placeholder={t('wishlist.form.placeholders.category')}
                placeholderTextColor={theme.subtext}
                value={editingWish?.category || ''}
                onChangeText={(text) => setEditingWish({ ...editingWish, category: text })}
                style={{
                  backgroundColor: theme.card,
                  color: theme.text,
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: theme.line,
                }}
              />

              {/* Link */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.form.fields.link')}
              </Text>
              <TextInput
                placeholder="https://example.com"
                placeholderTextColor={theme.subtext}
                value={editingWish?.link || ''}
                onChangeText={(text) => setEditingWish({ ...editingWish, link: text })}
                style={{
                  backgroundColor: theme.card,
                  color: theme.text,
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: theme.line,
                }}
              />

              {/* Price */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.form.fields.price')}
              </Text>
              <TextInput
                placeholder="100.00"
                placeholderTextColor={theme.subtext}
                value={editingWish?.price || ''}
                onChangeText={(text) => setEditingWish({ ...editingWish, price: text })}
                keyboardType="decimal-pad"
                style={{
                  backgroundColor: theme.card,
                  color: theme.text,
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: theme.line,
                }}
              />

              {/* Image URL */}
              <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                {t('wishlist.imageUrlLabel')}
              </Text>
              <TextInput
                placeholder="https://example.com/image.jpg"
                placeholderTextColor={theme.subtext}
                value={editingWish?.imageUrl || ''}
                onChangeText={(text) => setEditingWish({ ...editingWish, imageUrl: text })}
                style={{
                  backgroundColor: theme.card,
                  color: theme.text,
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: theme.line,
                }}
              />

              {/* Image Preview */}
              {editingWish?.imageUrl && (
                <View style={{ marginBottom: 16, borderRadius: 8, overflow: 'hidden' }}>
                  <Image
                    source={{ uri: editingWish.imageUrl }}
                    style={{ width: '100%', height: 150, backgroundColor: theme.card }}
                    resizeMode="contain"
                  />
                </View>
              )}

              {/* Reminder */}
              <View
                style={{
                  backgroundColor: theme.card,
                  borderRadius: 12,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: theme.line,
                  marginBottom: 16,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 4 }}>
                      {t('wishlist.reminder.title')}
                    </Text>
                    <Text style={{ color: theme.sub, fontSize: 12 }}>
                      {t('wishlist.reminder.subtitle')}
                    </Text>
                  </View>
                  <Switch
                    value={!!editingWish?.alarmEnabled}
                    onValueChange={(val) => setEditingWish({ ...editingWish, alarmEnabled: val })}
                    trackColor={{ false: theme.line, true: theme.primary }}
                    thumbColor={editingWish?.alarmEnabled ? theme.bg : theme.subtext}
                  />
                </View>

                {!!editingWish?.alarmEnabled && (
                  <View style={{ marginTop: 10 }}>
                    <Text style={{ color: theme.sub, fontSize: 12 }}>
                      {t('wishlist.reminder.timeHint')}
                    </Text>
                    {!editingWish?.targetDate && (
                      <Text style={{ color: theme.sub, fontSize: 12, marginTop: 6 }}>
                        {t('wishlist.reminder.needsTargetDate')}
                      </Text>
                    )}
                  </View>
                )}
              </View>

              {/* Save Button */}
              <Pressable
                onPress={() => {
                  if (!editingWish?.title?.trim()) {
                    alertImportant(t('error.title'), t('wishlist.titleRequired'));
                    return;
                  }
                  (async () => {
                    const nextId = editingWish?.id || Date.now().toString();
                    const prev = wishlist.find((x) => x.id === nextId);
                    const next = {
                      ...(prev || {}),
                      ...editingWish,
                      id: nextId,
                      completed: prev?.completed ?? false,
                      createdAt: prev?.createdAt || new Date().toISOString(),
                    };

                    const prevAlarmId = prev?.alarmNotificationId || null;
                    const wantAlarm = !!next.alarmEnabled && !!next.targetDate && !next.completed;

                    if (prevAlarmId && (!wantAlarm || prev?.targetDate !== next.targetDate)) {
                      await cancelScheduled(prevAlarmId);
                      next.alarmNotificationId = null;
                    }

                    if (wantAlarm && !next.alarmNotificationId) {
                      const parts = String(next.targetDate)
                        .split('-')
                        .map((x) => Number(x));
                      if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
                        const when = new Date(parts[0], parts[1] - 1, parts[2], 9, 0, 0, 0);
                        const nid = await scheduleOneTimeReminder({
                          title: t('wishlist.reminder.notificationTitle'),
                          body: `${next.title || ''}`,
                          date: when,
                          data: { type: 'wishlist', id: next.id },
                        });
                        if (nid) next.alarmNotificationId = nid;
                      }
                    }

                    if (editingWish?.id) updateWishInStore(next.id, next);
                    else addWishInStore(next);
                    setEditingWish(null);
                  })();
                }}
                style={{
                  backgroundColor: theme.primary,
                  padding: 14,
                  borderRadius: 8,
                  alignItems: 'center',
                  marginBottom: 16,
                }}
              >
                <Text style={{ color: theme.primaryText, fontWeight: '700', fontSize: 16 }}>
                  {editingWish?.id ? t('common.update') : t('common.add')}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}
