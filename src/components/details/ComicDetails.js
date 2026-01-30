/* eslint-disable no-unused-vars */
import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { DETAIL_SECTIONS, getFieldRule } from '../../constants/dataDictionary';
import { useGradingStore } from '../../store/slices/gradingSlice';
import { hexToRgb, initials, stringToColor } from '../../theme/colors';
import { buildRatesMatrix, fmtMoney, valueInCurrency } from '../../utils/currency';
import { formatGrade } from '../../utils/gradingService';
import { getRecommendationAds } from '../../services/newsAds';
import ConfirmModal from '../ConfirmModal';
import GradingPanel from '../GradingPanel';
import { Field, Section } from '../FormComponents';
import MusicSuggestionCard from '../MusicSuggestionCard';
import ReadMoreText from '../ReadMoreText';
import TagsRow from '../TagsRow';

const HERO_GRADIENT_STEPS = 64;
const HERO_GRADIENT_INDEXES = Array.from({ length: HERO_GRADIENT_STEPS }, (_, i) => i);

export default function ComicDetails({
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
  onOpenReminders,
  fx,
  displayCcy,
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
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!year || !month || !day) return null;
    const hour = Number(reminderHourAndroid) || 0;
    const minute = Number(reminderMinuteAndroid) || 0;
    const date = new Date(year, month - 1, day, hour, minute, 0, 0);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }, [reminderDateAndroid, reminderHourAndroid, reminderMinuteAndroid]);

  React.useEffect(() => {
    let active = true;
    if (!it?.similarSuggestions?.length) return () => {};
    (async () => {
      try {
        const ads = await getRecommendationAds('comics');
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

  const { width: screenWidth } = useWindowDimensions();
  const heroHeight = Math.max(360, Math.min(560, Math.round(screenWidth * 1.22)));
  const { r: bgR, g: bgG, b: bgB } = hexToRgb(theme.bg || '#000');

  const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
  const fxMatrixDetail = React.useMemo(() => buildRatesMatrix(fx), [fx]);

  const nClean = React.useCallback((v) => {
    if (v == null) return undefined;
    const s = String(v)
      .replace(/[^0-9.,-]/g, '')
      .replace(',', '.');
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : undefined;
  }, []);

  const gradeEntry = useGradingStore((state) => state.gradedItems?.[it.id] || null);
  const gradeValue =
    gradeEntry?.grade != null
      ? Number(gradeEntry.grade)
      : it.grade !== '' && it.grade != null
        ? Number(it.grade)
        : null;
  const gradeStandard = gradeEntry?.standard || it.gradeStandard || 'PSA';
  const certificateNo = gradeEntry?.certificateNumber || it.certificateNo || it.certificate;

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

  const getLabel = React.useCallback(
    (fieldId) => {
      const rule = getFieldRule('comics', fieldId);
      return t(rule?.labelKey || fieldId);
    },
    [t]
  );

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

  const getConditionLabel = React.useCallback(
    (value) => {
      switch (value) {
        case 'Mint (Yeni)':
          return t('condition.mint');
        case 'Near Mint':
          return t('condition.nearMint');
        case 'Very Fine':
          return t('condition.veryFine');
        case 'Fine':
          return t('condition.fine');
        case 'Good':
          return t('condition.good');
        case 'Fair':
          return t('condition.fair');
        case 'Poor':
          return t('condition.poor');
        default:
          return value;
      }
    },
    [t]
  );

  const getPrintingLabel = React.useCallback(
    (value) => {
      const raw = String(value || '');
      if (raw.startsWith('1.') && raw.toLowerCase().includes('bask')) return t('printing.first');
      if (raw.startsWith('2.') && raw.toLowerCase().includes('bask')) return t('printing.second');
      if (raw.startsWith('3.') && raw.toLowerCase().includes('bask')) return t('printing.third');
      if (raw.startsWith('4.') && raw.toLowerCase().includes('bask')) return t('printing.fourth');
      if (raw.startsWith('5.') && raw.toLowerCase().includes('bask')) return t('printing.later');
      switch (value) {
        case '1. Baskı (First Print)':
        case 'First Print':
          return t('printing.first');
        case '2. Baskı (Second Print)':
        case 'Second Print':
          return t('printing.second');
        case '3. Baskı (Third Print)':
        case 'Third Print':
          return t('printing.third');
        case '4. Baskı (Fourth Print)':
        case 'Fourth Print':
          return t('printing.fourth');
        case '5. Baskı ve Sonrası (Later Prints)':
        case 'Later Prints':
          return t('printing.later');
        case 'Variant Cover':
          return t('printing.variant');
        case 'Retailer Incentive Variant':
          return t('printing.retailerIncentive');
        case 'Store Exclusive Variant':
          return t('printing.storeExclusive');
        default:
          return value;
      }
    },
    [t]
  );

  const getValue = React.useCallback(
    (fieldId) => {
      switch (fieldId) {
        case 'author':
          return it.author;
        case 'artist':
          return it.artist;
        case 'coverArtist':
          return it.coverArtist;
        case 'category':
          return it.category;
        case 'publisher':
          return it.publisher;
        case 'seriesName':
          return it.seriesName;
        case 'issueNumber':
          return it.issueNumber;
        case 'year':
          return it.year;
        case 'isbn':
          return it.isbn;
        case 'format':
          return it.format;
        case 'condition':
          return getConditionLabel(it.condition);
        case 'printing':
          return getPrintingLabel(it.printing);
        case 'distribution':
          return it.distribution;
        case 'encapsulation':
          return it.encapsulation;
        case 'grade':
          return gradeValue != null ? formatGrade(gradeValue) : '';
        case 'gradeStandard':
          return gradeStandard;
        case 'certificateNo':
          return certificateNo;
        case 'readStatus':
          return getReadStatusLabel(it.readStatus);
        case 'rating':
          return it.rating;
        case 'locationShelf':
          return it.locationShelf;
        case 'locationBox':
          return it.locationBox;
        case 'locationFolder':
          return it.locationFolder;
        case 'priceUSD': {
          const v = nClean(it.priceUSD);
          return v != null ? `$${v.toFixed(2)}` : '';
        }
        case 'valueTRY': {
          const v = nClean(it.valueTRY);
          return v != null ? `${Math.round(v).toLocaleString(locale)} TRY` : '';
        }
        case 'purchaseUSD': {
          const v = nClean(it.purchaseUSD);
          return v != null ? `$${v.toFixed(2)}` : '';
        }
        case 'purchaseTRY': {
          const v = nClean(it.purchaseTRY);
          return v != null ? `${Math.round(v).toLocaleString(locale)} TRY` : '';
        }
        case 'saleUSD': {
          const v = nClean(it.saleUSD);
          return v != null ? `$${v.toFixed(2)}` : '';
        }
        case 'saleTRY': {
          const v = nClean(it.saleTRY);
          return v != null ? `${Math.round(v).toLocaleString(locale)} TRY` : '';
        }
        default:
          return it[fieldId];
      }
    },
    [
      certificateNo,
      getConditionLabel,
      getPrintingLabel,
      getReadStatusLabel,
      gradeStandard,
      gradeValue,
      it,
      locale,
      nClean,
    ]
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ height: heroHeight, backgroundColor: theme.bg }}>
        {it.image ? (
          <Image source={{ uri: it.image }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFillObject,
              {
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: stringToColor(it.title || 'K'),
              },
            ]}
          >
            <Text style={{ color: '#fff', fontWeight: '900', fontSize: 40 }}>
              {initials(it.title || 'Cover')}
            </Text>
          </View>
        )}

        {/* cover -> app background transition */}
        <View pointerEvents="none" style={[StyleSheet.absoluteFillObject, { flexDirection: 'column' }]}>
          {HERO_GRADIENT_INDEXES.map((idx) => {
            const t = HERO_GRADIENT_STEPS <= 1 ? 1 : idx / (HERO_GRADIENT_STEPS - 1);
            // Keep most of the cover visible; fade mainly in the bottom half.
            const startAt = 0.55;
            const tt = Math.max(0, (t - startAt) / (1 - startAt));
            const alpha = Math.min(1, Math.pow(tt, 1.8));
            return (
              <View
                key={`hero-grad-${idx}`}
                style={{ flex: 1, backgroundColor: `rgba(${bgR},${bgG},${bgB},${alpha})` }}
              />
            );
          })}
        </View>

        {/* back */}
        <Pressable
          onPress={onBack}
          style={({ pressed }) => ({
            position: 'absolute',
            top: 14,
            left: 14,
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.28)',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.14)',
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Feather name="chevron-left" size={22} color="#fff" />
        </Pressable>

        {/* hero text + actions */}
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: 18 }}>
          {!!it.seriesName && (
            <Text style={stylesHero.series} numberOfLines={1}>
              {it.seriesName}
            </Text>
          )}
          <Text style={stylesHero.title} numberOfLines={2}>
            {it.trTitle || it.title || `(${t('common.noTitle')})`}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
            {!!it.publisher && (
              <Text style={stylesHero.meta} numberOfLines={1}>
                {String(it.publisher)}
              </Text>
            )}
            {!!it.year && (
              <Text style={stylesHero.meta}>
                {String(it.year)}
              </Text>
            )}
            {!!it.format && (
              <Text style={stylesHero.meta} numberOfLines={1}>
                {String(it.format)}
              </Text>
            )}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
            <Pressable
              onPress={onEdit}
              style={({ pressed }) => ({
                opacity: pressed ? 0.75 : 1,
                backgroundColor: 'rgba(0,0,0,0.28)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.14)',
                paddingVertical: 8,
                paddingHorizontal: 10,
                borderRadius: 12,
              })}
            >
              <Feather name="edit-3" size={16} color="#fff" />
            </Pressable>

            <Pressable
              onPress={onToggleFav}
              style={({ pressed }) => ({
                opacity: pressed ? 0.75 : 1,
                backgroundColor: 'rgba(0,0,0,0.28)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.14)',
                paddingVertical: 8,
                paddingHorizontal: 10,
                borderRadius: 12,
              })}
            >
              <Feather name="heart" size={16} color={isFav ? '#fb7185' : '#fff'} />
            </Pressable>

            <Pressable
              onPress={openReminderPicker}
              style={({ pressed }) => ({
                opacity: pressed ? 0.75 : 1,
                backgroundColor: 'rgba(0,0,0,0.28)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.14)',
                paddingVertical: 8,
                paddingHorizontal: 10,
                borderRadius: 12,
              })}
            >
              <Feather name="bell" size={16} color={upcomingReminders.length ? theme.primary : '#fff'} />
            </Pressable>

            <View style={{ flex: 1 }} />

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
                opacity: pressed ? 0.75 : 1,
                backgroundColor: 'rgba(0,0,0,0.28)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.14)',
                paddingVertical: 8,
                paddingHorizontal: 10,
                borderRadius: 12,
              })}
            >
              <Feather name="trash-2" size={16} color="#fff" />
            </Pressable>
          </View>
        </View>
      </View>

      <View
        style={{
          marginTop: -26,
          paddingTop: 18,
          paddingHorizontal: 16,
          backgroundColor: theme.bg,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
        }}
      >

        {Array.isArray(it.images) && it.images.length > 1 && (
          <View style={{ marginBottom: 14 }}>
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800', marginBottom: 8 }}>
              {t('details.gallery', { count: it.images.length - 1 })}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {it.images.slice(1).map((uri, idx) => (
                <Pressable
                  key={`${uri}-${idx}`}
                  onPress={() => onOpenGallery && onOpenGallery(it.images, idx + 1)}
                >
                  <View
                    style={{
                      width: 88,
                      height: 88,
                      borderRadius: 10,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: theme.line,
                      backgroundColor: theme.bgAlt,
                    }}
                  >
                    <Image
                      source={{ uri }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {!!it.info && (
          <View
            style={{
              padding: 12,
              backgroundColor: theme.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: theme.line,
              marginBottom: 14,
            }}
          >
            <Text style={{ color: theme.sub, fontWeight: '900', fontSize: 12, marginBottom: 8 }}>
              {t('details.description')}
            </Text>
            <ReadMoreText
              text={it.info}
              numberOfLines={4}
              theme={theme}
              textStyle={{ color: theme.text, fontSize: 14, lineHeight: 22 }}
            />
          </View>
        )}

        <View
          style={{
            padding: 12,
            backgroundColor: theme.card,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.line,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Text style={{ color: theme.sub, fontSize: 13, fontWeight: '800' }}>
            {t('details.estimatedValue')}
          </Text>
          <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
            {fmtMoney(valueInCurrency(it, displayCcy, fxMatrixDetail), displayCcy)}
          </Text>
        </View>

      {DETAIL_SECTIONS.comics.map((section) => {
        if (section.id === 'notes') {
          if (!it.notes && !it.info) return null;
          return (
            <Section key={section.id} title={t(section.titleKey)} theme={theme}>
              {!!it.notes && (
                <Text style={{ color: theme.text, marginBottom: 4, lineHeight: 22, fontSize: 14 }}>
                  {it.notes}
                </Text>
              )}
            </Section>
          );
        }

        const body = (
          <Section key={section.id} title={t(section.titleKey)} theme={theme}>
            {section.fields.map((fieldId) => {
              if (fieldId === 'tags') {
                return <TagsRow key="tags" tags={it.tags} theme={theme} />;
              }
              return (
                <Field key={fieldId} k={getLabel(fieldId)} v={getValue(fieldId)} theme={theme} />
              );
            })}
          </Section>
        );

        if (section.id === 'physicalCertification') {
          return (
            <React.Fragment key={section.id}>
              {body}
              <GradingPanel theme={theme} itemId={it.id || it.isbn} />
            </React.Fragment>
          );
        }

        return body;
      })}

      {similarList.length > 0 && (
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 12,
            padding: 12,
            marginTop: 16,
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
                {t('details.sections.similarComics')}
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
                        <Text
                          style={{ color: theme.sub, marginTop: 2, fontSize: 13, lineHeight: 20 }}
                        >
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
                            lineHeight: 20,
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
                    {t('recommendationModal.sponsoredLabel')}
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
                {t('reminders.comics.modalTitle')}
              </Text>
              <Pressable
                onPress={() => setReminderOpen(false)}
                style={({ pressed }) => ({ padding: 6, opacity: pressed ? 0.7 : 1 })}
              >
                <Text style={{ color: theme.sub, fontWeight: '900', fontSize: 18 }}>×</Text>
              </Pressable>
            </View>

            <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 10 }}>
              {t('reminders.comics.modalSubtitle')}
            </Text>

            <View style={{ gap: 10 }}>
              <View>
                <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 6 }}>
                  {t('reminders.comics.dateLabel')}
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
                  {t('reminders.comics.existingTitle')}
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
                              message: t('reminders.comics.deleteConfirm'),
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
                    {t('reminders.comics.openAll')}
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={async () => {
                  const when = buildReminderDate();
                  if (!when) {
                    openConfirm({
                      title: t('common.error'),
                      message: t('reminders.comics.invalidDate'),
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

      <ConfirmModal
        visible={!!confirmState}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmText={confirmState?.confirmText}
        cancelText={confirmState?.cancelText}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        theme={theme}
        destructive={confirmState?.destructive}
      />
      </View>
    </ScrollView>
  );
}

const stylesHero = StyleSheet.create({
  series: {
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '700',
    fontSize: 13,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 34,
  },
  meta: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    fontWeight: '700',
  },
});
