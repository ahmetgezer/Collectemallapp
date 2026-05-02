import React from 'react';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { buildRatesMatrix, fmtMoney } from '../../utils/currency';
import Button from '../Button';
import { Field, Section } from '../FormComponents';

function toNumber(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;

  const cleaned = raw.replace(/[^0-9,.-]/g, '');
  if (!cleaned) return null;

  let normalized = cleaned;
  const hasComma = cleaned.includes(',');
  const hasDot = cleaned.includes('.');

  if (hasComma && hasDot) {
    const lastComma = cleaned.lastIndexOf(',');
    const lastDot = cleaned.lastIndexOf('.');
    normalized =
      lastComma > lastDot ? cleaned.replace(/\./g, '').replace(',', '.') : cleaned.replace(/,/g, '');
  } else if (hasComma) {
    normalized = /^\d{1,3}(,\d{3})+$/.test(cleaned) ? cleaned.replace(/,/g, '') : cleaned.replace(',', '.');
  } else if (hasDot) {
    normalized = /^\d{1,3}(\.\d{3})+$/.test(cleaned) ? cleaned.replace(/\./g, '') : cleaned;
  }

  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

export default function CardDetails({
  it,
  theme,
  isFav,
  onBack,
  onEdit,
  onDelete,
  onToggleFav,
  onReminder,
  onOpenGallery,
  fx,
  displayCcy,
}) {
  const { t } = useTranslation();
  if (!it) return null;
  const tr = React.useCallback((key, fallback) => t(key, { defaultValue: fallback }), [t]);
  const cleanLabel = React.useCallback((text) => String(text || '').replace(/\s*\*+\s*$/, '').trim(), []);

  const title = String(it.cardName || it.name || '').trim() || `(${t('common.unnamed')})`;
  const description = String(it.info || it.description || it.notes || '').trim();

  const fxMatrix = React.useMemo(() => buildRatesMatrix(fx || {}), [fx]);
  const targetCcy = String(displayCcy || 'TRY').toUpperCase();
  const sourceCcy = String(it.currency || 'TRY').toUpperCase();
  const priceNum = toNumber(it.price);
  const priceUsdNum = toNumber(it.priceUSD);
  const valueTryNum = toNumber(it.valueTRY);
  const purchaseUsdNum = toNumber(it.purchaseUSD);
  const purchaseTryNum = toNumber(it.purchaseTRY);
  const saleUsdNum = toNumber(it.saleUSD);
  const saleTryNum = toNumber(it.saleTRY);
  const purchaseType = String(it.purchaseType || '').trim();
  const stageType = String(it.stageType || '').trim();
  const hp = String(it.hp || '').trim();
  const abilityText = String(it.abilityText || '').trim();
  const attackText = String(it.attackText || '').trim();
  const weaknessResistanceRetreat = String(it.weaknessResistanceRetreat || '').trim();
  const artist = String(it.artist || '').trim();
  const locationShelf = String(it.locationShelf || '').trim();
  const locationBox = String(it.locationBox || '').trim();
  const locationFolder = String(it.locationFolder || '').trim();

  const convertAmount = React.useCallback(
    (amount, from, to) => {
      if (amount == null) return null;
      if (from === to) return amount;
      const rate = fxMatrix?.[from]?.[to];
      if (!Number.isFinite(rate) || rate <= 0) return null;
      return amount * rate;
    },
    [fxMatrix]
  );

  const resolvedValueUsd = React.useMemo(() => {
    if (priceUsdNum != null) return priceUsdNum;
    if (priceNum == null) return null;
    return convertAmount(priceNum, sourceCcy, 'USD');
  }, [priceUsdNum, priceNum, convertAmount, sourceCcy]);

  const resolvedValueTry = React.useMemo(() => {
    if (valueTryNum != null) return valueTryNum;
    if (priceNum == null) return null;
    return convertAmount(priceNum, sourceCcy, 'TRY');
  }, [valueTryNum, priceNum, convertAmount, sourceCcy]);

  const convertedPrice = React.useMemo(() => {
    if (priceNum == null) return null;
    if (sourceCcy === targetCcy) return priceNum;
    return convertAmount(priceNum, sourceCcy, targetCcy);
  }, [convertAmount, priceNum, sourceCcy, targetCcy]);
  const convertedPriceText =
    convertedPrice != null
      ? fmtMoney(convertedPrice, targetCcy, {
          locale: targetCcy === 'TRY' ? 'tr-TR' : 'en-US',
        })
      : '';
  const estimatedValueText =
    convertedPriceText || (priceNum != null ? fmtMoney(priceNum, sourceCcy) : fmtMoney(0, targetCcy));

  return (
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
            <Image source={{ uri: it.image }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: theme.sub, fontWeight: '700' }}>
                {t('common.noImage', { defaultValue: 'No image' })}
              </Text>
            </View>
          )}
        </Pressable>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 20, flex: 1, paddingRight: 8 }}>
            {title}
          </Text>
        </View>

        {!!description && (
          <Text style={{ color: theme.sub, marginTop: 8, lineHeight: 20 }}>{description}</Text>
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
          <Text style={{ color: theme.sub, fontSize: 13 }}>
            {tr('details.estimatedValue', 'Tahmini Deger')}
          </Text>
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>{estimatedValueText}</Text>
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
            disabled={!onReminder}
            onPress={onReminder}
            style={({ pressed }) => ({
              opacity: !onReminder ? 0.45 : pressed ? 0.6 : 1,
              backgroundColor: theme.bgAlt,
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 10,
            })}
          >
            <Feather name="bell" size={16} color={theme.sub} />
          </Pressable>

          <Pressable
            onPress={onDelete}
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

      <Section title={tr('details.sections.info', 'Bilgi')} theme={theme}>
        <Field
          k={cleanLabel(tr('cardForm.fields.game', 'Oyun'))}
          v={it.game}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.setName', 'Set'))}
          v={it.setName}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.setCode', 'Set Kodu'))}
          v={it.setCode}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.cardNumber', 'Kart Numarasi'))}
          v={it.cardNumber}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.stageType', 'Stage / Type'))}
          v={stageType}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.hp', 'HP'))}
          v={hp}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.ability', 'Ability'))}
          v={abilityText}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.attack', 'Attack'))}
          v={attackText}
          theme={theme}
        />
        <Field
          k={cleanLabel(
            tr('cardForm.fields.weaknessResistanceRetreat', 'Weakness / Resistance / Retreat')
          )}
          v={weaknessResistanceRetreat}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.artist', 'Artist'))}
          v={artist}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.rarity', 'Nadirlik'))}
          v={it.rarity}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.condition', 'Durum'))}
          v={it.condition}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.graded', 'Graded'))}
          v={it.graded}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.grade', 'Grade'))}
          v={it.grade}
          theme={theme}
        />
        <Field
          k={tr('details.fields.barcode', 'Barkod')}
          v={it.barcode}
          theme={theme}
        />
      </Section>

      <Section title={tr('details.sections.prices', 'Fiyatlar')} theme={theme}>
        <Field
          k={cleanLabel(tr('cardForm.fields.price', 'Fiyat'))}
          v={priceNum != null ? fmtMoney(priceNum, sourceCcy) : '-'}
          theme={theme}
        />
        <Field
          k={cleanLabel(tr('cardForm.fields.currency', 'Para Birimi'))}
          v={sourceCcy || '-'}
          theme={theme}
        />
        <Field
          k={tr('cardForm.fields.purchaseType', 'Nereden Alindi')}
          v={purchaseType || '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.valueUsd', 'Deger (USD)')}
          v={resolvedValueUsd != null ? fmtMoney(resolvedValueUsd, 'USD') : '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.valueTry', 'Deger (TRY)')}
          v={resolvedValueTry != null ? fmtMoney(resolvedValueTry, 'TRY') : '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.purchaseUsd', 'Satin Alma (USD)')}
          v={purchaseUsdNum != null ? fmtMoney(purchaseUsdNum, 'USD') : '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.purchaseTry', 'Satin Alma (TRY)')}
          v={purchaseTryNum != null ? fmtMoney(purchaseTryNum, 'TRY') : '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.saleUsd', 'Satis (USD)')}
          v={saleUsdNum != null ? fmtMoney(saleUsdNum, 'USD') : '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.saleTry', 'Satis (TRY)')}
          v={saleTryNum != null ? fmtMoney(saleTryNum, 'TRY') : '-'}
          theme={theme}
        />
      </Section>

      <Section title={tr('details.sections.location', 'Konum')} theme={theme}>
        <Field
          k={tr('details.fields.shelf', 'Raf')}
          v={locationShelf || '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.box', 'Kutu')}
          v={locationBox || '-'}
          theme={theme}
        />
        <Field
          k={tr('details.fields.folder', 'Klasor')}
          v={locationFolder || '-'}
          theme={theme}
        />
      </Section>

    </ScrollView>
  );
}
