// src/components/FigureForm.js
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

// Galeri mantığı artık useGallery içinde

// ✅ Sabit seçenekler
const CONDITIONS_TR = ['Yeni', 'Açılmış', 'Kutusuz', 'Hasarlı'];
const CONDITIONS_EN = ['New', 'Opened', 'No box', 'Damaged'];

const PURCHASE_TYPES_TR = ['Mağaza', 'Online', 'İkinci El', 'Takas'];
const PURCHASE_TYPES_EN = ['Store', 'Online', 'Second-hand', 'Trade'];

const BOX_STATES_TR = ['Kutulu', 'Kutusuz'];
const BOX_STATES_EN = ['Boxed', 'No box'];

const ACCESSORY_STATES_TR = ['Tam', 'Eksik'];
const ACCESSORY_STATES_EN = ['Complete', 'Missing'];

// ✅ Varsayılan otomatik önerili listeler
const BRANDS = [
  'Hasbro',
  'Mattel',
  'McFarlane Toys',
  'Bandai',
  'NECA',
  'Hot Toys',
  'Mezco Toyz',
  'Kotobukiya',
  'Sideshow Collectibles',
  'Funko',
  'Diamond Select Toys',
  'Good Smile Company',
  'Iron Studios',
  'Threezero',
  'Medicom Toy',
  'Blitzway',
  'Prime 1 Studio',
  'XM Studios',
  'Super7',
];

const SCALES_TR = ['1:6', '1:10', '1:12', '1:18', 'Life-Size', 'Diğer'];
const SCALES_EN = ['1:6', '1:10', '1:12', '1:18', 'Life-Size', 'Other'];

const FIGURE_CATEGORIES_TR = [
  'Aksiyon Figür',
  'Heykel',
  'Bust',
  'Diorama',
  'Model Kit',
  'Statue',
  'PVC Statue',
  'Resin Statue',
  'Vinyl Figure',
  'Designer Toy',
  'Mini Figure',
  'Blind Box',
  'Playset / Accessory',
  'Replica / Prop',
  'Vehicle / Mecha',
];

const FIGURE_CATEGORIES_EN = [
  'Action Figure',
  'Statue',
  'Bust',
  'Diorama',
  'Model Kit',
  'PVC Statue',
  'Resin Statue',
  'Vinyl Figure',
  'Designer Toy',
  'Mini Figure',
  'Blind Box',
  'Playset / Accessory',
  'Replica / Prop',
  'Vehicle / Mecha',
];

const MATERIALS_TR = ['PVC', 'ABS', 'Resin', 'Vinyl', 'Metal', 'Karma'];
const MATERIALS_EN = ['PVC', 'ABS', 'Resin', 'Vinyl', 'Metal', 'Mixed'];

