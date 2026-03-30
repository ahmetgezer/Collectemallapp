// src/components/ModelCarForm.js
/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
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

import { useGallery } from '../hooks/useGallery';
import styles from '../styles';
import { pickImage } from '../utils/pickImage';
import { alertImportant } from '../utils/alertStrategy';
import { parseTags, stringifyTags } from '../utils/tags';
import { formatValidationErrorsForAlert, validateItem } from '../utils/itemValidation';
import BarcodeScanner from './BarcodeScanner';
import Cover from './Cover';
import CustomButton from './CustomButton';
import DraggableGalleryStrip from './DraggableGalleryStrip';
import GalleryMultiSelectModal from './GalleryMultiSelectModal';
import ImageViewer from './ImageViewer';
import SelectInput, { dismissAllSelectInputs } from './SelectInput';

// ✅ Sabit seçenekler
const CONDITIONS_TR = ['Mint', 'Near Mint', 'İyi', 'Oynanmış', 'Custom'];
const CONDITIONS_EN = ['Mint', 'Near Mint', 'Good', 'Played', 'Custom'];

const PURCHASE_TYPES_TR = ['Mağaza', 'Online', 'İkinci El', 'Takas'];
const PURCHASE_TYPES_EN = ['Store', 'Online', 'Second-hand', 'Trade'];

const CARD_STATES_TR = ['Card Mint', 'Card Hasarlı', 'Loose (Açık)'];
const CARD_STATES_EN = ['Card Mint', 'Card Damaged', 'Loose'];

// ✅ Varsayılan otomatik önerili listeler
const BRANDS = [
  'Hot Wheels',
  'Matchbox',
  'Tomica',
  'Greenlight',
  'Johnny Lightning',
  'Mini GT',
  'Majorette',
  'Maisto',
  'Jada Toys',
  'Bburago',
  'Auto World',
  'M2 Machines',
  'Racing Champions',
  'Kyosho',
];

const LINES = [
  'Mainline',
  'Car Culture',
  'Premium',
  'Super Treasure Hunt',
  'RLC',
  'Team Transport',
  'Pop Culture',
  'Collector Set',
  'Fast & Furious',
  'Entertainment',
  'Diğer',
];

const LINES_TR = [...LINES];
const LINES_EN = [...LINES.slice(0, -1), 'Other'];

const SCALES_TR = ['1:64', '1:43', '1:24', '1:18', '1:10', 'Diğer'];
const SCALES_EN = ['1:64', '1:43', '1:24', '1:18', '1:10', 'Other'];

const CATEGORIES_EN = [
  'Supercar',
  'Muscle Car',
  'JDM',
  'Classic',
  'Race / GT',
  'Movie / TV',
  'Truck / Van',
  'Off-Road',
  'Fantasy',
  'Motorsport',
  'Exotics',
];

const CATEGORIES_TR = [
  'Süper Araba',
  'Muscle Car',
  'JDM',
  'Klasik',
  'Yarış / GT',
  'Film / TV',
  'Kamyonet / Van',
  'Off-Road',
  'Fantastik',
  'Motorspor',
  'Egzotik',
];

const MATERIALS_TR = ['Diecast', 'Plastik', 'Metal + Plastik', 'Reçine'];
const MATERIALS_EN = ['Diecast', 'Plastic', 'Metal + Plastic', 'Resin'];

