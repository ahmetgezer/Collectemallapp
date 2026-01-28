import React from 'react';
import { Text, View } from 'react-native';
import i18n from '../i18n';
import { slug } from '../utils/collectionHelpers';
import { groupBy } from '../utils/statsHelpers';

const styles = {
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
};

export default function PreviewDupes({
  collection = [],
  figures = [],
  manga = [],
  modelCars = [],
  theme,
}) {
  const mkKeyComic = (x) => `${slug(x.title || '')}|${String(x.issueNumber || '').trim()}`.trim();
  const mkKeyFigure = (x) => `${slug(x.name || '')}|${slug(x.brand || '')}`.trim();
  const mkKeyManga = (x) => `${slug(x.title || '')}|${String(x.volume || '').trim()}`.trim();
  const mkKeyModelCar = (x) =>
    `${slug(x.name || '')}|${slug(x.brand || '')}|${slug(x.line || '')}|${slug(x.series || '')}`.trim();

  const groupsC = groupBy(collection, mkKeyComic)
    .filter((g) => g.items.length > 1)
    .slice(0, 5);
  const groupsF = groupBy(figures, mkKeyFigure)
    .filter((g) => g.items.length > 1)
    .slice(0, 5);
  const groupsMn = groupBy(manga, mkKeyManga)
    .filter((g) => g.items.length > 1)
    .slice(0, 5);
  const groupsM = groupBy(modelCars, mkKeyModelCar)
    .filter((g) => g.items.length > 1)
    .slice(0, 5);

  const renderSection = (title, groups, keyPrefix) => (
    <View
      style={{
        backgroundColor: theme.card,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.line,
        padding: 12,
        marginBottom: 12,
      }}
    >
      <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 6 }}>{title}</Text>
      {groups.length === 0 ? (
        <Text style={{ color: theme.sub }}>{i18n.t('dedupe.preview.none')}</Text>
      ) : (
        groups.map((g) => (
          <View
            key={`${keyPrefix}-${g.key}`}
            style={[
              styles.rowCard,
              {
                backgroundColor: theme.bg,
                borderColor: theme.line,
                marginBottom: 8,
              },
            ]}
          >
            <Text style={{ color: theme.text, fontWeight: '700' }}>{g.key}</Text>
            <Text style={{ color: theme.sub }}>
              {i18n.t('dedupe.preview.records', { count: g.items.length })}
            </Text>
          </View>
        ))
      )}
    </View>
  );

  return (
    <View>
      {renderSection(i18n.t('dedupe.preview.first5.comics'), groupsC, 'c')}
      {renderSection(i18n.t('dedupe.preview.first5.figures'), groupsF, 'f')}
      {renderSection(i18n.t('dedupe.preview.first5.manga'), groupsMn, 'mn')}
      {renderSection(i18n.t('dedupe.preview.first5.modelcars'), groupsM, 'm')}
    </View>
  );
}
