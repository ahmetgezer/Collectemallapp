import { useCallback, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { CURRENCIES } from '../constants/collection';
import { COMICS_COLS, FIGURE_COLS, MODEL_CAR_COLS } from '../constants/csvColumns';
import { parseCsvImport, toCSV } from '../utils/csvUtils';
import { ensureArray } from '../utils/collectionHelpers';

export function useRootImportExport({
  t,
  i18n,
  navSetView,
  setView,
  collectionType,
  setCollectionType,
  collection,
  figures,
  modelCars,
  favorites,
  comicFavorites,
  figureFavorites,
  carFavorites,
  fx,
  setFx,
  displayCcy,
  setDisplayCcy,
  settings,
  wishlist,
  badges,
  badgeEvents,
  recordBadgeEvent,
  mergeAllByKey,
  setCollectionInStore,
  setFiguresInStore,
  setModelCarsInStore,
  alertInfo,
  alertImportant,
  alertCritical,
}) {
  const [pasteBuf, setPasteBuf] = useState('');
  const [textViewMeta, setTextViewMeta] = useState({ title: null, help: null });

  const openTextView = useCallback(
    (title, help, text) => {
      setTextViewMeta({ title: title || null, help: help || null });
      setPasteBuf(String(text || ''));
      navSetView('export_text');
    },
    [navSetView]
  );

  const resetTextView = useCallback(() => {
    setTextViewMeta({ title: null, help: null });
    setPasteBuf('');
  }, []);

  const exportJSON = useCallback(
    async (data = null, filenamePrefix = 'archive') => {
      try {
        const payload = data || {
          meta: { app: 'CollectionApp', version: 3, exportedAt: new Date().toISOString() },
          collection,
          figures,
          modelCars,
          favorites,
          favorites_comics: comicFavorites,
          favorites_figures: figureFavorites,
          favorites_modelcars: carFavorites,
          fx,
          displayCcy,
          settings,
          wishlist,
          badges,
          badgeEvents,
          language: i18n.language,
          collectionType,
        };

        const content = JSON.stringify(payload, null, 2);

        if (FileSystem && Sharing && FileSystem.EncodingType) {
          const fileUri =
            (FileSystem.documentDirectory || '') + `${filenamePrefix}-${Date.now()}.json`;
          await FileSystem.writeAsStringAsync(fileUri, content, {
            encoding: FileSystem.EncodingType.UTF8,
          });
          await Sharing.shareAsync(fileUri, { mimeType: 'application/json' });
        } else {
          setPasteBuf(content);
          navSetView('export_text');
        }

        try {
          await recordBadgeEvent?.('export_done');
        } catch {}
      } catch (e) {
        alertImportant(t('export.failed.title'), String(e?.message || e));
      }
    },
    [
      alertImportant,
      badgeEvents,
      badges,
      carFavorites,
      collection,
      collectionType,
      comicFavorites,
      displayCcy,
      favorites,
      figureFavorites,
      figures,
      fx,
      i18n.language,
      modelCars,
      navSetView,
      recordBadgeEvent,
      settings,
      t,
      wishlist,
    ]
  );

  const applyImportedJSON = useCallback(
    (text) => {
      try {
        const clean = String(text || '')
          .replace(/^\uFEFF/, '')
          .trim();
        const raw = JSON.parse(clean || '{}');

        const pickArr = (obj, paths) => {
          for (const path of paths) {
            const v = path.split('.').reduce((a, k) => (a ? a[k] : undefined), obj);
            if (Array.isArray(v)) return v;
          }
          return [];
        };

        const isPureArray = Array.isArray(raw);

        let comics = isPureArray
          ? raw
          : pickArr(raw, [
              'collection',
              'comics',
              'items',
              'records',
              'books',
              'data.collection',
              'data.comics',
            ]);

        let figs = isPureArray ? [] : pickArr(raw, ['figures', 'inventory', 'data.figures']);

        const fixTags = (value) =>
          Array.isArray(value)
            ? value
            : typeof value === 'string'
              ? value
                  .split(/[;,]/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              : [];

        const normItem = (it) => ({
          ...it,
          activity: Array.isArray(it?.activity) ? it.activity : [],
          tags: fixTags(it?.tags),
          createdAt: Number(it?.createdAt) || Date.now(),
          id: it?.id || it?.isbn || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        });

        comics = comics.map(normItem);
        figs = figs.map(normItem);

        const mergedComics = mergeAllByKey([...collection, ...comics], 'comics');
        const mergedFigures = mergeAllByKey([...figures, ...figs], 'figures');
        setCollectionInStore(mergedComics);
        setFiguresInStore(mergedFigures);

        const importedFx = raw?.fx || raw?.data?.fx || null;
        const importedUsdTry = raw?.usdTry?.rate || raw?.data?.usdTry?.rate;
        if (importedFx || importedUsdTry) {
          const nextFx = {
            ...fx,
            USDTRY: Number(importedFx?.USDTRY ?? importedUsdTry ?? fx.USDTRY) || fx.USDTRY,
            EURTRY: Number(importedFx?.EURTRY ?? fx.EURTRY) || fx.EURTRY,
            GBPTRY: Number(importedFx?.GBPTRY ?? fx.GBPTRY) || fx.GBPTRY,
            updatedAt: Date.now(),
            provider: 'import',
          };
          setFx(nextFx);
        }

        if (raw?.displayCcy && CURRENCIES.includes(raw.displayCcy)) {
          setDisplayCcy(raw.displayCcy);
        }

        let nextType = collectionType;
        if (!nextType) {
          if (comics.length && !figs.length) nextType = 'comics';
          else if (figs.length && !comics.length) nextType = 'figures';
        }
        if (nextType) setCollectionType(nextType);

        alertInfo(
          t('import.json.done.title'),
          t('import.json.done.message', { comics: comics.length, figures: figs.length })
        );

        setView(
          nextType === 'comics' ? 'library' : nextType === 'figures' ? 'figures_home' : 'chooseType'
        );
      } catch {
        alertImportant(t('import.invalidJson.title'), t('import.invalidJson.message'));
      }
    },
    [
      alertImportant,
      alertInfo,
      collection,
      collectionType,
      figures,
      fx,
      mergeAllByKey,
      setCollectionInStore,
      setCollectionType,
      setDisplayCcy,
      setFiguresInStore,
      setFx,
      setView,
      t,
    ]
  );

  const openWebJsonPicker = useCallback(() => {
    try {
      if (Platform.OS !== 'web' || typeof document === 'undefined') {
        navSetView('import_text');
        return;
      }

      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json,text/plain';
      input.style.position = 'fixed';
      input.style.left = '-9999px';
      input.style.opacity = '0';
      input.style.pointerEvents = 'none';

      input.addEventListener(
        'change',
        async () => {
          const file = input.files && input.files[0];
          try {
            if (!file) return;
            const text = await file.text();
            if (!text || !text.trim()) {
              alertImportant(t('import.emptyFile.title'), t('import.emptyFile.message'));
              return;
            }
            applyImportedJSON(text);
          } catch (err) {
            alertImportant(t('import.readError.title'), String(err?.message || err));
          } finally {
            try {
              document.body.removeChild(input);
            } catch {}
          }
        },
        { once: true }
      );

      document.body.appendChild(input);
      setTimeout(() => input.click(), 0);
    } catch (err) {
      alertImportant(t('import.openFailed.title'), String(err?.message || err));
    }
  }, [alertImportant, applyImportedJSON, navSetView, t]);

  const importJSONFromFile = useCallback(async () => {
    try {
      if (Platform.OS === 'web') {
        openWebJsonPicker();
        return;
      }

      if (!DocumentPicker || !FileSystem) {
        navSetView('import_text');
        return;
      }

      const res = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: ['application/json', 'text/json', 'text/plain'],
      });

      const fileUri = res?.assets?.[0]?.uri || res?.uri;
      if (fileUri) {
        const text = await FileSystem.readAsStringAsync(fileUri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        applyImportedJSON(text);
      }
    } catch (e) {
      alertImportant(t('import.json.failed.title'), String(e?.message || e));
    }
  }, [alertImportant, applyImportedJSON, navSetView, openWebJsonPicker, t]);

  const exportCSVTemplate = useCallback(
    async (type) => {
      const cols =
        type === 'figures' ? FIGURE_COLS : type === 'modelcars' ? MODEL_CAR_COLS : COMICS_COLS;
      const csv = cols.join(',');
      try {
        if (FileSystem && Sharing) {
          const fileUri = (FileSystem.documentDirectory || '') + `${type || 'comics'}-template.csv`;
          await FileSystem.writeAsStringAsync(fileUri, csv, {
            encoding: FileSystem.EncodingType.UTF8,
          });
          await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
        } else {
          openTextView(t('transfer.csvTemplate.title'), t('transfer.csvTemplate.help'), csv);
        }
      } catch (e) {
        alertImportant(t('export.csv.failed.title'), String(e?.message || e));
      }
    },
    [alertImportant, openTextView, t]
  );

  const exportComicsCSV = useCallback(async () => {
    try {
      const rows = ensureArray(collection).map((it) => {
        const base = { ...it };
        COMICS_COLS.forEach((k) => {
          if (!(k in base)) base[k] = '';
        });
        if (!Array.isArray(base.tags)) base.tags = Array.isArray(it.tags) ? it.tags : [];
        return base;
      });
      const csv = toCSV(rows, COMICS_COLS);
      if (FileSystem && Sharing) {
        const fileUri = (FileSystem.documentDirectory || '') + `comics-${Date.now()}.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        openTextView(t('transfer.exportText.title'), t('transfer.exportText.help'), csv);
      }
    } catch (e) {
      alertImportant(t('export.csv.failed.title'), String(e?.message || e));
    }
  }, [alertImportant, collection, openTextView, t]);

  const exportFiguresCSV = useCallback(async () => {
    try {
      const rows = ensureArray(figures).map((it) => {
        const base = { ...it };
        FIGURE_COLS.forEach((k) => {
          if (!(k in base)) base[k] = '';
        });
        if (!Array.isArray(base.tags)) base.tags = Array.isArray(it.tags) ? it.tags : [];
        return base;
      });
      const csv = toCSV(rows, FIGURE_COLS);
      if (FileSystem && Sharing) {
        const fileUri = (FileSystem.documentDirectory || '') + `figures-${Date.now()}.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        openTextView(t('transfer.exportText.title'), t('transfer.exportText.help'), csv);
      }
    } catch (e) {
      alertImportant(t('export.csv.failed.title'), String(e?.message || e));
    }
  }, [alertImportant, figures, openTextView, t]);

  const exportModelCarsCSV = useCallback(async () => {
    try {
      const rows = ensureArray(modelCars).map((it) => {
        const base = { ...it };
        MODEL_CAR_COLS.forEach((k) => {
          if (!(k in base)) base[k] = '';
        });
        if (!Array.isArray(base.tags)) base.tags = Array.isArray(it.tags) ? it.tags : [];
        return base;
      });
      const csv = toCSV(rows, MODEL_CAR_COLS);
      if (FileSystem && Sharing) {
        const fileUri = (FileSystem.documentDirectory || '') + `modelcars-${Date.now()}.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        openTextView(t('transfer.exportText.title'), t('transfer.exportText.help'), csv);
      }
    } catch (e) {
      alertImportant(t('export.csv.failed.title'), String(e?.message || e));
    }
  }, [alertImportant, modelCars, openTextView, t]);

  const importCSVFromFile = useCallback(
    async (type) => {
      try {
        if (!DocumentPicker || !FileSystem) {
          navSetView('import_text_csv');
          return;
        }
        const res = await DocumentPicker.getDocumentAsync({
          copyToCacheDirectory: true,
          multiple: false,
          type: ['text/csv', 'text/plain'],
        });
        const uri = res?.assets?.[0]?.uri || res?.uri;
        if (!uri) return;

        const text = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        const { objects: objs, report } = parseCsvImport(text, type);

        if (type === 'comics') {
          const mergedFromCSV = mergeAllByKey([...collection, ...objs], 'comics');
          setCollectionInStore(mergedFromCSV);
          setView('library');
        } else if (type === 'figures') {
          const mergedFromCSV = mergeAllByKey([...figures, ...objs], 'figures');
          setFiguresInStore(mergedFromCSV);
          setView('figures_home');
        } else {
          const mergedFromCSV = mergeAllByKey([...modelCars, ...objs], 'modelcars');
          setModelCarsInStore(mergedFromCSV);
          setView('modelcars_home');
        }

        const hasReport =
          report?.skipped > 0 || (report?.unknownHeaders && report.unknownHeaders.length);
        if (hasReport) {
          const reportText =
            `${t('import.csv.report.summary', { imported: report.imported, skipped: report.skipped })}\n\n` +
            (report.unknownHeaders?.length
              ? `${t('import.csv.report.unknownHeaders')}: ${report.unknownHeaders.join(', ')}\n\n`
              : '') +
            (report.errors?.length
              ? report.errors
                  .slice(0, 40)
                  .map((e) => `#${e.row}: ${e.reason}`)
                  .join('\n')
              : '');

          alertCritical(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length }),
            [
              {
                text: t('import.csv.report.open'),
                onPress: () =>
                  openTextView(
                    t('import.csv.report.title'),
                    t('import.csv.report.help'),
                    reportText
                  ),
              },
              { text: t('common.close') },
            ]
          );
        } else {
          alertInfo(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length })
          );
        }
      } catch (e) {
        alertImportant(t('import.csv.failed.title'), String(e?.message || e));
      }
    },
    [
      alertCritical,
      alertImportant,
      alertInfo,
      collection,
      figures,
      mergeAllByKey,
      modelCars,
      navSetView,
      openTextView,
      setCollectionInStore,
      setFiguresInStore,
      setModelCarsInStore,
      setView,
      t,
    ]
  );

  const importComicsCSVFromFile = useCallback(
    () => importCSVFromFile('comics'),
    [importCSVFromFile]
  );
  const importFiguresCSVFromFile = useCallback(
    () => importCSVFromFile('figures'),
    [importCSVFromFile]
  );
  const importModelCarsCSVFromFile = useCallback(
    () => importCSVFromFile('modelcars'),
    [importCSVFromFile]
  );

  const applyBatchCSV = useCallback(
    (csvText, type) => {
      try {
        const { objects: objs } = parseCsvImport(csvText, type);
        if (type === 'comics') {
          const bulkMerged = mergeAllByKey([...collection, ...objs], 'comics');
          setCollectionInStore(bulkMerged);
          alertInfo(
            t('import.csv.batch.comics.title'),
            t('import.csv.batch.addedCount', { count: objs.length })
          );
          setView('library');
        } else if (type === 'figures') {
          const bulkFiguresMerged = mergeAllByKey([...figures, ...objs], 'figures');
          setFiguresInStore(bulkFiguresMerged);
          alertInfo(
            t('import.csv.batch.figures.title'),
            t('import.csv.batch.addedCount', { count: objs.length })
          );
          setView('figures_home');
        } else {
          const bulkModelCarsMerged = mergeAllByKey([...modelCars, ...objs], 'modelcars');
          setModelCarsInStore(bulkModelCarsMerged);
          alertInfo(
            t('import.csv.batch.modelcars.title'),
            t('import.csv.batch.addedCount', { count: objs.length })
          );
          setView('modelcars_home');
        }
      } catch (e) {
        alertImportant(t('import.csv.batch.failed.title'), String(e?.message || e));
      }
    },
    [
      alertImportant,
      alertInfo,
      collection,
      figures,
      mergeAllByKey,
      modelCars,
      setCollectionInStore,
      setFiguresInStore,
      setModelCarsInStore,
      setView,
      t,
    ]
  );

  const api = useMemo(
    () => ({
      pasteBuf,
      setPasteBuf,
      textViewMeta,
      openTextView,
      resetTextView,
      exportJSON,
      importJSONFromFile,
      applyImportedJSON,
      exportCSVTemplate,
      exportComicsCSV,
      exportFiguresCSV,
      exportModelCarsCSV,
      importComicsCSVFromFile,
      importFiguresCSVFromFile,
      importModelCarsCSVFromFile,
      applyBatchCSV,
      openWebJsonPicker,
    }),
    [
      applyBatchCSV,
      applyImportedJSON,
      exportCSVTemplate,
      exportComicsCSV,
      exportFiguresCSV,
      exportJSON,
      exportModelCarsCSV,
      importComicsCSVFromFile,
      importFiguresCSVFromFile,
      importJSONFromFile,
      importModelCarsCSVFromFile,
      openTextView,
      openWebJsonPicker,
      pasteBuf,
      resetTextView,
      textViewMeta,
    ]
  );

  return api;
}

export default useRootImportExport;
