// src/components/ValueTrendChart.js
import React from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { VictoryLine, VictoryChart, VictoryAxis, VictoryTheme } from 'victory-native';

export default function ValueTrendChart({ valueHistory = [], theme }) {
  const { t } = useTranslation();
  if (!Array.isArray(valueHistory) || valueHistory.length === 0) {
    return (
      <View style={{ alignItems: 'center', padding: 16 }}>
        <Text style={{ color: theme?.sub || '#888' }}>{t('stats.noHistory')}</Text>
      </View>
    );
  }

  // Tarihe göre sırala
  const sorted = [...valueHistory].sort((a, b) => new Date(a.date) - new Date(b.date));
  const data = sorted.map((pt) => ({ x: new Date(pt.date), y: pt.value }));

  return (
    <View style={{ padding: 8 }}>
      <Text style={{ color: theme?.text || '#222', fontWeight: '700', marginBottom: 8 }}>
        {t('stats.valueTrend.title')}
      </Text>
      <VictoryChart
        theme={VictoryTheme.material}
        height={220}
        padding={{ top: 20, bottom: 40, left: 50, right: 20 }}
        scale={{ x: 'time' }}
      >
        <VictoryAxis
          tickFormat={(t) => `${t.getDate()}.${t.getMonth() + 1}`}
          style={{ tickLabels: { fontSize: 10, fill: theme?.sub || '#888' } }}
        />
        <VictoryAxis
          dependentAxis
          tickFormat={(v) => `${v}₺`}
          style={{ tickLabels: { fontSize: 10, fill: theme?.sub || '#888' } }}
        />
        <VictoryLine
          data={data}
          style={{ data: { stroke: theme?.primary || '#1976d2', strokeWidth: 2 } }}
        />
      </VictoryChart>
    </View>
  );
}
