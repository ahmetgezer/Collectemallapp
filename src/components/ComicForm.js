/* eslint-disable no-unused-vars */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { pickImage } from '../utils/pickImage';
import { alertImportant } from '../utils/alertStrategy';
import CustomButton from './CustomButton';

import {
  CATEGORIES,
  CONDITIONS,
  DISTRIBUTIONS,
  ENCAPS,
  FORMATS,
  PRINTINGS,
  READS,
} from '../constants';
import { useGallery } from '../hooks/useGallery';
import styles from '../styles';
import { lookupIsbn } from '../utils/lookupIsbn';
import { parseTags, stringifyTags } from '../utils/tags';
import { formatValidationErrorsForAlert, validateItem } from '../utils/itemValidation';
import BarcodeScanner from './BarcodeScanner';
import Cover from './Cover';
import DraggableGalleryStrip from './DraggableGalleryStrip';
import GalleryMultiSelectModal from './GalleryMultiSelectModal';
import { GradeInput } from './GradeInput';
import ImageViewer from './ImageViewer';
import GradingPanel from './GradingPanel';
import SelectInput, { dismissAllSelectInputs } from './SelectInput';

// Galeri mantığı artık useGallery içinde

export default function ComicForm({
  theme,
  initial,
  onCancel,
  onSave,
  usdRate,
  openScanner,
  lookupByISBN,
}) {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');
  const PURCHASE_TYPES_TR = ['Ma\u011faza', 'Online', '\u0130kinci El', 'Takas'];
  const PURCHASE_TYPES_EN = ['Store', 'Online', 'Second-hand', 'Trade'];
  const PURCHASE_TYPES = isEn ? PURCHASE_TYPES_EN : PURCHASE_TYPES_TR;
  const SIGNED_OPTIONS = [
    { value: 'yes', label: t('common.yes') },
    { value: 'no', label: t('common.no') },
  ];
  const empty = {
    id: '',
    isbn: '',
    title: '',
    author: '',
    artist: '',
    coverArtist: '',
    seriesName: '',
    issueNumber: '',
    year: '',
    image: '',
    info: '',
    category: '',
    format: '',
    priceUSD: '',
    valueTRY: '',
    purchaseUSD: '',
    purchaseTRY: '',
    saleUSD: '',
    saleTRY: '',
    purchaseType: '',
    condition: '',
    readStatus: '',
    notes: '',
    rating: '',
    encapsulation: '',
    grade: '',
    gradeStandard: 'PSA',
    certificateNo: '',
    printing: '',
    distribution: '',
    signed: '',
    locationShelf: '',
    locationBox: '',
    locationFolder: '',
    tags: [],
    variant: '',
    publisher: '',
  };

  const PUBLISHERS = [
    'Marvel Comics',
    'DC Comics',
    'Dark Horse',
    'Image Comics',
    'JBC Yayıncılık',
    'Marmara Çizgi',
    'Gerekli Şeyler',
    'Arkabahçe Yayıncılık',
    'Çizgi Düşler',
    'Presstij Çizgi Roman',
    'Diğer',
  ];

  const draftIdRef = useRef(
    initial?.id || `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  );
  const [form, setForm] = useState(() => ({
    ...empty,
    ...(initial || {}),
    id: initial?.id || draftIdRef.current,
    images: initial?.images || (initial?.image ? [initial.image] : []),
    tags: Array.isArray(initial?.tags)
      ? initial.tags
      : initial?.tags
        ? parseTags(String(initial.tags))
        : [],
  }));
  const [scannerVisible, setScannerVisible] = useState(false);
  // Çoklu seçim modal state
  const [multiSelectModal, setMultiSelectModal] = useState({
    visible: false,
    images: [],
    selected: new Set(),
  });
  // useGallery entegrasyonu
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

  const patch = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  // USD -> TRY otomatik hesap
  useEffect(() => {
    if (form.priceUSD && usdRate) {
      patch('valueTRY', (parseFloat(form.priceUSD || '0') * usdRate).toFixed(2));
    }
    if (form.purchaseUSD && usdRate) {
      patch('purchaseTRY', (parseFloat(form.purchaseUSD || '0') * usdRate).toFixed(2));
    }
    if (form.saleUSD && usdRate) {
      patch('saleTRY', (parseFloat(form.saleUSD || '0') * usdRate).toFixed(2));
    }
  }, [form.priceUSD, form.purchaseUSD, form.saleUSD, usdRate]);
  const readStatusOptions = useMemo(
    () => [
      { value: 'Okundu', label: t('readStatus.read') },
      { value: 'Okunmadı', label: t('readStatus.unread') },
      { value: 'Okunuyor', label: t('readStatus.reading') },
    ],
    [t]
  );
  const conditionOptions = useMemo(
    () => [
      { value: 'Mint (Yeni)', label: t('condition.mint') },
      { value: 'Near Mint', label: t('condition.nearMint') },
      { value: 'Very Fine', label: t('condition.veryFine') },
      { value: 'Fine', label: t('condition.fine') },
      { value: 'Good', label: t('condition.good') },
      { value: 'Fair', label: t('condition.fair') },
      { value: 'Poor', label: t('condition.poor') },
    ],
    [t]
  );
  const printingOptions = useMemo(
    () => [
      { value: '1. Baskı (First Print)', label: t('printing.first') },
      { value: '2. Baskı (Second Print)', label: t('printing.second') },
      { value: '3. Baskı (Third Print)', label: t('printing.third') },
      { value: '4. Baskı (Fourth Print)', label: t('printing.fourth') },
      { value: '5. Baskı ve Sonrası (Later Prints)', label: t('printing.later') },
      { value: 'Variant Cover', label: t('printing.variant') },
      { value: 'Retailer Incentive Variant', label: t('printing.retailerIncentive') },
      { value: 'Store Exclusive Variant', label: t('printing.storeExclusive') },
    ],
    [t]
  );
  const formatOptions = useMemo(
    () =>
      FORMATS.map((value) => {
        if (value === '__SECTION_COLLECTION__') {
          return { value, label: t('format.section.collection') };
        }
        if (value === '__SECTION_ALTERNATIVE__') {
          return { value, label: t('format.section.alternative') };
        }
        return { value, label: value };
      }),
    [t]
  );

  // ✅ Tags için text state
  const tagsText = Array.isArray(form.tags) ? stringifyTags(form.tags) : '';

  const applyTagsText = (text) => {
    patch('tags', parseTags(text));
  };

  const normalizeIsbnInput = (raw) => {
    let clean = String(raw || '').replace(/[^0-9Xx]/g, '');
    if (!clean) return { primary: '', fallback: '' };

    let fallback10 = '';
    if (clean.length === 10) {
      fallback10 = clean;
      const isbn9 = clean.slice(0, 9);
      let isbn13 = '978' + isbn9;
      let sum = 0;
      for (let i = 0; i < 12; i++) {
        sum += parseInt(isbn13[i], 10) * (i % 2 === 0 ? 1 : 3);
      }
      const check = (10 - (sum % 10)) % 10;
      isbn13 = isbn13 + String(check);
      clean = isbn13;
    }

    if (
      clean.length === 12 &&
      (clean.startsWith('605') || clean.startsWith('9944') || clean.startsWith('975'))
    ) {
      let isbn13 = '978' + clean;
      let sum = 0;
      for (let i = 0; i < 12; i++) {
        sum += parseInt(isbn13[i], 10) * (i % 2 === 0 ? 1 : 3);
      }
      const check = (10 - (sum % 10)) % 10;
      isbn13 = isbn13 + String(check);
      clean = isbn13;
    }

    if (clean.length === 13 && (clean.startsWith('978') || clean.startsWith('979'))) {
      return { primary: clean, fallback: fallback10 };
    }

    return { primary: '', fallback: fallback10 };
  };

  const handleIsbnLookup = useCallback(
    async (opts = {}) => {
      const { primary, fallback } = normalizeIsbnInput(form.isbn);
      if (!primary && !fallback) {
        if (!opts.silent) {
          if (!String(form.isbn || '').trim()) {
            alertImportant(t('common.error'), t('comicForm.isbn.enter'));
          } else {
            alertImportant(
              t('comicForm.isbn.invalidTitle'),
              t('comicForm.isbn.invalidMessage', { isbn: String(form.isbn || '') })
            );
          }
        }
        return;
      }

      try {
        let r = primary ? await lookupIsbn(primary) : null;
        if ((!r || !r.ok) && fallback) {
          r = await lookupIsbn(fallback);
        }
        const d = r?.data || r;
        if (!r?.ok || !d)
          return alertImportant(
            t('comicForm.isbn.notFoundTitle'),
            t('comicForm.isbn.notFoundMessage')
          );

        const resolvedIsbn = primary || fallback;
        setForm((f) => ({
          ...f,
          isbn: resolvedIsbn,
          title: f.title || d.title || '',
          author: f.author || d.author || '',
          artist: f.artist || d.artist || '',
          coverArtist: f.coverArtist || d.coverArtist || '',
          seriesName: f.seriesName || d.seriesName || '',
          year: f.year || d.year || '',
          image: f.image || d.image || d.coverUrl || '',
          info: f.info || d.info || d.description || '',
          tags: Array.isArray(f.tags) ? f.tags : [],
        }));
      } catch (e) {
        alertImportant(t('common.error'), String(e?.message || e));
      }
    },
    [form.isbn, t]
  );

  const lastAutoIsbnRef = useRef('');
  const autoLookupRef = useRef(null);
  useEffect(() => {
    const { primary, fallback } = normalizeIsbnInput(form.isbn);
    const key = primary || fallback;
    if (!key) return;
    if (key === lastAutoIsbnRef.current) return;
    if (autoLookupRef.current) clearTimeout(autoLookupRef.current);
    autoLookupRef.current = setTimeout(async () => {
      lastAutoIsbnRef.current = key;
      await handleIsbnLookup({ silent: true });
    }, 500);
    return () => {
      if (autoLookupRef.current) clearTimeout(autoLookupRef.current);
    };
  }, [form.isbn, handleIsbnLookup]);

  // Hook ile form state senkronizasyonu
  useEffect(() => {
    setForm((prev) => ({ ...prev, images, image: cover || prev.image }));
  }, [images, cover]);

  useEffect(() => {
    if (form.image && form.image !== cover) {
      setCoverImage(form.image);
    }
  }, []);

  const save = () => {
    const { valid, errors } = validateItem('comics', form, t);
    if (!valid) {
      const msg = formatValidationErrorsForAlert(errors, t);
      alertImportant(msg.title, msg.body);
      return;
    }

    onSave?.({
      ...form,
      tags: Array.isArray(form.tags) ? form.tags : [],
    });
  };

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        dismissAllSelectInputs();
      }}
      accessible={false}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1, padding: 16 }}
          contentContainerStyle={{ paddingBottom: 80 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {initial ? t('comicForm.title.edit') : t('comicForm.title.new')}
          </Text>

          {/* === Kapak === */}
          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 200 }}>
              <Cover uri={form.image} title={form.title} theme={theme} />
            </View>
          </View>

          {/* === Görsel butonları === */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 16,
            }}
          >
            {/* Galeri — çoklu seç + kapak belirle */}
            <CustomButton
              title={t('media.gallery')}
              icon="image"
              onPress={async () => {
                try {
                  // eslint-disable-next-line global-require
                  const ImagePickerLib = require('expo-image-picker');
                  const perm = await ImagePickerLib.requestMediaLibraryPermissionsAsync();
                  if (!perm.granted) {
                    alertImportant(
                      t('images.permissionRequired.title'),
                      t('images.permissionRequired.message')
                    );
                    return;
                  }
                  const result = await ImagePickerLib.launchImageLibraryAsync({
                    mediaTypes: ImagePickerLib.MediaTypeOptions.Images,
                    allowsMultipleSelection: true,
                    selectionLimit: 20,
                    quality: 0.7,
                  });
                  if (result?.canceled) return;
                  if (result?.assets?.length > 0) {
                    setMultiSelectModal({
                      visible: true,
                      images: result.assets.map((a) => a.uri),
                      selected: new Set(result.assets.map((_, i) => i)),
                    });
                  }
                } catch (e) {
                  const uri = await pickImage('gallery');
                  if (uri) await addImage(uri);
                }
              }}
              theme={theme}
            />
            <CustomButton
              title={t('media.camera')}
              icon="camera"
              onPress={async () => {
                const uri = await pickImage('camera');
                if (uri) {
                  await addImage(uri);
                }
              }}
              theme={theme}
            />
            <CustomButton
              title={t('media.barcode')}
              icon="search"
              onPress={() => setScannerVisible(true)}
              theme={theme}
            />
          </View>

          {/* === Barkod Tarayıcı Modal === */}
          <Modal visible={scannerVisible} animationType="slide">
            <BarcodeScanner
              onScanned={(code) => {
                let clean = String(code || '').replace(/[^0-9Xx]/g, '');
                // Eğer 10 haneli ise (ISBN-10), 13 haneye çevir: 978 + ilk 9 hane + yeni check digit
                if (clean.length === 10) {
                  const isbn9 = clean.slice(0, 9); // Son haneyi (ISBN-10 check digit) at
                  let isbn13 = '978' + isbn9;
                  let sum = 0;
                  for (let i = 0; i < 12; i++) {
                    sum += parseInt(isbn13[i], 10) * (i % 2 === 0 ? 1 : 3);
                  }
                  const check = (10 - (sum % 10)) % 10;
                  isbn13 = isbn13 + String(check);
                  clean = isbn13;
                }
                // Eğer 13 haneli ama 978/979 ile başlamıyorsa, başına 978 ekle (Türkiye için)
                if (
                  clean.length === 12 &&
                  (clean.startsWith('605') || clean.startsWith('9944') || clean.startsWith('975'))
                ) {
                  let isbn13 = '978' + clean;
                  let sum = 0;
                  for (let i = 0; i < 12; i++) {
                    sum += parseInt(isbn13[i], 10) * (i % 2 === 0 ? 1 : 3);
                  }
                  const check = (10 - (sum % 10)) % 10;
                  isbn13 = isbn13 + String(check);
                  clean = isbn13;
                }
                // Son olarak, 13 haneli değilse veya 978/979 ile başlamıyorsa kullanıcıya uyarı ver
                if (
                  !(clean.length === 13 && (clean.startsWith('978') || clean.startsWith('979')))
                ) {
                  alertImportant(t('comicForm.isbn.invalidMessage', { isbn: String(code || '') }));
                  setScannerVisible(false);
                  return;
                }
                patch('isbn', clean);
                setScannerVisible(false);
              }}
              onClose={() => setScannerVisible(false)}
              theme={theme}
            />
          </Modal>

          <GalleryMultiSelectModal
            theme={theme}
            visible={multiSelectModal.visible}
            images={multiSelectModal.images}
            selected={multiSelectModal.selected}
            onToggle={(idx) => {
              setMultiSelectModal((prev) => {
                const s = new Set(prev.selected);
                if (s.has(idx)) s.delete(idx);
                else s.add(idx);
                return { ...prev, selected: s };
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
          {/* === Image Viewer (paylaşılan bileşen) === */}
          <ImageViewer
            images={images}
            index={viewerIndex}
            onClose={closeViewer}
            onPrev={() => viewerIndex > 0 && openViewer(viewerIndex - 1)}
            onNext={() => viewerIndex < images.length - 1 && openViewer(viewerIndex + 1)}
            theme={theme}
          />

          {/* === ISBN + Ara butonu === */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginBottom: 12,
            }}
          >
            <TextInput
              placeholder={t('comicForm.placeholders.isbn')}
              value={form.isbn}
              onChangeText={(t) => patch('isbn', t)}
              onSubmitEditing={handleIsbnLookup}
              placeholderTextColor={theme.sub}
              keyboardType="default"
              autoCapitalize="characters"
              autoCorrect={false}
              importantForAutofill="no"
              style={[
                styles.input,
                {
                  flex: 1,
                  color: theme.text,
                  backgroundColor: theme.card,
                  borderColor: theme.line,
                },
              ]}
            />
            <CustomButton title={t('common.search')} onPress={handleIsbnLookup} theme={theme} />
          </View>

          {/* Başlık */}
          <Text style={[styles.label, { color: theme.sub }]}>{t('comicForm.fields.title')}</Text>
          <TextInput
            value={form.title}
            onChangeText={(t) => patch('title', t)}
            placeholder={t('comicForm.placeholders.title')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 12,
              },
            ]}
          />

          {/* Yayıncı */}
          <SelectInput
            label={t('comicForm.fields.publisher')}
            value={form.publisher}
            onChange={(v) => patch('publisher', v)}
            options={PUBLISHERS}
            placeholder={t('common.selectOrType')}
            allowCustom={true}
            storageKey="comic_publishers"
            theme={theme}
          />

          {/* Seri / Sayı / Yıl */}
          <Text style={[styles.label, { color: theme.sub }]}>{t('comicForm.fields.series')}</Text>
          <TextInput
            value={form.seriesName}
            onChangeText={(t) => patch('seriesName', t)}
            placeholder={t('comicForm.placeholders.series')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 12,
              },
            ]}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.sub }]}>
                {t('comicForm.fields.issueNumber')}
              </Text>
              <TextInput
                value={String(form.issueNumber || '')}
                onChangeText={(t) => patch('issueNumber', t)}
                placeholder="#"
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 12,
                  },
                ]}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.sub }]}>{t('comicForm.fields.year')}</Text>
              <TextInput
                value={String(form.year || '')}
                onChangeText={(t) => patch('year', t)}
                placeholder="YYYY"
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 12,
                  },
                ]}
              />
            </View>
          </View>

          {/* Künye */}
          <Text style={[styles.label, { color: theme.sub }]}>{t('comicForm.fields.credits')}</Text>
          <TextInput
            value={form.author}
            onChangeText={(t) => patch('author', t)}
            placeholder={t('comicForm.placeholders.author')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 8,
              },
            ]}
          />
          <TextInput
            value={form.artist}
            onChangeText={(t) => patch('artist', t)}
            placeholder={t('comicForm.placeholders.artist')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 8,
              },
            ]}
          />
          <TextInput
            value={form.coverArtist}
            onChangeText={(t) => patch('coverArtist', t)}
            placeholder={t('comicForm.placeholders.coverArtist')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 12,
              },
            ]}
          />

          {/* Kategori / Format / Okuma */}
          <SelectInput
            label={t('comicForm.fields.category')}
            value={form.category}
            onChange={(v) => patch('category', v)}
            options={CATEGORIES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('comicForm.fields.format')}
            value={form.format}
            onChange={(v) => patch('format', v)}
            options={formatOptions}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('comicForm.fields.readStatus')}
            value={form.readStatus}
            onChange={(v) => patch('readStatus', v)}
            options={readStatusOptions}
            placeholder={t('common.select')}
            theme={theme}
          />

          {/* Durum / Baskı / Dağıtım */}
          <View style={{ height: 10 }} />
          <SelectInput
            label={t('comicForm.fields.condition')}
            value={form.condition}
            onChange={(v) => patch('condition', v)}
            options={conditionOptions}
            placeholder={t('common.select')}
            theme={theme}
          />
          <View style={{ height: 10 }} />
          <SelectInput
            label={t('comicForm.fields.printing')}
            value={form.printing}
            onChange={(v) => patch('printing', v)}
            options={printingOptions}
            placeholder={t('common.select')}
            theme={theme}
          />
          <View style={{ height: 10 }} />
          <SelectInput
            label={t('comicForm.fields.distribution')}
            value={form.distribution}
            onChange={(v) => patch('distribution', v)}
            options={DISTRIBUTIONS}
            placeholder={t('common.select')}
            theme={theme}
          />

          {/* Slab / Grade / Sertifika */}
          <View style={{ height: 10 }} />
          <SelectInput
            label={t('comicForm.fields.signed')}
            value={form.signed}
            onChange={(v) => patch('signed', v)}
            options={SIGNED_OPTIONS}
            placeholder={t('common.select')}
            theme={theme}
          />
          <View style={{ height: 10 }} />
          <SelectInput
            label="Encapsulation"
            value={form.encapsulation}
            onChange={(v) => patch('encapsulation', v)}
            options={ENCAPS}
            placeholder={t('common.select')}
            theme={theme}
          />
          <View style={{ height: 10 }} />
          <Text style={[styles.label, { color: theme.sub }]}>Grade</Text>
          <GradeInput
            value={form.grade === '' ? null : Number(form.grade)}
            onChange={(v) => patch('grade', v)}
            standard={form.gradeStandard || 'PSA'}
            onStandardChange={(std) => patch('gradeStandard', std)}
            theme={theme}
          />
          <View style={{ height: 10 }} />
          <Text style={[styles.label, { color: theme.sub }]}>
            {t('comicForm.fields.certificateNo')}
          </Text>
          <TextInput
            value={form.certificateNo}
            onChangeText={(t) => patch('certificateNo', t)}
            placeholder={t('comicForm.placeholders.certificateNo')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 12,
              },
            ]}
          />
          <GradingPanel theme={theme} itemId={form.id} showWhenEmpty />

          {/* Fiyatlar */}
          <Text style={[styles.label, { color: theme.sub }]}>
            {t('comicForm.sections.priceValue')}
          </Text>
          <SelectInput
            label={t('comicForm.fields.purchaseType')}
            value={form.purchaseType}
            onChange={(v) => patch('purchaseType', v)}
            options={PURCHASE_TYPES}
            placeholder={t('common.select')}
            theme={theme}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <TextInput
                value={String(form.priceUSD || '')}
                onChangeText={(t) => patch('priceUSD', t)}
                placeholder={t('comicForm.placeholders.valueUsd')}
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 8,
                  },
                ]}
              />
            </View>
            <View style={{ flex: 1 }}>
              <TextInput
                value={String(form.valueTRY || '')}
                onChangeText={(t) => patch('valueTRY', t)}
                placeholder={t('comicForm.placeholders.valueTry')}
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 8,
                  },
                ]}
              />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <TextInput
                value={String(form.purchaseUSD || '')}
                onChangeText={(t) => patch('purchaseUSD', t)}
                placeholder={t('comicForm.placeholders.purchaseUsd')}
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 8,
                  },
                ]}
              />
            </View>
            <View style={{ flex: 1 }}>
              <TextInput
                value={String(form.purchaseTRY || '')}
                onChangeText={(t) => patch('purchaseTRY', t)}
                placeholder={t('comicForm.placeholders.purchaseTry')}
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 8,
                  },
                ]}
              />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <TextInput
                value={String(form.saleUSD || '')}
                onChangeText={(t) => patch('saleUSD', t)}
                placeholder={t('comicForm.placeholders.saleUsd')}
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 8,
                  },
                ]}
              />
            </View>
            <View style={{ flex: 1 }}>
              <TextInput
                value={String(form.saleTRY || '')}
                onChangeText={(t) => patch('saleTRY', t)}
                placeholder={t('comicForm.placeholders.saleTry')}
                placeholderTextColor={theme.sub}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                    marginBottom: 8,
                  },
                ]}
              />
            </View>
          </View>

          {/* Puan / Not / Açıklama / Etiketler */}
          <SelectInput
            label={t('inventory.fields.shelf')}
            value={form.locationShelf}
            onChange={(v) => patch('locationShelf', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom={true}
            storageKey="inventory.shelves"
            theme={theme}
          />
          <SelectInput
            label={t('inventory.fields.box')}
            value={form.locationBox}
            onChange={(v) => patch('locationBox', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom={true}
            storageKey="inventory.boxes"
            theme={theme}
          />
          <SelectInput
            label={t('inventory.fields.folder')}
            value={form.locationFolder}
            onChange={(v) => patch('locationFolder', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom={true}
            storageKey="inventory.folders"
            theme={theme}
          />
          <TextInput
            value={String(form.rating || '')}
            onChangeText={(t) => patch('rating', t)}
            placeholder={t('comicForm.placeholders.rating')}
            placeholderTextColor={theme.sub}
            keyboardType="numeric"
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 8,
              },
            ]}
          />
          <TextInput
            value={form.notes}
            onChangeText={(t) => patch('notes', t)}
            placeholder={t('comicForm.placeholders.notes')}
            placeholderTextColor={theme.sub}
            multiline
            style={[
              styles.textarea,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 8,
              },
            ]}
          />
          <TextInput
            value={form.info}
            onChangeText={(t) => patch('info', t)}
            placeholder={t('comicForm.placeholders.description')}
            placeholderTextColor={theme.sub}
            multiline
            style={[
              styles.textarea,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 8,
              },
            ]}
          />
          <TextInput
            value={tagsText}
            onChangeText={applyTagsText}
            placeholder={t('comicForm.placeholders.tags')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 16,
              },
            ]}
          />

          {/* Aksiyonlar */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
            <CustomButton title={t('common.cancel')} onPress={onCancel} theme={theme} />
            <CustomButton
              title={initial ? t('common.save') : t('common.add')}
              onPress={save}
              theme={theme}
            />
          </View>
        </ScrollView>
      </View>
    </TouchableWithoutFeedback>
  );
}
