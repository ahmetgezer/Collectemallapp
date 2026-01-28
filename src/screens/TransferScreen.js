import React from 'react';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { alertCritical, alertImportant, alertInfo } from '../utils/alertStrategy';
import { parseCsvImport } from '../utils/csvUtils';

const styles = {
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    height: 120,
    textAlignVertical: 'top',
  },
};

export default function TransferScreen({
  mode,
  theme,
  onBack,
  Button,
  drive,
  driveBackupNow,
  driveRestoreFromDrive,
  textViewMeta,
  pasteBuf,
  setPasteBuf,
  resetTextView,
  applyImportedJSON,
  collectionType,
  FIGURE_COLS,
  MODEL_CAR_COLS,
  COMICS_COLS,
  collection,
  figures,
  modelCars,
  mergeAllByKey,
  setCollectionInStore,
  setFiguresInStore,
  setModelCarsInStore,
  openTextView,
}) {
  const { t } = useTranslation();

  if (mode === 'export_import') {
    return (
      <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <Pressable
            onPress={onBack}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              paddingVertical: 6,
              paddingHorizontal: 6,
            })}
          >
            <Feather name="arrow-left" size={18} color={theme.text} />
          </Pressable>
          <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>
            {t('menu.data.title', 'Veri')}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 12,
          }}
        >
          <Text style={{ color: theme.sub, marginBottom: 10 }}>
            {drive?.connected ? t('menu.drive.helpConnected') : t('menu.drive.help')}
          </Text>
          <Button
            title={drive?.connected ? t('menu.drive.connected') : t('menu.drive.connect')}
            onPress={drive?.connected ? drive?.disconnect : drive?.connect}
            disabled={drive?.busy}
          />
          <View style={{ height: 10 }} />
          <Button
            title={t('menu.drive.backup')}
            onPress={driveBackupNow}
            disabled={!drive?.connected || drive?.busy}
          />
          <View style={{ height: 8 }} />
          <Button
            title={t('menu.drive.restore')}
            onPress={driveRestoreFromDrive}
            disabled={!drive?.connected || drive?.busy}
          />
        </View>
      </ScrollView>
    );
  }

  if (mode === 'export_text') {
    return (
      <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          {textViewMeta?.title || t('transfer.exportText.title')}
        </Text>
        <Text style={{ color: theme.sub, marginBottom: 8 }}>
          {textViewMeta?.help || t('transfer.exportText.help')}
        </Text>
        <TextInput
          multiline
          value={pasteBuf}
          onChangeText={setPasteBuf}
          style={[styles.textarea, { color: theme.text, borderColor: theme.line }]}
        />
        <Button
          title={t('common.done')}
          onPress={() => {
            resetTextView();
            onBack();
          }}
        />
      </ScrollView>
    );
  }

  if (mode === 'import_text') {
    return (
      <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          {t('transfer.importJsonPaste.title')}
        </Text>
        <TextInput
          multiline
          value={pasteBuf}
          onChangeText={setPasteBuf}
          style={[
            styles.textarea,
            {
              color: theme.text,
              borderColor: theme.line,
              backgroundColor: theme.card,
            },
          ]}
          placeholder='{"collection":[...], "figures":[...]}'
          placeholderTextColor={theme.sub}
        />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <Button
            title={t('common.cancel')}
            color={theme.text}
            textColor={theme.bg}
            onPress={() => {
              setPasteBuf('');
              onBack();
            }}
          />
          <Button title={t('transfer.import')} onPress={() => applyImportedJSON(pasteBuf)} />
        </View>
      </ScrollView>
    );
  }

  if (mode === 'import_text_csv') {
    const type =
      collectionType === 'figures'
        ? 'figures'
        : collectionType === 'modelcars'
          ? 'modelcars'
          : 'comics';
    const cols =
      collectionType === 'figures'
        ? FIGURE_COLS
        : collectionType === 'modelcars'
          ? MODEL_CAR_COLS
          : COMICS_COLS;

    return (
      <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          {t('transfer.importCsvPaste.title')}
        </Text>
        <Text style={{ color: theme.sub, marginBottom: 8, fontSize: 12 }}>
          {t('transfer.importCsvPaste.columns')}: {cols.join(', ')}
        </Text>
        <TextInput
          multiline
          value={pasteBuf}
          onChangeText={setPasteBuf}
          style={[
            styles.textarea,
            {
              color: theme.text,
              borderColor: theme.line,
              backgroundColor: theme.card,
            },
          ]}
          placeholder={
            collectionType === 'figures'
              ? 'id,name,brand,...'
              : collectionType === 'modelcars'
                ? 'id,name,brand,...'
                : 'id,title,seriesName,...'
          }
          placeholderTextColor={theme.sub}
        />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          <Button
            title={t('common.cancel')}
            color={theme.text}
            textColor={theme.bg}
            onPress={() => {
              setPasteBuf('');
              onBack();
            }}
          />
          <Button
            title={t('transfer.import')}
            onPress={() => {
              try {
                const { objects: objs, report } = parseCsvImport(pasteBuf, type);

                if (type === 'comics') {
                  const pasteMerged = mergeAllByKey([...(collection || []), ...objs], 'comics');
                  setCollectionInStore(pasteMerged);
                } else if (type === 'figures') {
                  const pasteMerged = mergeAllByKey([...(figures || []), ...objs], 'figures');
                  setFiguresInStore(pasteMerged);
                } else {
                  const pasteMerged = mergeAllByKey([...(modelCars || []), ...objs], 'modelcars');
                  setModelCarsInStore(pasteMerged);
                }

                if (
                  report?.skipped > 0 ||
                  (report?.unknownHeaders && report.unknownHeaders.length)
                ) {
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
                    t('transfer.importCsvPaste.doneTitle'),
                    t('transfer.importCsvPaste.doneMessage', { count: objs.length }),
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
                    t('transfer.importCsvPaste.doneTitle'),
                    t('transfer.importCsvPaste.doneMessage', { count: objs.length })
                  );
                }

                setPasteBuf('');
                onBack();
              } catch (e) {
                alertImportant(t('transfer.importCsvPaste.errorTitle'), String(e?.message || e));
              }
            }}
          />
        </View>
      </ScrollView>
    );
  }

  return null;
}
