import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { Image, Linking, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import Button from '../Button';
import ConfirmModal from '../ConfirmModal';
import { Field, Section } from '../FormComponents';
import MusicSuggestionCard from '../MusicSuggestionCard';
import ReadMoreText from '../ReadMoreText';
import { getRecommendationAds } from '../../services/newsAds';
import { initials, stringToColor } from '../../theme/colors';
import { buildRatesMatrix, fmtMoney, valueInCurrency } from '../../utils/currency';

export default function MangaDetails({
  it,
  theme,
  isFav,
  onBack,
  onEdit,
  onDelete,
  onToggleFav,
  reminders,
  onAddReminder,
  onDeleteReminder,
  fx,
  displayCcy,
  onOpenReminders,
  onOpenGallery,
}) {
  const { t, i18n } = useTranslation();
  const [showSimilar, setShowSimilar] = React.useState(false);
  const [confirmState, setConfirmState] = React.useState(null);
  const [reminderOpen, setReminderOpen] = React.useState(false);
  const [reminderDateAndroid, setReminderDateAndroid] = React.useState('');
  const [reminderHourAndroid, setReminderHourAndroid] = React.useState('20');
  const [reminderMinuteAndroid, setReminderMinuteAndroid] = React.useState('0');
  const [sponsoredRecommendation, setSponsoredRecommendation] = React.useState(null);
  const [similarList, setSimilarList] = React.useState(it?.similarSuggestions || []);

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

  if (!it) return null;

  const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';

  React.useEffect(() => {
    let active = true;
    if (!it?.similarSuggestions?.length) return () => {};
    (async () => {
      try {
        const ads = await getRecommendationAds('manga');
        const ad = Array.isArray(ads) ? ads[0] : null;
        if (!active || !ad) return;
        setSponsoredRecommendation(ad);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [it?.similarSuggestions?.length]);

  React.useEffect(() => {
    let active = true;
    const baseList = Array.isArray(it?.similarSuggestions) ? it.similarSuggestions : [];
    if (!baseList.length) {
      setSimilarList([]);
      return () => {};
    }
    const fetchGoogleCover = async (title) => {
      try {
        if (!title) return null;
        const res = await fetch(
          `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(
            title
          )}&maxResults=1`
        );
        if (!res.ok) return null;
        const json = await res.json();
        return json?.items?.[0]?.volumeInfo?.imageLinks?.thumbnail || null;
      } catch {
        return null;
      }
    };
    const fetchOpenLibraryCover = async (title) => {
      try {
        if (!title) return null;
        const res = await fetch(
          `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=1`
        );
        if (!res.ok) return null;
        const json = await res.json();
        const coverId = json?.docs?.[0]?.cover_i;
        return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null;
      } catch {
        return null;
      }
    };
    (async () => {
      const enriched = await Promise.all(
        baseList.map(async (item) => {
          const image = item?.image || item?.cover || item?.thumbnail || item?.thumb;
          if (image) return item;
          const title = item?.title || item?.name || '';
          const googleCover = await fetchGoogleCover(title);
          if (googleCover) return { ...item, image: googleCover };
          const olCover = await fetchOpenLibraryCover(title);
          return olCover ? { ...item, image: olCover } : item;
        })
      );
      if (!active) return;
      setSimilarList(enriched);
    })();
    return () => {
      active = false;
    };
  }, [it?.id, it?.similarSuggestions]);

  const openReminderPicker = React.useCallback(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    setReminderDateAndroid(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    );
    setReminderHourAndroid(String(d.getHours()));
    setReminderMinuteAndroid(String(d.getMinutes()));
    setReminderOpen(true);
  }, []);

  const upcomingReminders = React.useMemo(() => {
    const now = Date.now();
    return (Array.isArray(reminders) ? reminders : [])
      .map((r) => ({
        ...r,
        id: String(r?.id || ''),
        scheduledAtMs:
          Number(r?.scheduledAtMs) || (r?.scheduledAt ? new Date(r.scheduledAt).getTime() : NaN),
      }))
      .filter((r) => r.id && Number.isFinite(r.scheduledAtMs) && r.scheduledAtMs > now)
      .sort((a, b) => Number(a.scheduledAtMs) - Number(b.scheduledAtMs));
  }, [reminders]);

  const buildReminderDate = React.useCallback(() => {
    const raw = String(reminderDateAndroid || '').trim();
    const parts = raw.split('-');
    if (parts.length !== 3) return null;
    const yearPart = Number(parts[0]);
    const monthPart = Number(parts[1]);
    const dayPart = Number(parts[2]);
    if (!yearPart || !monthPart || !dayPart) return null;
    const hour = Number(reminderHourAndroid) || 0;
    const minute = Number(reminderMinuteAndroid) || 0;
    const date = new Date(yearPart, monthPart - 1, dayPart, hour, minute, 0, 0);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }, [reminderDateAndroid, reminderHourAndroid, reminderMinuteAndroid]);

  const title = String(it.title || '').trim() || `(${t('common.noTitle')})`;
  const author = String(it.author || '').trim();
  const publisher = String(it.publisher || '').trim();
  const publisherJP = String(it.publisherJP || '').trim();
  const year = String(it.year || '').trim();
  const isbn = String(it.isbn || '').trim();
  const originalTitle = String(it.originalTitle || '').trim();
  const volume = String(it.volume || '').trim();
  const demographic = String(it.demographic || '').trim();
  const seriesStatus = String(it.seriesStatus || '').trim();
  const edition = String(it.edition || '').trim();
  const translator = String(it.translator || '').trim();
  const readStatus = String(it.readStatus || '').trim();
  const purchaseType = String(it.purchaseType || '').trim();
  const description = String(it.info || it.description || it.notes || '').trim();
  const notes = String(it.notes || '').trim();
  const showNotes = !!notes && notes !== description;

  const effectiveCcy = displayCcy || 'TRY';
  const fxMatrixDetail = React.useMemo(() => buildRatesMatrix(fx || {}), [fx]);

  const nClean = React.useCallback((v) => {
    if (v == null) return undefined;
    const s = String(v)
      .replace(/[^0-9.,-]/g, '')
      .replace(',', '.');
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : undefined;
  }, []);

  const priceUSD = nClean(it.priceUSD);
  const valueTRY = nClean(it.valueTRY);
  const purchaseUSD = nClean(it.purchaseUSD);
  const purchaseTRY = nClean(it.purchaseTRY);
  const saleUSD = nClean(it.saleUSD);
  const saleTRY = nClean(it.saleTRY);

  const showPrices =
    !!purchaseType ||
    priceUSD != null ||
    valueTRY != null ||
    purchaseUSD != null ||
    purchaseTRY != null ||
    saleUSD != null ||
    saleTRY != null;

  const sponsoredTitle =
    sponsoredRecommendation?.title ||
    (sponsoredRecommendation?.titleKey ? t(sponsoredRecommendation.titleKey) : '');
  const sponsoredSubtitle =
    sponsoredRecommendation?.subtitle ||
    (sponsoredRecommendation?.subtitleKey ? t(sponsoredRecommendation.subtitleKey) : '');
  const sponsoredLink =
    sponsoredRecommendation?.link ||
    (sponsoredRecommendation?.linkKey ? t(sponsoredRecommendation.linkKey) : '');
  const sponsoredCta =
    sponsoredRecommendation?.ctaText ||
    (sponsoredRecommendation?.ctaTextKey
      ? t(sponsoredRecommendation.ctaTextKey)
      : t('recommendationModal.sponsoredCta'));
  const sponsoredLabel =
    sponsoredRecommendation?.label ||
    (sponsoredRecommendation?.labelKey
      ? t(sponsoredRecommendation.labelKey)
      : t('recommendationModal.sponsoredLabel'));

  const getReadStatusLabel = React.useCallback(
    (status) => {
      const raw = String(status || '').toLowerCase();
      if (raw.includes('okunmad')) return t('readStatus.unread');
      if (raw.includes('okunuyor')) return t('readStatus.reading');
      if (raw.includes('okundu')) return t('readStatus.read');
      switch (status) {
        case 'Okundu':
        case 'Read':
          return t('readStatus.read');
        case 'Unread':
          return t('readStatus.unread');
        case 'Reading':
          return t('readStatus.reading');
        default:
          return status;
      }
    },
    [t]
  );

  return (
    <>
      <ConfirmModal
        visible={!!confirmState}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmText={confirmState?.confirmText}
        cancelText={confirmState?.cancelText}
        destructive={confirmState?.destructive}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        theme={theme}
      />

      <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <Button
          title={`< ${t('common.back')}`}
          color={theme.text}
          textColor={theme.bg}
          onPress={onBack}
        />
        <View style={{ height: 12 }} />

        <View
          style={{
            borderRadius: 12,
            padding: 12,
            borderWidth: 1,
            marginBottom: 16,
            borderColor: theme.line,
            backgroundColor: theme.card,
          }}
        >
          <Pressable
            disabled={!it.image || !onOpenGallery}
            onPress={() => {
              if (!it.image || !onOpenGallery) return;
              const galleryImages =
                Array.isArray(it.images) && it.images.length > 0 ? it.images : [it.image];
              const coverIndex = Math.max(galleryImages.findIndex((uri) => uri === it.image), 0);
              onOpenGallery(galleryImages, coverIndex);
            }}
            style={{
              width: '100%',
              aspectRatio: 2 / 3,
              borderRadius: 12,
              overflow: 'hidden',
              backgroundColor: theme.line,
              marginBottom: 12,
            }}
          >
            {it.image ? (
              <Image
                source={{ uri: it.image }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: stringToColor(title || 'M'),
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 32 }}>
                  {initials(title || 'Manga')}
                </Text>
              </View>
            )}
          </Pressable>

          <Text style={{ color: theme.text, fontSize: 20, fontWeight: '700', lineHeight: 28 }}>
            {title}
          </Text>
          {!!author && <Text style={{ color: theme.sub, marginTop: 6 }}>{author}</Text>}

          {!!description && (
            <View
              style={{
                marginTop: 12,
                padding: 12,
                backgroundColor: theme.bg,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: theme.line,
              }}
            >
              <ReadMoreText
                text={description}
                numberOfLines={4}
                theme={theme}
                textStyle={{ color: theme.text, fontSize: 14, lineHeight: 22 }}
              />
            </View>
          )}

          <View
            style={{
              marginTop: 12,
              padding: 10,
              backgroundColor: theme.chip,
              borderRadius: 10,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.sub, fontSize: 13 }}>{t('details.estimatedValue')}</Text>
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
              {fmtMoney(valueInCurrency(it, effectiveCcy, fxMatrixDetail), effectiveCcy)}
            </Text>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              marginTop: 16,
              marginBottom: 8,
            }}
          >
            <Pressable
              onPress={onEdit}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                backgroundColor: theme.bgAlt,
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 10,
              })}
            >
              <Feather name="edit-3" size={16} color={theme.sub} />
            </Pressable>

            <Pressable
              onPress={onToggleFav}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                backgroundColor: theme.bgAlt,
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 10,
              })}
            >
              <Feather name="heart" size={16} color={isFav ? '#e11d48' : theme.sub} />
            </Pressable>

            {!!onAddReminder && (
              <Pressable
                onPress={openReminderPicker}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  backgroundColor: theme.bgAlt,
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  borderRadius: 10,
                  position: 'relative',
                })}
              >
                <Feather
                  name="bell"
                  size={16}
                  color={upcomingReminders.length ? theme.primary : theme.sub}
                />
              </Pressable>
            )}

            <Pressable
              onPress={() => {
                openConfirm({
                  title: t('common.delete'),
                  message: t('common.confirmDelete'),
                  confirmText: t('common.delete'),
                  cancelText: t('common.cancel'),
                  destructive: true,
                  onConfirm: onDelete,
                });
              }}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                backgroundColor: theme.bgAlt,
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 10,
              })}
            >
              <Feather name="trash-2" size={16} color={theme.sub} />
            </Pressable>
          </View>
        </View>

        <Section title={t('details.sections.imprint')} theme={theme}>
          <Field k={t('mangaForm.fields.author')} v={author} theme={theme} />
          <Field k={t('mangaForm.fields.publisherJP')} v={publisherJP} theme={theme} />
          <Field k={t('mangaForm.fields.publisherLocal')} v={publisher} theme={theme} />
          <Field k={t('mangaForm.fields.originalTitle')} v={originalTitle} theme={theme} />
          <Field k={t('mangaForm.fields.volume')} v={volume} theme={theme} />
          <Field k={t('mangaForm.fields.demographic')} v={demographic} theme={theme} />
          <Field k={t('mangaForm.fields.seriesStatus')} v={seriesStatus} theme={theme} />
          <Field k={t('mangaForm.fields.edition')} v={edition} theme={theme} />
          <Field k={t('mangaForm.fields.readStatus')} v={getReadStatusLabel(readStatus)} theme={theme} />
          <Field k={t('mangaForm.fields.translator')} v={translator} theme={theme} />
          <Field k={t('mangaForm.fields.year')} v={year} theme={theme} />
          <Field k={t('mangaForm.fields.isbn')} v={isbn} theme={theme} />
        </Section>

        {showPrices && (
          <Section title={t('details.sections.prices')} theme={theme}>
            <Field k={t('mangaForm.fields.purchaseType')} v={purchaseType} theme={theme} />
            <Field
              k={t('details.fields.valueUsd')}
              v={priceUSD != null ? fmtMoney(priceUSD, 'USD') : ''}
              theme={theme}
            />
            <Field
              k={t('details.fields.valueTry')}
              v={valueTRY != null ? fmtMoney(valueTRY, 'TRY') : ''}
              theme={theme}
            />
            <Field
              k={t('details.fields.purchaseUsd')}
              v={purchaseUSD != null ? fmtMoney(purchaseUSD, 'USD') : ''}
              theme={theme}
            />
            <Field
              k={t('details.fields.purchaseTry')}
              v={purchaseTRY != null ? fmtMoney(purchaseTRY, 'TRY') : ''}
              theme={theme}
            />
            <Field
              k={t('details.fields.saleUsd')}
              v={saleUSD != null ? fmtMoney(saleUSD, 'USD') : ''}
              theme={theme}
            />
            <Field
              k={t('details.fields.saleTry')}
              v={saleTRY != null ? fmtMoney(saleTRY, 'TRY') : ''}
              theme={theme}
            />
          </Section>
        )}

        {showNotes && (
          <Section title={t('details.sections.notes')} theme={theme}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Feather name="file-text" size={16} color={theme.sub} style={{ marginTop: 2 }} />
              <Text style={{ color: theme.text, lineHeight: 18, flex: 1 }}>{notes}</Text>
            </View>
          </Section>
        )}

        {similarList.length > 0 && (
          <View
            style={{
              backgroundColor: theme.card,
              borderRadius: 12,
              padding: 12,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: theme.line,
            }}
          >
            <Pressable
              onPress={() => setShowSimilar((p) => !p)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather
                  name="book-open"
                  size={18}
                  color={theme.primary}
                  style={{ marginRight: 8 }}
                />
                <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text }}>
                  {t('details.sections.similarManga')}
                </Text>
              </View>
              <Feather
                name={showSimilar ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.sub}
              />
            </Pressable>

            {showSimilar && (
              <View style={{ marginTop: 10 }}>
                {similarList.slice(0, 2).map((s, i) => (
                  <View
                    key={`${s.title || s.name}-${i}`}
                    style={{
                      backgroundColor: theme.bgAlt || theme.bg,
                      borderRadius: 10,
                      padding: 10,
                      marginBottom: 10,
                      borderWidth: 1,
                      borderColor: theme.line,
                    }}
                  >
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      {(() => {
                        const cover = s?.image || s?.cover || s?.thumbnail || s?.thumb;
                        const source = typeof cover === 'string' ? { uri: cover } : cover || null;
                        return source ? (
                          <Image
                            source={source}
                            style={{
                              width: 54,
                              height: 54,
                              borderRadius: 10,
                              backgroundColor: theme.line,
                            }}
                          />
                        ) : null;
                      })()}
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: '600',
                            color: theme.text,
                            lineHeight: 22,
                          }}
                        >
                          {s.title || s.name}
                        </Text>
                        {!!s.author && (
                          <Text style={{ color: theme.sub, marginTop: 2, fontSize: 13 }}>
                            {t('details.similar.author')}: {s.author}
                          </Text>
                        )}
                        {!!s.reason && (
                          <Text
                            style={{
                              color: theme.sub,
                              fontStyle: 'italic',
                              marginTop: 4,
                              fontSize: 13,
                            }}
                          >
                            {t('details.similar.reason')}: {s.reason}
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                ))}
                {!!sponsoredRecommendation && (
                  <View
                    style={{
                      backgroundColor: theme.bgAlt || theme.bg,
                      borderRadius: 10,
                      padding: 10,
                      marginBottom: 10,
                      borderWidth: 1,
                      borderColor: theme.line,
                    }}
                  >
                    <Text style={{ color: theme.primary, fontWeight: '800', fontSize: 12 }}>
                      {sponsoredLabel}
                    </Text>
                    <View
                      style={{ flexDirection: 'row', gap: 10, marginTop: 8, alignItems: 'center' }}
                    >
                      {!!sponsoredRecommendation.image && (
                        <Image
                          source={
                            typeof sponsoredRecommendation.image === 'string'
                              ? { uri: sponsoredRecommendation.image }
                              : sponsoredRecommendation.image
                          }
                          style={{
                            width: 64,
                            height: 64,
                            borderRadius: 10,
                            backgroundColor: theme.line,
                          }}
                        />
                      )}
                      <View style={{ flex: 1 }}>
                        {!!sponsoredTitle && (
                          <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text }}>
                            {sponsoredTitle}
                          </Text>
                        )}
                        {!!sponsoredSubtitle && (
                          <Text style={{ marginTop: 4, fontSize: 12, color: theme.sub }}>
                            {sponsoredSubtitle}
                          </Text>
                        )}
                        {!!sponsoredLink && (
                          <Pressable onPress={() => Linking.openURL(sponsoredLink)}>
                            <Text
                              style={{
                                marginTop: 6,
                                color: theme.primary,
                                fontWeight: '700',
                                fontSize: 12,
                              }}
                            >
                              {sponsoredCta}
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    </View>
                  </View>
                )}
              </View>
            )}
          </View>
        )}
        <MusicSuggestionCard comic={it} theme={theme} />
      </ScrollView>

      <Modal
        transparent
        animationType="slide"
        visible={reminderOpen}
        onRequestClose={() => setReminderOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: theme.card,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 16,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
                {t('reminders.manga.modalTitle')}
              </Text>
              <Pressable
                onPress={() => setReminderOpen(false)}
                style={({ pressed }) => ({ padding: 6, opacity: pressed ? 0.7 : 1 })}
              >
                <Feather name="x" size={18} color={theme.sub} />
              </Pressable>
            </View>

            <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 10 }}>
              {t('reminders.manga.modalSubtitle')}
            </Text>

            <View style={{ gap: 10 }}>
              <View>
                <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 6 }}>
                  {t('reminders.manga.dateLabel')}
                </Text>
                <TextInput
                  value={String(reminderDateAndroid || '')}
                  onChangeText={(v) => setReminderDateAndroid(String(v || '').trim())}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.sub}
                  style={{
                    backgroundColor: theme.bg,
                    color: theme.text,
                    borderWidth: 1,
                    borderColor: theme.line,
                    borderRadius: 10,
                    padding: 10,
                  }}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 6 }}>
                    {t('reminders.daily.hour')}
                  </Text>
                  <TextInput
                    value={String(reminderHourAndroid || '')}
                    onChangeText={(v) =>
                      setReminderHourAndroid(String(v || '').replace(/[^0-9]/g, ''))
                    }
                    keyboardType="number-pad"
                    style={{
                      backgroundColor: theme.bg,
                      color: theme.text,
                      borderWidth: 1,
                      borderColor: theme.line,
                      borderRadius: 10,
                      padding: 10,
                    }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 6 }}>
                    {t('reminders.daily.minute')}
                  </Text>
                  <TextInput
                    value={String(reminderMinuteAndroid || '')}
                    onChangeText={(v) =>
                      setReminderMinuteAndroid(String(v || '').replace(/[^0-9]/g, ''))
                    }
                    keyboardType="number-pad"
                    style={{
                      backgroundColor: theme.bg,
                      color: theme.text,
                      borderWidth: 1,
                      borderColor: theme.line,
                      borderRadius: 10,
                      padding: 10,
                    }}
                  />
                </View>
              </View>
            </View>

            {upcomingReminders.length > 0 && (
              <View style={{ marginTop: 12 }}>
                <Text
                  style={{ color: theme.sub, fontWeight: '800', fontSize: 12, marginBottom: 8 }}
                >
                  {t('reminders.manga.existingTitle')}
                </Text>
                <View style={{ gap: 8 }}>
                  {upcomingReminders.slice(0, 5).map((r) => {
                    const when = new Date(r.scheduledAtMs);
                    const label = when.toLocaleString(locale, {
                      year: 'numeric',
                      month: 'short',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    return (
                      <View
                        key={String(r.id)}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: 10,
                          backgroundColor: theme.bg,
                          borderWidth: 1,
                          borderColor: theme.line,
                          borderRadius: 12,
                        }}
                      >
                        <Text
                          style={{ color: theme.text, fontWeight: '700', flex: 1 }}
                          numberOfLines={1}
                        >
                          {label}
                        </Text>
                        <Pressable
                          onPress={() =>
                            openConfirm({
                              title: t('common.delete'),
                              message: t('reminders.manga.deleteConfirm'),
                              confirmText: t('common.delete'),
                              cancelText: t('common.cancel'),
                              destructive: true,
                              onConfirm: async () =>
                                onDeleteReminder && (await onDeleteReminder(String(r.id))),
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
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              {!!onOpenReminders && (
                <Pressable
                  onPress={() => {
                    setReminderOpen(false);
                    onOpenReminders();
                  }}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.85 : 1,
                    paddingVertical: 12,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: theme.line,
                    backgroundColor: theme.bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1,
                  })}
                >
                  <Text style={{ color: theme.text, fontWeight: '800' }}>
                    {t('reminders.manga.openAll')}
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={async () => {
                  const when = buildReminderDate();
                  if (!when) {
                    openConfirm({
                      title: t('common.error'),
                      message: t('reminders.manga.invalidDate'),
                      confirmText: t('common.close'),
                      destructive: false,
                      onConfirm: () => {},
                    });
                    return;
                  }
                  const ok = await (onAddReminder ? onAddReminder(when) : false);
                  if (ok) setReminderOpen(false);
                }}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.85 : 1,
                  paddingVertical: 12,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: theme.primary,
                  backgroundColor: theme.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  flex: 1,
                })}
              >
                <Text style={{ color: theme.primaryText, fontWeight: '900' }}>
                  {t('common.save')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