export default function FigureForm({ initial, onSave, onCancel, usdRate, theme }) {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');

  const CONDITIONS = isEn ? CONDITIONS_EN : CONDITIONS_TR;
  const PURCHASE_TYPES = isEn ? PURCHASE_TYPES_EN : PURCHASE_TYPES_TR;
  const BOX_STATES = isEn ? BOX_STATES_EN : BOX_STATES_TR;
  const ACCESSORY_STATES = isEn ? ACCESSORY_STATES_EN : ACCESSORY_STATES_TR;
  const SCALES = isEn ? SCALES_EN : SCALES_TR;
  const FIGURE_CATEGORIES = isEn ? FIGURE_CATEGORIES_EN : FIGURE_CATEGORIES_TR;
  const MATERIALS = isEn ? MATERIALS_EN : MATERIALS_TR;

  const empty = {
    id: '',
    name: '',
    brand: '',
    line: '',
    scale: '',
    category: '',
    material: '',
    year: '',
    image: '',
    info: '',
    notes: '',
    rating: '',
    condition: '',
    purchaseType: '',
    boxState: '',
    accessoryState: '',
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
    tags: [], // ⭐ ETİKETLER
  };

  const [f, setF] = useState(() => ({
    ...empty,
    ...(initial || {}),
    images: initial?.images || (initial?.image ? [initial.image] : []),
  }));
  const [scannerVisible, setScannerVisible] = useState(false);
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
  const [multiSelectModal, setMultiSelectModal] = useState({
    visible: false,
    images: [],
    selected: new Set(),
  });

  const ch = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const labelStyle = [styles.label, { color: theme.text }];

  // ⭐ TAG TEXT HELPER
  const tagsText = Array.isArray(f.tags) ? stringifyTags(f.tags) : '';

  const applyTagsText = (text) => {
    ch('tags', parseTags(text));
  };

  // 💰 USD → TRY otomatik hesap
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
    const { valid, errors } = validateItem('figures', f, t);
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
      alertImportant(t('figureForm.barcode.missingTitle'), t('figureForm.barcode.missingBody'));
      return;
    }
    try {
      const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${f.barcode}`);
      const json = await res.json();
      if (!json || !json.items || json.items.length === 0) {
        alertImportant(
          t('figureForm.barcode.noResultTitle'),
          t('figureForm.barcode.noResultManualBody')
        );
        return;
      }
      const item = json.items[0];
      setF((prev) => ({
        ...prev,
        name: item.title || prev.name,
        brand: item.brand || prev.brand,
        category: item.category || prev.category,
        info: item.description || prev.info,
        image: item.images?.[0] || prev.image,
      }));
      alertImportant(
        t('figureForm.barcode.successTitle'),
        t('figureForm.barcode.successBody', { title: item.title || t('common.item') })
      );
    } catch (err) {
      console.error('Barkod arama hatası:', err);
      alertImportant(t('error.title'), t('figureForm.barcode.errorBody'));
    }
  };

  // Hook ile form state senkronizasyonu
  useEffect(() => {
    setF((prev) => ({ ...prev, images, image: cover || prev.image }));
  }, [images, cover]);

  // İlk yüklemede varsa mevcut kapak bilgisini hook'a aktar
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
            {initial ? t('figureForm.title.edit') : t('figureForm.title.new')}
          </Text>

          {/* Kapak */}
          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 200 }}>
              <Cover uri={f.image} title={f.name} theme={theme} />
            </View>
          </View>

          {/* Kapak Seç + Kamera + Tara */}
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
              title={t('figureForm.actions.gallery')}
              icon="image"
              onPress={async () => {
                try {
                  // eslint-disable-next-line global-require
                  const ImagePickerLib = require('expo-image-picker');
                  const perm = await ImagePickerLib.requestMediaLibraryPermissionsAsync();
                  if (!perm.granted) {
                    alertImportant(
                      t('figureForm.gallery.permissionTitle'),
                      t('figureForm.gallery.permissionBody')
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

            {/* Kamera */}
            <CustomButton
              title={t('figureForm.actions.camera')}
              icon="camera"
              onPress={async () => {
                const uri = await pickImage('camera');
                if (uri) {
                  await addImage(uri);
                }
              }}
              theme={theme}
            />

            {/* Barkod Tara */}
            <CustomButton
              title={t('figureForm.actions.scanBarcode')}
              icon="search"
              onPress={() => setScannerVisible(true)}
              theme={theme}
            />
          </View>

          {/* Barkod */}
          <Text style={labelStyle}>{t('figureForm.fields.barcode')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              value={f.barcode}
              onChangeText={(t) => ch('barcode', t)}
              placeholder={t('figureForm.placeholders.barcode')}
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

          {/* Tarayıcı Modal */}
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

          {/* === Image Viewer (paylaşılan bileşen) === */}
          <ImageViewer
            images={images}
            index={viewerIndex}
            onClose={closeViewer}
            onPrev={() => viewerIndex > 0 && openViewer(viewerIndex - 1)}
            onNext={() => viewerIndex < images.length - 1 && openViewer(viewerIndex + 1)}
            theme={theme}
          />

          {/* Temel Bilgiler */}
          <Text style={labelStyle}>{t('figureForm.fields.name')}</Text>
          <TextInput
            value={f.name}
            onChangeText={(t) => ch('name', t)}
            placeholder={t('figureForm.placeholders.name')}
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

          <Text style={labelStyle}>{t('figureForm.fields.year')}</Text>
          <TextInput
            value={f.year}
            onChangeText={(t) => ch('year', t)}
            placeholder={t('figureForm.placeholders.year')}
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

          {/* Otomatik önerili alanlar */}
          <SelectInput
            label={t('figureForm.fields.brand')}
            value={f.brand}
            onChange={(v) => ch('brand', v)}
            options={BRANDS}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="figure_brands"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('figureForm.fields.line')}
            value={f.line}
            onChange={(v) => ch('line', v)}
            options={[
              'Marvel Legends',
              'Star Wars Black Series',
              'DC Multiverse',
              'Mythic Legions',
              'SH Figuarts',
              'Revoltech',
              'Mafex',
              'Hot Toys MMS',
            ]}
            placeholder={t('common.selectOrType')}
            storageKey="figure_lines"
            allowCustom
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('figureForm.fields.scale')}
            value={f.scale}
            onChange={(v) => ch('scale', v)}
            options={SCALES}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="figure_scales"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('figureForm.fields.category')}
            value={f.category}
            onChange={(v) => ch('category', v)}
            options={FIGURE_CATEGORIES}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="figure_categories"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('figureForm.fields.material')}
            value={f.material}
            onChange={(v) => ch('material', v)}
            options={MATERIALS}
            placeholder={t('common.selectOrType')}
            allowCustom
            storageKey="figure_materials"
            theme={theme}
          />

          <View style={{ height: 10 }} />

          {/* Klasik select alanlar */}
          <SelectInput
            label={t('figureForm.fields.condition')}
            value={f.condition}
            onChange={(v) => ch('condition', v)}
            options={CONDITIONS}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('figureForm.fields.purchaseType')}
            value={f.purchaseType}
            onChange={(v) => ch('purchaseType', v)}
            options={PURCHASE_TYPES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('figureForm.fields.boxState')}
            value={f.boxState}
            onChange={(v) => ch('boxState', v)}
            options={BOX_STATES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          <SelectInput
            label={t('figureForm.fields.accessoryState')}
            value={f.accessoryState}
            onChange={(v) => ch('accessoryState', v)}
            options={ACCESSORY_STATES}
            placeholder={t('common.select')}
            theme={theme}
          />

          <View style={{ height: 10 }} />

          {/* Grade / Sertifikasyon kaldırıldı */}

          {/* Notlar & Açıklama */}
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

          <Text style={labelStyle}>{t('figureForm.fields.notes')}</Text>
          <TextInput
            value={f.notes}
            onChangeText={(t) => ch('notes', t)}
            placeholder={t('figureForm.placeholders.notes')}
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

          <Text style={labelStyle}>{t('figureForm.fields.description')}</Text>
          <TextInput
            value={f.info}
            onChangeText={(t) => ch('info', t)}
            placeholder={t('figureForm.placeholders.description')}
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

          {/* ⭐ Etiketler */}
          <Text style={labelStyle}>{t('figureForm.fields.tags')}</Text>
          <TextInput
            value={tagsText}
            onChangeText={applyTagsText}
            placeholder={t('figureForm.placeholders.tags')}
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

          {/* Fiyatlar */}
          <Text style={labelStyle}>{t('figureForm.sections.priceValue')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.priceUSD || '')}
              onChangeText={(t) => ch('priceUSD', t)}
              placeholder="USD"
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
              placeholder="TRY"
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

          <Text style={labelStyle}>{t('figureForm.sections.purchase')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.purchaseUSD || '')}
              onChangeText={(t) => ch('purchaseUSD', t)}
              placeholder="USD"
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
              placeholder="TRY"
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

          <Text style={labelStyle}>{t('figureForm.sections.sale')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={String(f.saleUSD || '')}
              onChangeText={(t) => ch('saleUSD', t)}
              placeholder="USD"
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
              placeholder="TRY"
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
