import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ImageBackground,
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useGallery } from '../hooks/useGallery';
import { lookupCardByName, lookupCardBySetAndNumber } from '../services/cardLookupService';
import { analyzeCoverImage } from '../services/coverRecognitionService';
import { pickImage } from '../utils/pickImage';
import { alertImportant } from '../utils/alertStrategy';
import Cover from './Cover';
import CustomButton from './CustomButton';
import DraggableGalleryStrip from './DraggableGalleryStrip';
import GalleryMultiSelectModal from './GalleryMultiSelectModal';
import ImageViewer from './ImageViewer';
import SelectInput, { dismissAllSelectInputs } from './SelectInput';

const defaultForm = {
  cardName: '',
  game: '',
  setCode: '',
  setName: '',
  cardNumber: '',
  stageType: '',
  hp: '',
  abilityText: '',
  attackText: '',
  weaknessResistanceRetreat: '',
  artist: '',
  rarity: '',
  condition: '',
  graded: '',
  grade: '',
  price: '',
  currency: 'TRY',
  purchaseType: '',
  priceUSD: '',
  valueTRY: '',
  purchaseUSD: '',
  purchaseTRY: '',
  saleUSD: '',
  saleTRY: '',
  locationShelf: '',
  locationBox: '',
  locationFolder: '',
  image: '',
  images: [],
  notes: '',
};

const inputStyle = (theme, multiline = false) => ({
  backgroundColor: theme.card,
  color: theme.text,
  borderWidth: 1,
  borderColor: theme.line,
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: multiline ? 10 : 9,
  minHeight: multiline ? 88 : undefined,
  textAlignVertical: multiline ? 'top' : 'center',
});

const labelStyle = (theme) => ({
  color: theme.text,
  fontWeight: '700',
  marginBottom: 6,
  marginTop: 12,
});

function toText(value) {
  return String(value || '').trim();
}

function normalizeSetCode(value) {
  return toText(value)
    .toUpperCase()
    .replace(/\s+/g, '');
}

function normalizeGameName(value) {
  const raw = toText(value);
  const lower = raw.toLowerCase();
  if (!lower) return '';
  if (lower.includes('pok')) return 'Pokemon';
  if (lower.includes('magic') || lower.includes('mtg')) return 'MTG';
  if (lower.includes('yu') || lower.includes('ygo')) return 'Yu-Gi-Oh!';
  return raw;
}

function looksLikeShortSetCode(value) {
  const clean = normalizeSetCode(value);
  if (!clean || /^\d+$/.test(clean)) return false;
  return /^[A-Z0-9-]{2,8}$/.test(clean);
}

function normalizeImageUrl(value) {
  const raw = toText(value);
  if (!raw) return '';
  if (raw.startsWith('http://')) return `https://${raw.slice(7)}`;
  return raw;
}

function inferGameFromText(ocrText, fallbackGame = '') {
  const text = String(ocrText || '').toUpperCase();
  if (fallbackGame) return normalizeGameName(fallbackGame);
  if (text.includes('POKEMON') || text.includes('POKÉMON') || /\bHP\b/.test(text)) return 'Pokemon';
  if (
    text.includes('YU-GI-OH') ||
    text.includes('YUGIOH') ||
    text.includes('SPELL CARD') ||
    text.includes('TRAP CARD') ||
    (text.includes('ATK') && text.includes('DEF'))
  ) {
    return 'Yu-Gi-Oh';
  }
  if (text.includes('MAGIC') || text.includes('PLANESWALKER') || text.includes('SORCERY')) {
    return 'MTG';
  }
  return '';
}

