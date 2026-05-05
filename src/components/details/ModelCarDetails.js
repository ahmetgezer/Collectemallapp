/* eslint-disable no-unused-vars */
import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { DETAIL_SECTIONS, getFieldRule } from '../../constants/dataDictionary';
import { useGradingStore } from '../../store/slices/gradingSlice';
import { initials, stringToColor } from '../../theme/colors';
import { buildRatesMatrix, fmtMoney, valueInCurrency } from '../../utils/currency';
import { formatGrade, getGradeColor } from '../../utils/gradingService';
import { getRecommendationAdOnce } from '../../services/newsAds';
import GradingPanel from '../GradingPanel';
import Button from '../Button';
import ConfirmModal from '../ConfirmModal';
import { Field, Section } from '../FormComponents';
import ReadMoreText from '../ReadMoreText';
import TagsRow from '../TagsRow';

export default function ModelCarDetails({
  it,
  theme,
  isFav,
  onBack,
  onEdit,
  onDelete,
  onToggleFav,
  fx,
  displayCcy,
  pageSkin,
  onOpenGallery,
  showSimilar,
  setShowSimilar,
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
  const fxMatrixDetail = React.useMemo(() => buildRatesMatrix(fx), [fx]);
  const [confirmState, setConfirmState] = React.useState(null);
  const [sponsoredRecommendation, setSponsoredRecommendation] = React.useState(null);

  const openConfirm = React.useCallback((opts) => {
    setConfirmState(opts || null);
  }, []);

  const closeConfirm = React.useCallback(() => {
    setConfirmState(null);
  }, []);

  React.useEffect(() => {
    let active = true;
    if (!it?.similarSuggestions?.length) return () => {};
    (async () => {
      try {
        const ad = await getRecommendationAdOnce('modelcars');
        if (!active || !ad) return;
        setSponsoredRecommendation(ad);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [it?.similarSuggestions?.length]);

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

  const gradeEntry = useGradingStore((state) => state.gradedItems[it.id] || null);
  const gradeValue =
    gradeEntry?.grade != null
      ? Number(gradeEntry.grade)
      : it.grade !== '' && it.grade != null
        ? Number(it.grade)
        : null;
  const gradeStandard = gradeEntry?.standard || it.gradeStandard || 'PSA';
  const certificateNo = gradeEntry?.certificateNumber || it.certificateNo;
  const gradeColor = gradeValue != null ? getGradeColor(Number(gradeValue)) : theme.line;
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

  const getLabel = React.useCallback(
    (fieldId) => {
      const rule = getFieldRule('modelcars', fieldId);
      return t(rule?.labelKey || fieldId);
    },
    [t]
  );

  const numMaybe = React.useCallback((value) => {
    if (value == null || value === '') return null;
    const n = Number(String(value).replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }, []);

  const formatUsd = React.useCallback(
    (value) => {
      const n = numMaybe(value);
      return n != null ? `$${n.toFixed(2)}` : '';
    },
    [numMaybe]
  );

  const formatTry = React.useCallback(
    (value) => {
      const n = numMaybe(value);
      return n != null ? `${Math.round(n).toLocaleString(locale)} TRY` : '';
    },
    [locale, numMaybe]
  );

  const getValue = React.useCallback(
    (fieldId) => {
      switch (fieldId) {
        case 'brand':
          return it.brand;
        case 'line':
          return it.line;
        case 'series':
          return it.series;
        case 'scale':
          return it.scale;
        case 'category':
          return it.category;
        case 'material':
          return it.material;
        case 'color':
          return it.color;
        case 'year':
          return it.year;
        case 'condition':
          return it.condition;
        case 'cardState':
          return it.cardState;
        case 'purchaseType':
          return it.purchaseType;
        case 'grade':
          return gradeValue != null ? `${formatGrade(Number(gradeValue))} (${gradeStandard})` : '';
        case 'gradeStandard':
          return gradeStandard;
        case 'certificateNo':
          return certificateNo;
        case 'barcode':
          return it.barcode;
        case 'locationShelf':
          return it.locationShelf;
        case 'locationBox':
          return it.locationBox;
        case 'locationFolder':
          return it.locationFolder;
        case 'priceUSD':
          return formatUsd(it.priceUSD);
        case 'valueTRY':
          return formatTry(it.valueTRY);
        case 'purchaseUSD':
          return formatUsd(it.purchaseUSD);
        case 'purchaseTRY':
          return formatTry(it.purchaseTRY);
        case 'saleUSD':
          return formatUsd(it.saleUSD);
        case 'saleTRY':
          return formatTry(it.saleTRY);
        default:
          return it[fieldId];
      }
    },
    [certificateNo, formatTry, formatUsd, gradeStandard, gradeValue, it]
  );

  if (pageSkin === 'classic') {
    return (
      <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <Button title={t('common.back')} color={theme.text} textColor={theme.bg} onPress={onBack} />
        <View style={{ height: 12 }} />
        <View
          style={[
            { borderRadius: 12, padding: 12, borderWidth: 1 },
            { borderColor: theme.line, backgroundColor: theme.card },
          ]}
        >
          {/* Cover */}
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
                resizeMethod="resize"
              />
            ) : (
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: stringToColor(it.name || 'M'),
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 32 }}>
                  {initials(it.name || 'Model')}
                </Text>
              </View>
            )}
          </Pressable>

          {/* Gallery */}
          {Array.isArray(it.images) && it.images.length > 1 && (
            <View style={{ marginTop: 12 }}>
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
                    key={uri + idx}
                    onPress={() => onOpenGallery && onOpenGallery(it.images, idx + 1)}
                  >
                    <View
                      style={{
                        width: 100,
                        height: 100,
                        borderRadius: 8,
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

          {/* Title */}
          <Text style={[styles.detailTitle, { color: theme.text, fontSize: 20, lineHeight: 28 }]}>
            {it.name || `(${t('common.unnamed')})`}
          </Text>

          {/* Description */}
          {!!it.info && (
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
                text={it.info}
                numberOfLines={4}
                theme={theme}
                textStyle={{
                  color: theme.text,
                  fontSize: 14,
                  lineHeight: 22,
                  letterSpacing: 0.3,
                }}
                linkStyle={{ letterSpacing: 0.3 }}
              />
            </View>
          )}

          {/* Value indicator */}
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
              {fmtMoney(valueInCurrency(it, displayCcy, fxMatrixDetail), displayCcy)}
            </Text>
          </View>

          {/* Action buttons */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: 10,
              marginTop: 8,
              marginBottom: 4,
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
              <Feather name="heart" size={16} color={isFav ? theme.danger : theme.sub} />
            </Pressable>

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

        {/* Sections */}
        {DETAIL_SECTIONS.modelcars.map((section) => {
          if (section.id === 'history') {
            if (!Array.isArray(it.activity) || it.activity.length === 0) return null;
            return (
              <Section key={section.id} title={t(section.titleKey)} theme={theme}>
                {it.activity
                  .slice()
                  .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0))
                  .map((a, idx) => (
                    <Text key={idx} style={{ color: theme.text, marginBottom: 4, lineHeight: 20 }}>
                      {new Date(a.ts).toLocaleString(locale)} -{' '}
                      <Text style={{ fontWeight: '700' }}>{a.action}</Text>
                      {a.summary ? `: ${a.summary}` : ''}
                    </Text>
                  ))}
              </Section>
            );
          }

          if (section.id === 'notes') {
            if (!it.notes && !it.info) return null;
            return (
              <Section key={section.id} title={t(section.titleKey)} theme={theme}>
                {!!it.notes && (
                  <Text
                    style={{
                      color: theme.text,
                      marginBottom: 4,
                      lineHeight: 22,
                      fontSize: 14,
                    }}
                  >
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
                  return <TagsRow key={fieldId} tags={it.tags} theme={theme} />;
                }

                if (fieldId === 'grade') {
                  return (
                    <View key={fieldId} style={{ marginBottom: 10 }}>
                      <Text
                        style={{
                          color: theme.sub,
                          fontSize: 12,
                          fontWeight: '700',
                          marginBottom: 6,
                        }}
                      >
                        {getLabel(fieldId)}
                      </Text>
                      {gradeValue != null ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <View
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 6,
                              borderRadius: 10,
                              borderWidth: 1,
                              borderColor: gradeColor,
                              backgroundColor: theme.card,
                            }}
                          >
                            <Text style={{ color: gradeColor, fontWeight: '700' }}>
                              {formatGrade(Number(gradeValue))}
                            </Text>
                          </View>
                          <Text style={{ color: theme.sub, fontWeight: '600' }}>
                            {gradeStandard}
                          </Text>
                        </View>
                      ) : (
                        <Text style={{ color: theme.sub }}>-</Text>
                      )}
                    </View>
                  );
                }

                return (
                  <Field key={fieldId} k={getLabel(fieldId)} v={getValue(fieldId)} theme={theme} />
                );
              })}
            </Section>
          );

          if (section.id === 'conditionPurchase') {
            return (
              <React.Fragment key={section.id}>
                {body}
                <GradingPanel theme={theme} itemId={it.id} />
              </React.Fragment>
            );
          }

          return body;
        })}
        {it?.similarSuggestions?.length > 0 && (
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
            <TouchableOpacity
              onPress={() => setShowSimilar((prev) => !prev)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="copy" size={18} color={theme.primary} style={{ marginRight: 8 }} />
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: 'bold',
                    color: theme.text,
                  }}
                >
                  {t('details.sections.similarModelCars')}
                </Text>
              </View>
              <Text style={{ fontSize: 18, color: theme.sub }}>{showSimilar ? '^' : '¡'}</Text>
            </TouchableOpacity>

            {showSimilar && (
              <View style={{ marginTop: 10 }}>
                {it.similarSuggestions.slice(0, 2).map((s, i) => (
                  <View
                    key={i}
                    style={{
                      backgroundColor: theme.bgAlt || theme.bg,
                      borderRadius: 10,
                      padding: 10,
                      marginBottom: 10,
                      flexDirection: 'row',
                      alignItems: 'flex-start',
                      borderWidth: 1,
                      borderColor: theme.line,
                    }}
                  >
                    <Feather name="tag" size={18} color={theme.sub} style={{ marginRight: 8 }} />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: '600',
                          color: theme.text,
                          lineHeight: 22,
                        }}
                      >
                        {s.title}
                      </Text>
                      {!!s.author && (
                        <Text
                          style={{
                            color: theme.sub,
                            marginTop: 2,
                            fontSize: 13,
                            lineHeight: 20,
                          }}
                        >
                          {s.author}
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
                          {s.reason}
                        </Text>
                      )}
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
      </ScrollView>
    );
  }

  // Modern skin
  return (
    <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Button title={t('common.back')} color={theme.text} textColor={theme.bg} onPress={onBack} />
      <View style={{ height: 12 }} />

      <View
        style={[
          { borderRadius: 12, padding: 12, borderWidth: 1, marginBottom: 16 },
          { borderColor: theme.line, backgroundColor: theme.card },
        ]}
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
              resizeMethod="resize"
            />
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: stringToColor(it.name || 'M'),
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '800', fontSize: 32 }}>
                {initials(it.name || 'Model')}
              </Text>
            </View>
          )}
        </Pressable>

        {Array.isArray(it.images) && it.images.length > 1 && (
          <View style={{ marginTop: 12 }}>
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
                  key={uri + idx}
                  onPress={() => onOpenGallery && onOpenGallery(it.images, idx + 1)}
                >
                  <View
                    style={{
                      width: 100,
                      height: 100,
                      borderRadius: 8,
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

        <Text style={[styles.detailTitle, { color: theme.text, fontSize: 20, lineHeight: 28 }]}>
          {it.name || `(${t('common.unnamed')})`}
        </Text>

        {!!it.info && (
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
              text={it.info}
              numberOfLines={4}
              theme={theme}
              textStyle={{
                color: theme.text,
                fontSize: 14,
                lineHeight: 22,
                letterSpacing: 0.3,
              }}
              linkStyle={{ letterSpacing: 0.3 }}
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
            {fmtMoney(valueInCurrency(it, displayCcy, fxMatrixDetail), displayCcy)}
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

      {/* Sections */}
      {DETAIL_SECTIONS.modelcars.map((section) => {
        if (section.id === 'history') {
          if (!Array.isArray(it.activity) || it.activity.length === 0) return null;
          return (
            <Section key={section.id} title={t(section.titleKey)} theme={theme}>
              {it.activity
                .slice()
                .sort((a, b) => Number(b.ts || 0) - Number(a.ts || 0))
                .map((a, idx) => (
                  <Text key={idx} style={{ color: theme.text, marginBottom: 4, lineHeight: 20 }}>
                    {new Date(a.ts).toLocaleString(locale)} -{' '}
                    <Text style={{ fontWeight: '700' }}>{a.action}</Text>
                    {a.summary ? `: ${a.summary}` : ''}
                  </Text>
                ))}
            </Section>
          );
        }

        if (section.id === 'notes') {
          if (!it.notes && !it.info) return null;
          return (
            <Section key={section.id} title={t(section.titleKey)} theme={theme}>
              {!!it.notes && (
                <Text
                  style={{
                    color: theme.text,
                    marginBottom: 4,
                    lineHeight: 22,
                    fontSize: 14,
                  }}
                >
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
                return <TagsRow key={fieldId} tags={it.tags} theme={theme} />;
              }

              if (fieldId === 'grade') {
                return (
                  <View key={fieldId} style={{ marginBottom: 10 }}>
                    <Text
                      style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginBottom: 6 }}
                    >
                      {getLabel(fieldId)}
                    </Text>
                    {gradeValue != null ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: gradeColor,
                            backgroundColor: theme.card,
                          }}
                        >
                          <Text style={{ color: gradeColor, fontWeight: '700' }}>
                            {formatGrade(Number(gradeValue))}
                          </Text>
                        </View>
                        <Text style={{ color: theme.sub, fontWeight: '600' }}>{gradeStandard}</Text>
                      </View>
                    ) : (
                      <Text style={{ color: theme.sub }}>-</Text>
                    )}
                  </View>
                );
              }

              return (
                <Field key={fieldId} k={getLabel(fieldId)} v={getValue(fieldId)} theme={theme} />
              );
            })}
          </Section>
        );

        if (section.id === 'conditionPurchase') {
          return (
            <React.Fragment key={section.id}>
              {body}
              <GradingPanel theme={theme} itemId={it.id} />
            </React.Fragment>
          );
        }

        return body;
      })}
      {it?.similarSuggestions?.length > 0 && (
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
          <TouchableOpacity
            onPress={() => setShowSimilar((prev) => !prev)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Feather name="copy" size={18} color={theme.primary} style={{ marginRight: 8 }} />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: 'bold',
                  color: theme.text,
                }}
              >
                {t('details.sections.similarModelCars')}
              </Text>
            </View>
            <Text style={{ fontSize: 18, color: theme.sub }}>{showSimilar ? '^' : '¡'}</Text>
          </TouchableOpacity>

          {showSimilar && (
            <View style={{ marginTop: 10 }}>
              {it.similarSuggestions.slice(0, 2).map((s, i) => (
                <View
                  key={i}
                  style={{
                    backgroundColor: theme.bgAlt || theme.bg,
                    borderRadius: 10,
                    padding: 10,
                    marginBottom: 10,
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    borderWidth: 1,
                    borderColor: theme.line,
                  }}
                >
                  <Feather name="tag" size={18} color={theme.sub} style={{ marginRight: 8 }} />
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
                    {!!s.brand && (
                      <Text
                        style={{
                          color: theme.sub,
                          marginTop: 2,
                          fontSize: 13,
                          lineHeight: 20,
                        }}
                      >
                        {s.brand}
                      </Text>
                    )}
                    {!!s.scale && (
                      <Text
                        style={{
                          color: theme.sub,
                          marginTop: 2,
                          fontSize: 13,
                          lineHeight: 20,
                        }}
                      >
                        {s.scale}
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
                        {s.reason}
                      </Text>
                    )}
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
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  detailTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
});
