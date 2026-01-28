// src/components/FigureQuickFilters.js
/* eslint-disable no-unused-vars */
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Chip from './Chip';
import { ensureArray } from '../utils/helpers';

export default function FigureQuickFilters({
  list = [],
  brand,
  setBrand,
  scale,
  setScale,
  material,
  setMaterial,
  theme,
  max = 8,
}) {
  const { t } = useTranslation();

  const countTop = (key) => {
    const counts = new Map();
    for (const item of ensureArray(list)) {
      const value = String(item?.[key] || '').trim();
      if (!value) continue;
      counts.set(value, (counts.get(value) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, max);
  };

  const brands = countTop('brand');
  const materials = countTop('material');
  const scales = countTop('scale');

  const Row = ({ label, items, value, onChange }) => {
    if (!items.length) return null;
    return (
      <View style={{ marginBottom: 8 }}>
        <Text style={{ color: theme.sub, marginBottom: 6 }}>{label}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          <Chip theme={theme} active={!value} onPress={() => onChange('')}>
            {t('search.fields.common.all')}
          </Chip>
          {items.map(([name, count]) => (
            <Chip key={name} theme={theme} active={value === name} onPress={() => onChange(name)}>
              {name} {count > 1 ? `(${count})` : ''}
            </Chip>
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={{ paddingHorizontal: 16 }}>
      <Row label={t('filters.brand')} items={brands} value={brand} onChange={setBrand} />
      <Row
        label={t('filters.material')}
        items={materials}
        value={material}
        onChange={setMaterial}
      />
      {typeof setScale === 'function' && (
        <Row label={t('filters.scale')} items={scales} value={scale} onChange={setScale} />
      )}
    </View>
  );
}