export default function ModelCarForm({ initial, onSave, onCancel, usdRate, theme }) {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');

  const CONDITIONS = isEn ? CONDITIONS_EN : CONDITIONS_TR;
  const PURCHASE_TYPES = isEn ? PURCHASE_TYPES_EN : PURCHASE_TYPES_TR;
  const CARD_STATES = isEn ? CARD_STATES_EN : CARD_STATES_TR;
  const LINES_OPT = isEn ? LINES_EN : LINES_TR;
  const SCALES = isEn ? SCALES_EN : SCALES_TR;
  const CATEGORIES = isEn ? CATEGORIES_EN : CATEGORIES_TR;
  const MATERIALS = isEn ? MATERIALS_EN : MATERIALS_TR;

  const empty = {
    id: '',
    name: '',
    brand: '',
    line: '',
    series: '',
    scale: '',
    category: '',
    material: '',
    color: '',
    year: '',
    image: '',
    info: '',
    notes: '',
    rating: '',
    condition: '',
    cardState: '',
    purchaseType: '',
    priceUSD: '',
    valueTRY: '',
    purchaseUSD: '',
    purchaseTRY: '',
    saleUSD: '',
    saleTRY: '',
    barcode: '',
    locationShelf: '',
    locationBox: '',
    locationFolder: '',
    grade: '',
    gradeStandard: 'PSA',
    certificateNo: '',
    tags: [],
  };

  const [f, setF] = useState(() => ({
    ...empty,
    ...(initial || {}),
    images: initial?.images || (initial?.image ? [initial.image] : []),
  }));
  const [scannerVisible, setScannerVisible] = useState(false);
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
  const [multiSelectModal, setMultiSelectModal] = useState({
    visible: false,
    images: [],
    selected: new Set(),
  });

  const ch = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const labelStyle = [styles.label, { color: theme.text }];

  const normalizeImageUrl = (value) => {
    if (!value) return '';
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('http://')) return `https://${trimmed.slice(7)}`;
      return trimmed;
    }
    if (typeof value === 'object') {
      const candidate =
        value.url || value.image || value.imageUrl || value.thumbnail || value.thumb || '';
      return normalizeImageUrl(candidate);
    }
    return '';
  };

  const tagsText = Array.isArray(f.tags) ? stringifyTags(f.tags) : '';

  const applyTagsText = (text) => {
    ch('tags', parseTags(text));
  };

  useEffect(() => {
    if (f.priceUSD && usdRate) {
      ch('valueTRY', (parseFloat(f.priceUSD || '0') * usdRate).toFixed(2));
    }
    if (f.purchaseUSD && usdRate) {
      ch('purchaseTRY', (parseFloat(f.purchaseUSD || '0') * usdRate).toFixed(2));
    }
    if (f.saleUSD && usdRate) {
      ch('saleTRY', (parseFloat(f.saleUSD || '0') * usdRate).toFixed(2));
    }
  }, [f.priceUSD, f.purchaseUSD, f.saleUSD, usdRate]);

  const save = () => {
    const { valid, errors } = validateItem('modelcars', f, t);
    if (!valid) {
      const msg = formatValidationErrorsForAlert(errors, t);
      alertImportant(msg.title, msg.body);
      return;
    }

    const item = {
      ...f,
      tags: Array.isArray(f.tags)
        ? f.tags
        : typeof f.tags === 'string'
          ? f.tags
              .split(/[;,]/)
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      id: f.id || Date.now().toString(),
    };

    onSave?.(item);
  };

  const handleSearch = async () => {
    if (!f.barcode) {
      alertImportant(t('modelCarForm.barcode.missingTitle'), t('modelCarForm.barcode.missingBody'));
      return;
    }
    try {
      const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${f.barcode}`);
      const json = await res.json();
      if (!json || !json.items || json.items.length === 0) {
        alertImportant(
          t('modelCarForm.barcode.noResultTitle'),
          t('modelCarForm.barcode.noResultBody')
        );
        return;
      }
      const item = json.items[0];
      const imageUrl = normalizeImageUrl(
        item.images?.[0] || item.image || item.imageUrl || item.thumbnail || item.thumb
      );
      setF((prev) => ({
        ...prev,
        name: item.title || prev.name,
        brand: item.brand || prev.brand,
        category: item.category || prev.category,
        info: item.description || prev.info,
        image: imageUrl || prev.image,
      }));
      if (imageUrl) {
        setCoverImage(imageUrl);
      }
      alertImportant(
        t('modelCarForm.barcode.successTitle'),
        t('modelCarForm.barcode.successBody', { title: item.title || t('common.item') })
      );
    } catch (err) {
      console.error('Barkod arama hatası:', err);
      alertImportant(t('error.title'), t('modelCarForm.barcode.errorBody'));
    }
  };

  useEffect(() => {
    setF((prev) => ({ ...prev, images, image: cover || prev.image }));
  }, [images, cover]);

  useEffect(() => {
    if (f.image && f.image !== cover) {
      setCoverImage(f.image);
    }
  }, []);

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
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            {initial ? t('modelCarForm.title.edit') : t('modelCarForm.title.new')}
          </Text>

          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 200 }}>
              <Cover uri={f.image} title={f.name} theme={theme} ratio={2 / 3} />
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 16,
            }}
          >
            <CustomButton
              title={t('modelCarForm.actions.gallery')}
              icon="image"
              onPress={async () => {
                try {
                  // eslint-disable-next-line global-require
                  const ImagePickerLib = require('expo-image-picker');
                  const perm = await ImagePickerLib.requestMediaLibraryPermissionsAsync();
                  if (!perm.granted) {
                    alertImportant(
                      t('modelCarForm.gallery.permissionTitle'),
                      t('modelCarForm.gallery.permissionBody')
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
                } catch (e) {
                  const uri = await pickImage('gallery');
                  if (uri) await addImage(uri);
                }
              }}
              theme={theme}
            />

            <CustomButton
              title={t('modelCarForm.actions.camera')}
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
              title={t('modelCarForm.actions.scanBarcode')}
              icon="search"
              onPress={() => setScannerVisible(true)}
              theme={theme}
            />
          </View>

          <Text style={labelStyle}>{t('modelCarForm.fields.barcode')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              value={f.barcode}
              onChangeText={(t) => ch('barcode', t)}
              placeholder={t('modelCarForm.placeholders.barcode')}
              placeholderTextColor={theme.sub}
              keyboardType="default"
              autoCapitalize="none"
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
            <CustomButton title={t('common.search')} onPress={handleSearch} theme={theme} />
          </View>

          <Modal visible={scannerVisible} animationType="slide">
            <BarcodeScanner
              onScanned={(data) => {
                ch('barcode', data);
                setScannerVisible(false);
              }}
              onClose={() => setScannerVisible(false)}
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

          <ImageViewer
            images={images}
            index={viewerIndex}
            onClose={closeViewer}
            onPrev={() => viewerIndex > 0 && openViewer(viewerIndex - 1)}
            onNext={() => viewerIndex < images.length - 1 && openViewer(viewerIndex + 1)}
            theme={theme}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.name')}</Text>
          <TextInput
            value={f.name}
            onChangeText={(t) => ch('name', t)}
            placeholder={t('modelCarForm.placeholders.name')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.year')}</Text>
          <TextInput
            value={f.year}
            onChangeText={(t) => ch('year', t)}
            placeholder={t('modelCarForm.placeholders.year')}
            placeholderTextColor={theme.sub}
            keyboardType="numeric"
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <SelectInput
            label={t('modelCarForm.fields.brand')}
            value={f.brand}
            onChange={(v) => ch('brand', v)}
            options={BRANDS}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_brands"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.line')}
            value={f.line}
            onChange={(v) => ch('line', v)}
            options={LINES_OPT}
            placeholder={t('common.selectOrType')}
            storageKey="modelcar_lines"
            allowCustom
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <Text style={labelStyle}>{t('modelCarForm.fields.series')}</Text>
          <TextInput
            value={f.series}
            onChangeText={(t) => ch('series', t)}
            placeholder={t('modelCarForm.placeholders.series')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.scale')}
            value={f.scale}
            onChange={(v) => ch('scale', v)}
            options={SCALES}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_scales"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.category')}
            value={f.category}
            onChange={(v) => ch('category', v)}
            options={CATEGORIES}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_categories"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.material')}
            value={f.material}
            onChange={(v) => ch('material', v)}
            options={MATERIALS}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="modelcar_materials"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <Text style={labelStyle}>{t('modelCarForm.fields.color')}</Text>
          <TextInput
            value={f.color}
            onChangeText={(t) => ch('color', t)}
            placeholder={t('modelCarForm.placeholders.color')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.condition')}
            value={f.condition}
            onChange={(v) => ch('condition', v)}
            options={CONDITIONS}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.cardState')}
            value={f.cardState}
            onChange={(v) => ch('cardState', v)}
            options={CARD_STATES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('modelCarForm.fields.purchaseType')}
            value={f.purchaseType}
            onChange={(v) => ch('purchaseType', v)}
            options={PURCHASE_TYPES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          {/* Konum */}
          <SelectInput
            label={t('inventory.fields.shelf')}
            value={f.locationShelf}
            onChange={(v) => ch('locationShelf', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="inventory.shelves"
            theme={theme}
          />
          <SelectInput
            label={t('inventory.fields.box')}
            value={f.locationBox}
            onChange={(v) => ch('locationBox', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="inventory.boxes"
            theme={theme}
          />
          <SelectInput
            label={t('inventory.fields.folder')}
            value={f.locationFolder}
            onChange={(v) => ch('locationFolder', v)}
            options={[]}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="inventory.folders"
            theme={theme}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.notes')}</Text>
          <TextInput
            value={f.notes}
            onChangeText={(t) => ch('notes', t)}
            placeholder={t('modelCarForm.placeholders.notes')}
            placeholderTextColor={theme.sub}
            multiline
            style={[
              styles.textarea,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.description')}</Text>
          <TextInput
            value={f.info}
            onChangeText={(t) => ch('info', t)}
            placeholder={t('modelCarForm.placeholders.description')}
            placeholderTextColor={theme.sub}
            multiline
            style={[
              styles.textarea,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.fields.tags')}</Text>
          <TextInput
            value={tagsText}
            onChangeText={applyTagsText}
            placeholder={t('modelCarForm.placeholders.tags')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                marginBottom: 14,
              },
            ]}
          />

          <Text style={labelStyle}>{t('modelCarForm.sections.priceValue')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.priceUSD || '')}
              onChangeText={(t) => ch('priceUSD', t)}
              placeholder={t('currency.USD', 'USD')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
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
            <TextInput
              value={String(f.valueTRY || '')}
              onChangeText={(t) => ch('valueTRY', t)}
              placeholder={t('currency.TRY', 'TRY')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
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
          </View>

          <Text style={labelStyle}>{t('modelCarForm.sections.purchase')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.purchaseUSD || '')}
              onChangeText={(t) => ch('purchaseUSD', t)}
              placeholder={t('currency.USD', 'USD')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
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
            <TextInput
              value={String(f.purchaseTRY || '')}
              onChangeText={(t) => ch('purchaseTRY', t)}
              placeholder={t('currency.TRY', 'TRY')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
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
          </View>

          <Text style={labelStyle}>{t('modelCarForm.sections.sale')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.saleUSD || '')}
              onChangeText={(t) => ch('saleUSD', t)}
              placeholder={t('currency.USD', 'USD')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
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
            <TextInput
              value={String(f.saleTRY || '')}
              onChangeText={(t) => ch('saleTRY', t)}
              placeholder={t('currency.TRY', 'TRY')}
              placeholderTextColor={theme.sub}
              keyboardType="numeric"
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
          </View>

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
