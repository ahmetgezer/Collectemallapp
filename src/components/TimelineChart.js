import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { LineChart, Grid, YAxis, XAxis } from 'react-native-svg-charts';
import * as scale from 'd3-scale';

export default function TimelineChart({ data, theme }) {
  // data: [{ date: '2025-12-10', value: 120 }, ...]
  const chartData = data.map((d) => d.value);
  const dates = data.map((d) => d.date);

  return (
    <View style={{ height: 220, padding: 16, backgroundColor: theme.card, borderRadius: 12 }}>
      <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 8, color: theme.text }}>
        Koleksiyon Değer Zaman Çizelgesi
      </Text>
      <View style={{ flexDirection: 'row', height: 160 }}>
        <YAxis
          data={chartData}
          contentInset={{ top: 20, bottom: 20 }}
          svg={{ fontSize: 10, fill: theme.sub }}
        />
        <LineChart
          style={{ flex: 1, marginLeft: 8 }}
          data={chartData}
          svg={{ stroke: theme.primary, strokeWidth: 3 }}
          contentInset={{ top: 20, bottom: 20 }}
        >
          <Grid svg={{ stroke: theme.line, strokeDasharray: [4, 4] }} />
        </LineChart>
      </View>
      <XAxis
        style={{ marginHorizontal: -10, height: 20 }}
        data={dates}
        formatLabel={(value, index) => dates[index]?.slice(5)}
        contentInset={{ left: 30, right: 10 }}
        svg={{ fontSize: 10, fill: theme.sub }}
        scale={scale.scaleBand}
      />
    </View>
  );
}