function extractHintsFromOcr(ocrText, fallbackGame = '') {
  const text = String(ocrText || '');
  const upper = text.toUpperCase();
  const game = inferGameFromText(upper, fallbackGame);

  let setCode = '';
  let cardNumber = '';

  const ygoMatch = upper.match(/\b([A-Z0-9]{2,5})\s*[-–]\s*(\d{2,4})\b/);
  if (ygoMatch) {
    setCode = ygoMatch[1];
    cardNumber = ygoMatch[2];
  }

  if (!cardNumber) {
    const numberMatch = upper.match(/\b(\d{1,3})\s*\/\s*(\d{2,3})\b/);
    if (numberMatch) cardNumber = numberMatch[1];
  }

  if (!setCode) {
    const setMatch = upper.match(/\b(SV\d+[A-Z]?|SWSH\d+|SM\d+|XY\d+|BW\d+|EX\d+|LOB|MRD|MRL)\b/);
    if (setMatch) setCode = setMatch[1];
  }

  return {
    game: toText(game),
    setCode: normalizeSetCode(setCode),
    cardNumber: toText(cardNumber),
  };
}

function extractLikelyCardName(ocrText) {
  const lines = String(ocrText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^\d+$/.test(line))
    .filter((line) => !/^\d+\s*\/\s*\d+$/.test(line))
    .filter((line) => !/(trainer|spell card|trap card|basic|stage\s*\d|pokemon card)/i.test(line));

  return lines[0] ? lines[0].slice(0, 80) : '';
}

