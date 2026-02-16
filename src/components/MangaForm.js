import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

import styles from '../styles';
import { alertImportant } from '../utils/alertStrategy';
import { pickImage } from '../utils/pickImage';
import { lookupIsbn } from '../utils/lookupIsbn';
import BarcodeScanner from './BarcodeScanner';
import Cover from './Cover';
import CustomButton from './CustomButton';
import SelectInput, { dismissAllSelectInputs } from './SelectInput';

export default function MangaForm({ initial, onSave, onCancel, theme, usdRate }) {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');
  const PURCHASE_TYPES_TR = ['Ma\u011faza', 'Online', '\u0130kinci El', 'Takas'];
  const PURCHASE_TYPES_EN = ['Store', 'Online', 'Second-hand', 'Trade'];
  const PURCHASE_TYPES = isEn ? PURCHASE_TYPES_EN : PURCHASE_TYPES_TR;

  const empty = {
    id: '',
    title: '',
    author: '',
    publisher: '',
    publisherJP: '',
    year: '',
    isbn: '',
    originalTitle: '',
    volume: '',
    demographic: '',
    seriesStatus: '',
    edition: '',
    translator: '',
    priceUSD: '',
    valueTRY: '',
    purchaseUSD: '',
    purchaseTRY: '',
    saleUSD: '',
    saleTRY: '',
    purchaseType: '',
    readStatus: '',
    info: '',
    notes: '',
    image: '',
    createdAt: null,
    updatedAt: null,
    collectionType: 'manga',
  };

  const [form, setForm] = useState(() => ({ ...empty, ...(initial || {}) }));
  const [scannerVisible, setScannerVisible] = useState(false);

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

  const demographicOptions = useMemo(
    () => [
      { value: 'Shounen', label: t('mangaForm.demographic.shounen') },
      { value: 'Shoujo', label: t('mangaForm.demographic.shoujo') },
      { value: 'Seinen', label: t('mangaForm.demographic.seinen') },
      { value: 'Josei', label: t('mangaForm.demographic.josei') },
      { value: 'Kodomo', label: t('mangaForm.demographic.kodomo') },
    ],
    [t]
  );

  const seriesStatusOptions = useMemo(
    () => [
      { value: 'Ongoing', label: t('mangaForm.seriesStatus.ongoing') },
      { value: 'Completed', label: t('mangaForm.seriesStatus.completed') },
      { value: 'Hiatus', label: t('mangaForm.seriesStatus.hiatus') },
      { value: 'Cancelled', label: t('mangaForm.seriesStatus.cancelled') },
    ],
    [t]
  );

  const editionOptions = useMemo(
    () => [
      { value: 'Tankobon', label: t('mangaForm.edition.tankobon') },
      { value: 'Kanzenban', label: t('mangaForm.edition.kanzenban') },
      { value: 'Omnibus', label: t('mangaForm.edition.omnibus') },
      { value: 'Box Set', label: t('mangaForm.edition.boxSet') },
      { value: 'Digital', label: t('mangaForm.edition.digital') },
    ],
    [t]
  );

  const readStatusOptions = useMemo(
    () => [
      { value: 'Okundu', label: t('readStatus.read') },
      { value: 'Okunmadı', label: t('readStatus.unread') },
      { value: 'Okunuyor', label: t('readStatus.reading') },
    ],
    [t]
  );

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
            alertImportant(t('common.error'), t('mangaForm.isbn.enter'));
          } else {
            alertImportant(
              t('mangaForm.isbn.invalidTitle'),
              t('mangaForm.isbn.invalidMessage', { isbn: String(form.isbn || '') })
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
            t('mangaForm.isbn.notFoundTitle'),
            t('mangaForm.isbn.notFoundMessage')
          );

        const resolvedIsbn = primary || fallback;
        setForm((f) => ({
          ...f,
          isbn: resolvedIsbn,
          title: f.title || d.title || '',
          author: f.author || d.author || '',
          publisher: f.publisher || d.publisher || '',
          year: f.year || d.year || '',
          image: f.image || d.image || d.coverUrl || '',
          info: f.info || d.info || d.description || '',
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

  const save = () => {
    const title = String(form.title || '').trim();
    if (!title) {
      alertImportant(t('common.error'), t('mangaForm.validation.titleRequired'));
      return;
    }

    const now = Date.now();
    const item = {
      ...form,
      title,
      author: String(form.author || '').trim(),
      publisher: String(form.publisher || '').trim(),
      publisherJP: String(form.publisherJP || '').trim(),
      year: String(form.year || '').trim(),
      isbn: String(form.isbn || '').trim(),
      originalTitle: String(form.originalTitle || '').trim(),
      volume: String(form.volume || '').trim(),
      demographic: String(form.demographic || '').trim(),
      seriesStatus: String(form.seriesStatus || '').trim(),
      edition: String(form.edition || '').trim(),
      readStatus: String(form.readStatus || '').trim(),
      translator: String(form.translator || '').trim(),
      info: String(form.info || '').trim(),
      notes: String(form.notes || '').trim(),
      image: String(form.image || '').trim(),
      collectionType: 'manga',
      createdAt: form.createdAt || now,
      updatedAt: now,
    };

    onSave?.(item);
  };

  if (!theme) return <View />;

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
            {initial ? t('mangaForm.title.edit') : t('mangaForm.title.new')}
          </Text>

          {/* Cover */}
          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 200 }}>
              <Cover uri={form.image} title={form.title} theme={theme} />
            </View>
          </View>

          {/* Media buttons */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 8,
              marginBottom: 16,
            }}
          >
            <CustomButton
              title={t('media.gallery')}
              onPress={async () => {
                const uri = await pickImage('gallery');
                if (uri) patch('image', uri);
              }}
              theme={theme}
            />
            <CustomButton
              title={t('media.camera')}
              onPress={async () => {
                const uri = await pickImage('camera');
                if (uri) patch('image', uri);
              }}
              theme={theme}
            />
            <CustomButton
              title={t('media.barcode')}
              onPress={() => setScannerVisible(true)}
              theme={theme}
            />
          </View>

          <Modal visible={scannerVisible} animationType="slide">
            <BarcodeScanner
              onScanned={(code) => {
                const { primary, fallback } = normalizeIsbnInput(code);
                const clean = primary || fallback;
                if (!clean) {
                  alertImportant(
                    t('mangaForm.isbn.invalidTitle'),
                    t('mangaForm.isbn.invalidMessage', { isbn: String(code || '') })
                  );
                  setScannerVisible(false);
                  return;
                }
                patch('isbn', clean);
                setScannerVisible(false);
              }}
              onClose={() => setScannerVisible(false)}
            />
          </Modal>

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
              placeholder={t('mangaForm.placeholders.isbn')}
              value={String(form.isbn ?? '')}
              onChangeText={(v) => patch('isbn', v)}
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

          <Text style={[styles.label, { color: theme.sub }]}>{t('mangaForm.fields.title')}</Text>
          <TextInput
            value={form.title}
            onChangeText={(v) => patch('title', v)}
            placeholder={t('mangaForm.placeholders.title')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <Text style={[styles.label, { color: theme.sub }]}>{t('mangaForm.fields.author')}</Text>
          <TextInput
            value={form.author}
            onChangeText={(v) => patch('author', v)}
            placeholder={t('mangaForm.placeholders.author')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 8 }]}>
            {t('mangaForm.sections.details')}
          </Text>

          <Text style={[styles.label, { color: theme.sub }]}>
            {t('mangaForm.fields.originalTitle')}
          </Text>
          <TextInput
            value={String(form.originalTitle ?? '')}
            onChangeText={(v) => patch('originalTitle', v)}
            placeholder={t('mangaForm.placeholders.originalTitle')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <Text style={[styles.label, { color: theme.sub }]}>{t('mangaForm.fields.volume')}</Text>
          <TextInput
            value={String(form.volume ?? '')}
            onChangeText={(v) => patch('volume', v.replace(/[^0-9]/g, '').slice(0, 4))}
            placeholder={t('mangaForm.placeholders.volume')}
            placeholderTextColor={theme.sub}
            keyboardType="numeric"
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <SelectInput
            label={t('mangaForm.fields.demographic')}
            value={form.demographic}
            onChange={(v) => patch('demographic', v)}
            options={demographicOptions}
            placeholder={t('common.select')}
            theme={theme}
          />

          <SelectInput
            label={t('mangaForm.fields.seriesStatus')}
            value={form.seriesStatus}
            onChange={(v) => patch('seriesStatus', v)}
            options={seriesStatusOptions}
            placeholder={t('common.select')}
            theme={theme}
          />

          <SelectInput
            label={t('mangaForm.fields.edition')}
            value={form.edition}
            onChange={(v) => patch('edition', v)}
            options={editionOptions}
            placeholder={t('common.select')}
            theme={theme}
          />

          <SelectInput
            label={t('mangaForm.fields.readStatus')}
            value={form.readStatus}
            onChange={(v) => patch('readStatus', v)}
            options={readStatusOptions}
            placeholder={t('common.select')}
            theme={theme}
          />

          <Text style={[styles.label, { color: theme.sub }]}>
            {t('mangaForm.fields.publisherJP')}
          </Text>
          <TextInput
            value={String(form.publisherJP ?? '')}
            onChangeText={(v) => patch('publisherJP', v)}
            placeholder={t('mangaForm.placeholders.publisherJP')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <Text style={[styles.label, { color: theme.sub }]}>
            {t('mangaForm.fields.publisherLocal')}
          </Text>
          <TextInput
            value={String(form.publisher ?? '')}
            onChangeText={(v) => patch('publisher', v)}
            placeholder={t('mangaForm.placeholders.publisherLocal')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <Text style={[styles.label, { color: theme.sub }]}>
            {t('mangaForm.fields.translator')}
          </Text>
          <TextInput
            value={String(form.translator ?? '')}
            onChangeText={(v) => patch('translator', v)}
            placeholder={t('mangaForm.placeholders.translator')}
            placeholderTextColor={theme.sub}
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <Text style={[styles.label, { color: theme.sub }]}>{t('mangaForm.fields.year')}</Text>
          <TextInput
            value={String(form.year ?? '')}
            onChangeText={(v) => patch('year', v.replace(/[^0-9]/g, '').slice(0, 4))}
            placeholder={t('mangaForm.placeholders.year')}
            placeholderTextColor={theme.sub}
            keyboardType="numeric"
            style={[
              styles.input,
              { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
            ]}
          />

          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 8 }]}>
            {t('mangaForm.sections.priceValue')}
          </Text>
          <SelectInput
            label={t('mangaForm.fields.purchaseType')}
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
                onChangeText={(v) => patch('priceUSD', v)}
                placeholder={t('details.fields.valueUsd')}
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
                onChangeText={(v) => patch('valueTRY', v)}
                placeholder={t('details.fields.valueTry')}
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
                onChangeText={(v) => patch('purchaseUSD', v)}
                placeholder={t('details.fields.purchaseUsd')}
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
                onChangeText={(v) => patch('purchaseTRY', v)}
                placeholder={t('details.fields.purchaseTry')}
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
                onChangeText={(v) => patch('saleUSD', v)}
                placeholder={t('details.fields.saleUsd')}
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
                onChangeText={(v) => patch('saleTRY', v)}
                placeholder={t('details.fields.saleTry')}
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

          <Text style={[styles.label, { color: theme.sub }]}>
            {t('mangaForm.fields.description')}
          </Text>
          <TextInput
            value={form.info}
            onChangeText={(v) => patch('info', v)}
            placeholder={t('mangaForm.placeholders.description')}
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

          <Text style={[styles.label, { color: theme.sub }]}>{t('mangaForm.fields.notes')}</Text>
          <TextInput
            value={form.notes}
            onChangeText={(v) => patch('notes', v)}
            placeholder={t('mangaForm.placeholders.notes')}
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

          {/* Actions */}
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