export default function CardForm({ theme, initial, onCancel, onSave, onDelete, usdRate = 0 }) {
  const { t, i18n } = useTranslation();
  const [form, setForm] = useState(defaultForm);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [multiSelectModal, setMultiSelectModal] = useState({
    visible: false,
    images: [],
    selected: new Set(),
  });

  const cardNameInputRef = useRef(null);
  const {
    images,
    cover,
    addImage,
    addImages,
    removeImage,
    setCoverImage,
    openViewer,
    closeViewer,
    viewerIndex,
    reorderImages,
  } = useGallery(initial?.images || (initial?.image ? [initial.image] : []), 10);

  useEffect(() => {
    const next = {
      ...defaultForm,
      ...(initial || {}),
      cardName: initial?.cardName || initial?.name || '',
      game: normalizeGameName(initial?.game || ''),
      setCode: normalizeSetCode(initial?.setCode || ''),
      currency: initial?.currency || 'TRY',
      images: initial?.images || (initial?.image ? [initial.image] : []),
    };
    setForm(next);
  }, [initial]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      images,
      image: cover || prev.image,
    }));
  }, [images, cover]);

  useEffect(() => {
    const seed = initial?.image || (Array.isArray(initial?.images) ? initial.images[0] : '');
    if (seed) setCoverImage(seed);
  }, [initial, setCoverImage]);

  const isEdit = !!initial?.id;
  const title = useMemo(
    () =>
      isEdit
        ? t('common.edit', { defaultValue: 'Edit' })
        : t('common.add', { defaultValue: 'Add' }),
    [isEdit, t]
  );
  const usdRateNum = Number(usdRate || 0);
  const isEn = i18n.language?.toLowerCase?.().startsWith('en');
  const purchaseTypeOptions = useMemo(
    () => (isEn ? ['Store', 'Online', 'Second-hand', 'Trade'] : ['Mağaza', 'Online', 'İkinci El', 'Takas']),
    [isEn]
  );

  const gameOptions = useMemo(() => ['Pokemon', 'MTG', 'Yu-Gi-Oh!'], []);
  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setGameField = (value) => setField('game', normalizeGameName(value));
  const backgroundSource = theme?.comicsLibraryBackground;

  useEffect(() => {
    if (form.priceUSD && usdRateNum > 0) {
      setField(
        'valueTRY',
        (parseFloat(String(form.priceUSD || '0').replace(',', '.')) * usdRateNum).toFixed(2)
      );
    }
    if (form.purchaseUSD && usdRateNum > 0) {
      setField(
        'purchaseTRY',
        (parseFloat(String(form.purchaseUSD || '0').replace(',', '.')) * usdRateNum).toFixed(2)
      );
    }
    if (form.saleUSD && usdRateNum > 0) {
      setField(
        'saleTRY',
        (parseFloat(String(form.saleUSD || '0').replace(',', '.')) * usdRateNum).toFixed(2)
      );
    }
  }, [form.priceUSD, form.purchaseUSD, form.saleUSD, usdRateNum]);

  const focusManualEntry = () => {
    setTimeout(() => {
      cardNameInputRef.current?.focus?.();
    }, 80);
  };

  const buildPayload = (override = {}) => {
    const game = normalizeGameName(override.game ?? form.game);
    const setCode = normalizeSetCode(override.setCode ?? form.setCode);
    const setName = toText(override.setName ?? form.setName);
    const inferredSetCode = !setCode && looksLikeShortSetCode(setName) ? normalizeSetCode(setName) : '';
    return {
      game,
      setCode: setCode || inferredSetCode,
      setName,
      cardNumber: toText(override.cardNumber ?? form.cardNumber),
      name: toText(override.name ?? form.cardName),
    };
  };

  const applyLookupResult = (item, payload) => {
    const imageUrl = normalizeImageUrl(item?.image);
    setForm((prev) => ({
      ...prev,
      game: normalizeGameName(item?.game || payload.game || prev.game),
      setCode: normalizeSetCode(item?.setCode || payload.setCode || prev.setCode),
      setName: toText(item?.setName || payload.setName || prev.setName),
      cardNumber: toText(item?.cardNumber || payload.cardNumber || prev.cardNumber),
      cardName: toText(item?.title || payload.name || prev.cardName),
      name: toText(item?.title || payload.name || prev.name),
      rarity: toText(item?.rarity || prev.rarity),
      notes: toText(prev.notes || item?.notes || prev.notes),
      image: imageUrl || prev.image,
    }));
    if (imageUrl) setCoverImage(imageUrl);
  };

  const lookupSetNumber = async (payload, { silent = false } = {}) => {
    if (!payload.game || !payload.cardNumber || (!payload.setCode && !payload.setName)) {
      if (!silent) {
        alertImportant(t('cardForm.lookup.missingTitle'), t('cardForm.lookup.missingBody'));
      }
      return false;
    }

    try {
      const result = await lookupCardBySetAndNumber(payload);
      if (!result?.item) {
        if (!silent) {
          const key =
            result?.reason === 'rate_limited'
              ? 'cardForm.lookup.rateLimitedBody'
              : 'cardForm.lookup.noResultBody';
          alertImportant(t('cardForm.lookup.noResultTitle'), t(key));
        }
        return false;
      }
      applyLookupResult(result.item, payload);
      if (!silent) {
        alertImportant(
          t('cardForm.lookup.successTitle'),
          t('cardForm.lookup.successBody', {
            title: result.item?.title || t('common.item', { defaultValue: 'item' }),
          })
        );
      }
      return true;
    } catch (err) {
      console.error('Card set/number lookup error:', err);
      if (!silent) alertImportant(t('error.title'), t('cardForm.lookup.errorBody'));
      return false;
    }
  };

  const lookupName = async (payload, { silent = false } = {}) => {
    if (!payload.name) {
      if (!silent) {
        alertImportant(t('cardForm.lookup.nameMissingTitle'), t('cardForm.lookup.nameMissingBody'));
      }
      return false;
    }
    try {
      const result = await lookupCardByName(payload);
      if (!result?.item) {
        if (!silent) {
          const key =
            result?.reason === 'rate_limited'
              ? 'cardForm.lookup.rateLimitedBody'
              : 'cardForm.lookup.noResultBody';
          alertImportant(t('cardForm.lookup.noResultTitle'), t(key));
        }
        return false;
      }
      applyLookupResult(result.item, payload);
      if (!silent) {
        alertImportant(
          t('cardForm.lookup.successTitle'),
          t('cardForm.lookup.successBody', {
            title: result.item?.title || t('common.item', { defaultValue: 'item' }),
          })
        );
      }
      return true;
    } catch (err) {
      console.error('Card name lookup error:', err);
      if (!silent) alertImportant(t('error.title'), t('cardForm.lookup.errorBody'));
      return false;
    }
  };

  const handleSmartLookup = async () => {
    if (lookupBusy) return;
    const payload = buildPayload();
    setLookupBusy(true);
    try {
      let ok = false;
      if (payload.game && payload.cardNumber && (payload.setCode || payload.setName)) {
        ok = await lookupSetNumber(payload, { silent: true });
      }
      if (!ok && payload.name) {
        ok = await lookupName(payload, { silent: true });
      }
      if (!ok) {
        if (!payload.name && !(payload.game && payload.cardNumber && (payload.setCode || payload.setName))) {
          alertImportant(t('cardForm.lookup.needInputTitle'), t('cardForm.lookup.needInputBody'));
        } else {
          alertImportant(t('cardForm.lookup.noResultTitle'), t('cardForm.lookup.noResultBody'));
        }
        focusManualEntry();
      } else {
        alertImportant(t('cardForm.lookup.successTitle'), t('cardForm.lookup.smartSuccessBody'));
      }
    } finally {
      setLookupBusy(false);
    }
  };

  const handlePhotoScanLookup = async () => {
    if (lookupBusy) return;
    setLookupBusy(true);
    try {
      const uri = await pickImage('camera');
      if (!uri) return;

      await addImage(uri);
      setCoverImage(uri);

      const recognition = await analyzeCoverImage(uri);
      const ocrText = toText(recognition?.text);
      const hints = extractHintsFromOcr(ocrText, form.game);
      const nameGuess = extractLikelyCardName(ocrText);
      const payload = buildPayload({
        game: hints.game || form.game,
        setCode: hints.setCode || form.setCode,
        cardNumber: hints.cardNumber || form.cardNumber,
        name: nameGuess || form.cardName,
      });

      setForm((prev) => ({
        ...prev,
        game: payload.game || prev.game,
        setCode: payload.setCode || prev.setCode,
        cardNumber: payload.cardNumber || prev.cardNumber,
        cardName: payload.name || prev.cardName,
      }));

      let ok = false;
      if (payload.game && payload.cardNumber && (payload.setCode || payload.setName)) {
        ok = await lookupSetNumber(payload, { silent: true });
      }
      if (!ok && payload.name) {
        ok = await lookupName(payload, { silent: true });
      }

      if (ok) {
        alertImportant(t('cardForm.lookup.successTitle'), t('cardForm.photo.successBody'));
      } else {
        alertImportant(t('cardForm.photo.partialTitle'), t('cardForm.photo.partialBody'));
      }
    } catch (err) {
      console.error('Card photo lookup error:', err);
      alertImportant(t('error.title'), t('cardForm.photo.errorBody'));
    } finally {
      setLookupBusy(false);
    }
  };

  const formContent = (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        dismissAllSelectInputs();
      }}
      accessible={false}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={{ color: theme.text, fontSize: 20, fontWeight: '900', marginBottom: 8 }}>
          {title} {t('menu.type.cards')}
        </Text>

        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <View style={{ width: 200 }}>
            <Cover uri={form.image} title={form.cardName} theme={theme} ratio={2 / 3} />
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 14,
          }}
        >
          <CustomButton
            title={t('cardForm.actions.gallery')}
            onPress={async () => {
              try {
                // eslint-disable-next-line global-require
                const ImagePickerLib = require('expo-image-picker');
                const perm = await ImagePickerLib.requestMediaLibraryPermissionsAsync();
                if (!perm.granted) {
                  alertImportant(
                    t('cardForm.gallery.permissionTitle'),
                    t('cardForm.gallery.permissionBody')
                  );
                  return;
                }
                const result = await ImagePickerLib.launchImageLibraryAsync({
                  mediaTypes: ImagePickerLib.MediaTypeOptions.Images,
                  allowsMultipleSelection: true,
                  quality: 0.7,
                  selectionLimit: 20,
                });
                if (result?.canceled) return;
                if (result?.assets?.length > 0) {
                  setMultiSelectModal({
                    visible: true,
                    images: result.assets.map((a) => a.uri),
                    selected: new Set(result.assets.map((_, i) => i)),
                  });
                }
              } catch (_) {
                const uri = await pickImage('gallery');
                if (uri) await addImage(uri);
              }
            }}
            theme={theme}
          />

          <CustomButton
            title={t('cardForm.actions.camera')}
            onPress={async () => {
              const uri = await pickImage('camera');
              if (uri) await addImage(uri);
            }}
            theme={theme}
          />
        </View>

        <GalleryMultiSelectModal
          theme={theme}
          visible={multiSelectModal.visible}
          images={multiSelectModal.images}
          selected={multiSelectModal.selected}
          onToggle={(idx) => {
            setMultiSelectModal((prev) => {
              const selected = new Set(prev.selected);
              if (selected.has(idx)) selected.delete(idx);
              else selected.add(idx);
              return { ...prev, selected };
            });
          }}
          onSelectAll={() =>
            setMultiSelectModal((prev) => ({
              ...prev,
              selected: new Set(prev.images.map((_, i) => i)),
            }))
          }
          onClear={() => setMultiSelectModal((prev) => ({ ...prev, selected: new Set() }))}
          onAdd={async () => {
            const selectedUris = multiSelectModal.images.filter((_, i) =>
              multiSelectModal.selected.has(i)
            );
            await addImages(selectedUris);
            setMultiSelectModal({ visible: false, images: [], selected: new Set() });
          }}
          onClose={() => setMultiSelectModal({ visible: false, images: [], selected: new Set() })}
        />

        {Array.isArray(images) && images.length > 0 && (
          <DraggableGalleryStrip
            images={images}
            cover={cover}
            onReorder={(from, to) => reorderImages(from, to)}
            onSetCover={(uri) => setCoverImage(uri)}
            onRemove={(i) => removeImage(i)}
            onOpenViewer={(i) => openViewer(i)}
            theme={theme}
          />
        )}

        <ImageViewer
          images={images}
          index={viewerIndex}
          onClose={closeViewer}
          onPrev={() => viewerIndex > 0 && openViewer(viewerIndex - 1)}
          onNext={() => viewerIndex < images.length - 1 && openViewer(viewerIndex + 1)}
          theme={theme}
        />

        <SelectInput
          label={t('cardForm.fields.game')}
          value={form.game}
          onChange={setGameField}
          options={gameOptions}
          placeholder={t('cardForm.placeholders.game')}
          allowCustom
          theme={theme}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.setCode')}</Text>
        <TextInput
          value={form.setCode}
          onChangeText={(v) => setField('setCode', normalizeSetCode(v))}
          placeholder={t('cardForm.placeholders.setCode')}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
          autoCapitalize="characters"
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.setName')}</Text>
        <TextInput
          value={form.setName}
          onChangeText={(v) => setField('setName', v)}
          placeholder={t('cardForm.placeholders.setName')}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.cardNumber')}</Text>
        <TextInput
          value={form.cardNumber}
          onChangeText={(v) => setField('cardNumber', v)}
          placeholder={t('cardForm.placeholders.cardNumber')}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.cardName')}</Text>
        <TextInput
          ref={cardNameInputRef}
          value={form.cardName}
          onChangeText={(v) => setField('cardName', v)}
          placeholder={t('cardForm.placeholders.cardName')}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, marginBottom: 4 }}>
          <View style={{ flex: 1 }}>
            <CustomButton
              title={lookupBusy ? t('common.loading') : t('cardForm.actions.smartLookup')}
              onPress={handleSmartLookup}
              theme={theme}
            />
          </View>
          <Pressable
            onPress={handlePhotoScanLookup}
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: theme.line,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 10,
              backgroundColor: theme.card,
              opacity: lookupBusy ? 0.6 : 1,
            }}
            disabled={lookupBusy}
          >
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>
              {lookupBusy ? t('common.loading') : t('cardForm.actions.scanCardPhoto')}
            </Text>
          </Pressable>
        </View>

        <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 8 }}>
          {t('cardForm.lookup.smartHelp')}
        </Text>

        <Text style={labelStyle(theme)}>
          {t('cardForm.fields.stageType', { defaultValue: 'Stage / Type' })}
        </Text>
        <TextInput
          value={form.stageType}
          onChangeText={(v) => setField('stageType', v)}
          placeholder={t('cardForm.placeholders.stageType', {
            defaultValue: 'e.g. Basic Pokemon / Creature - Artifact',
          })}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.hp', { defaultValue: 'HP' })}</Text>
        <TextInput
          value={form.hp}
          onChangeText={(v) => setField('hp', v)}
          placeholder={t('cardForm.placeholders.hp', { defaultValue: 'e.g. 120' })}
          placeholderTextColor={theme.sub}
          keyboardType="number-pad"
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.ability', { defaultValue: 'Ability' })}</Text>
        <TextInput
          value={form.abilityText}
          onChangeText={(v) => setField('abilityText', v)}
          placeholder={t('cardForm.placeholders.ability', {
            defaultValue: 'e.g. Once per turn, draw 1 card',
          })}
          placeholderTextColor={theme.sub}
          multiline
          style={inputStyle(theme, true)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.attack', { defaultValue: 'Attack' })}</Text>
        <TextInput
          value={form.attackText}
          onChangeText={(v) => setField('attackText', v)}
          placeholder={t('cardForm.placeholders.attack', {
            defaultValue: 'e.g. Fire Spin - 100',
          })}
          placeholderTextColor={theme.sub}
          multiline
          style={inputStyle(theme, true)}
        />

        <Text style={labelStyle(theme)}>
          {t('cardForm.fields.weaknessResistanceRetreat', {
            defaultValue: 'Weakness / Resistance / Retreat',
          })}
        </Text>
        <TextInput
          value={form.weaknessResistanceRetreat}
          onChangeText={(v) => setField('weaknessResistanceRetreat', v)}
          placeholder={t('cardForm.placeholders.weaknessResistanceRetreat', {
            defaultValue: 'e.g. Water x2 / Fighting -30 / 3',
          })}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.artist', { defaultValue: 'Artist' })}</Text>
        <TextInput
          value={form.artist}
          onChangeText={(v) => setField('artist', v)}
          placeholder={t('cardForm.placeholders.artist', { defaultValue: 'e.g. Mitsuhiro Arita' })}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.rarity')}</Text>
        <TextInput
          value={form.rarity}
          onChangeText={(v) => setField('rarity', v)}
          placeholder={t('cardForm.placeholders.rarity')}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.condition')}</Text>
        <TextInput
          value={form.condition}
          onChangeText={(v) => setField('condition', v)}
          placeholder={t('cardForm.placeholders.condition')}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.graded')}</Text>
        <TextInput
          value={form.graded}
          onChangeText={(v) => setField('graded', v)}
          placeholder={t('cardForm.placeholders.graded')}
          placeholderTextColor={theme.sub}
          style={inputStyle(theme)}
        />

        <Text style={labelStyle(theme)}>{t('cardForm.fields.grade')}</Text>
        <TextInput
          value={String(form.grade ?? '')}
          onChangeText={(v) => setField('grade', v)}
          placeholder={t('cardForm.placeholders.grade')}
          placeholderTextColor={theme.sub}
          keyboardType="decimal-pad"
          style={inputStyle(theme)}
        />
        <Text style={labelStyle(theme)}>{t('cardForm.sections.priceValue', { defaultValue: 'Fiyat / Değer' })}</Text>
        <SelectInput
          label={t('cardForm.fields.purchaseType', { defaultValue: 'Nereden Alındı' })}
          value={form.purchaseType}
          onChange={(v) => setField('purchaseType', v)}
          options={purchaseTypeOptions}
          placeholder={t('common.select')}
          theme={theme}
        />

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <View style={{ flex: 1 }}>
            <TextInput
              value={String(form.priceUSD || '')}
              onChangeText={(v) => setField('priceUSD', v)}
              placeholder={t('details.fields.valueUsd', { defaultValue: 'Değer (USD)' })}
              placeholderTextColor={theme.sub}
              keyboardType="decimal-pad"
              style={inputStyle(theme)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextInput
              value={String(form.valueTRY || '')}
              onChangeText={(v) => setField('valueTRY', v)}
              placeholder={t('details.fields.valueTry', { defaultValue: 'Değer (TRY)' })}
              placeholderTextColor={theme.sub}
              keyboardType="decimal-pad"
              style={inputStyle(theme)}
            />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <View style={{ flex: 1 }}>
            <TextInput
              value={String(form.purchaseUSD || '')}
              onChangeText={(v) => setField('purchaseUSD', v)}
              placeholder={t('details.fields.purchaseUsd', { defaultValue: 'Satın Alma (USD)' })}
              placeholderTextColor={theme.sub}
              keyboardType="decimal-pad"
              style={inputStyle(theme)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextInput
              value={String(form.purchaseTRY || '')}
              onChangeText={(v) => setField('purchaseTRY', v)}
              placeholder={t('details.fields.purchaseTry', { defaultValue: 'Satın Alma (TRY)' })}
              placeholderTextColor={theme.sub}
              keyboardType="decimal-pad"
              style={inputStyle(theme)}
            />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <View style={{ flex: 1 }}>
            <TextInput
              value={String(form.saleUSD || '')}
              onChangeText={(v) => setField('saleUSD', v)}
              placeholder={t('details.fields.saleUsd', { defaultValue: 'Satış (USD)' })}
              placeholderTextColor={theme.sub}
              keyboardType="decimal-pad"
              style={inputStyle(theme)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextInput
              value={String(form.saleTRY || '')}
              onChangeText={(v) => setField('saleTRY', v)}
              placeholder={t('details.fields.saleTry', { defaultValue: 'Satış (TRY)' })}
              placeholderTextColor={theme.sub}
              keyboardType="decimal-pad"
              style={inputStyle(theme)}
            />
          </View>
        </View>

        <View style={{ height: 10 }} />

        <SelectInput
          label={t('inventory.fields.shelf')}
          value={form.locationShelf}
          onChange={(v) => setField('locationShelf', v)}
          options={[]}
          placeholder={t('common.selectOrType')}
          allowCustom
          storageKey="inventory.shelves"
          theme={theme}
        />
        <SelectInput
          label={t('inventory.fields.box')}
          value={form.locationBox}
          onChange={(v) => setField('locationBox', v)}
          options={[]}
          placeholder={t('common.selectOrType')}
          allowCustom
          storageKey="inventory.boxes"
          theme={theme}
        />
        <SelectInput
          label={t('inventory.fields.folder')}
          value={form.locationFolder}
          onChange={(v) => setField('locationFolder', v)}
          options={[]}
          placeholder={t('common.selectOrType')}
          allowCustom
          storageKey="inventory.folders"
          theme={theme}
        />
        <Text style={labelStyle(theme)}>{t('common.notes', { defaultValue: 'Notes' })}</Text>
        <TextInput
          value={form.notes}
          onChangeText={(v) => setField('notes', v)}
          placeholder={t('common.notes', { defaultValue: 'Notes' })}
          placeholderTextColor={theme.sub}
          multiline
          style={inputStyle(theme, true)}
        />

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Pressable
            onPress={onCancel}
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: theme.line,
              borderRadius: 22,
              paddingVertical: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.card,
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '800' }}>{t('common.cancel')}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              const cardName = toText(form.cardName);
              const game = normalizeGameName(form.game);
              if (!cardName || !game) return;
              const legacyPriceExisting = toText(form.price);
              const legacyCurrencyExisting = toText(form.currency || 'TRY').toUpperCase();
              const parseNum = (v) => {
                const n = parseFloat(String(v || '').replace(',', '.'));
                return Number.isFinite(n) ? n : null;
              };
              let priceUSD = toText(form.priceUSD);
              let valueTRY = toText(form.valueTRY);
              if (!priceUSD && legacyPriceExisting && legacyCurrencyExisting === 'USD') {
                priceUSD = legacyPriceExisting;
              }
              if (!valueTRY && legacyPriceExisting && legacyCurrencyExisting === 'TRY') {
                valueTRY = legacyPriceExisting;
              }
              if (!valueTRY && priceUSD && usdRateNum > 0) {
                const n = parseNum(priceUSD);
                if (n != null) valueTRY = (n * usdRateNum).toFixed(2);
              }
              const legacyPrice = valueTRY || priceUSD || legacyPriceExisting;
              const legacyCurrency = valueTRY ? 'TRY' : priceUSD ? 'USD' : legacyCurrencyExisting || 'TRY';

              onSave?.({
                ...form,
                cardName,
                name: cardName,
                game: normalizeGameName(game),
                setCode: normalizeSetCode(form.setCode),
                setName: toText(form.setName),
                cardNumber: toText(form.cardNumber),
                stageType: toText(form.stageType),
                hp: toText(form.hp),
                abilityText: toText(form.abilityText),
                attackText: toText(form.attackText),
                weaknessResistanceRetreat: toText(form.weaknessResistanceRetreat),
                artist: toText(form.artist),
                rarity: toText(form.rarity),
                condition: toText(form.condition),
                graded: toText(form.graded),
                grade: toText(form.grade),
                price: toText(legacyPrice),
                currency: toText(legacyCurrency).toUpperCase(),
                purchaseType: toText(form.purchaseType),
                priceUSD,
                valueTRY,
                purchaseUSD: toText(form.purchaseUSD),
                purchaseTRY: toText(form.purchaseTRY),
                saleUSD: toText(form.saleUSD),
                saleTRY: toText(form.saleTRY),
                locationShelf: toText(form.locationShelf),
                locationBox: toText(form.locationBox),
                locationFolder: toText(form.locationFolder),
                images: Array.isArray(images) ? images : [],
                image: toText(cover || form.image),
                notes: toText(form.notes),
              });
            }}
            style={{
              flex: 1,
              borderRadius: 22,
              paddingVertical: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.primary,
            }}
          >
            <Text style={{ color: theme.primaryText ?? '#fff', fontWeight: '900' }}>
              {t('common.save')}
            </Text>
          </Pressable>
        </View>

        {isEdit && typeof onDelete === 'function' && (
          <Pressable
            onPress={onDelete}
            style={{
              marginTop: 12,
              borderRadius: 22,
              paddingVertical: 11,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: theme.danger,
              backgroundColor: theme.card,
            }}
          >
            <Text style={{ color: theme.danger, fontWeight: '900' }}>{t('common.delete')}</Text>
          </Pressable>
        )}
      </ScrollView>
    </TouchableWithoutFeedback>
  );

  if (!backgroundSource) {
    return <View style={{ flex: 1, backgroundColor: theme.bg }}>{formContent}</View>;
  }

  return (
    <ImageBackground source={backgroundSource} style={{ flex: 1 }} resizeMode="cover">
      <View style={{ flex: 1, backgroundColor: 'rgba(12, 23, 58, 0.74)' }}>{formContent}</View>
    </ImageBackground>
  );
}

