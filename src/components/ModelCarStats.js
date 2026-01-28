// src/components/ModelCarStats.js
import { useMemo, useState } from 'react';
import { Dimensions, Pressable, ScrollView, Text, View } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useTranslation } from 'react-i18next';
import { buildRatesMatrix, costInCurrency, fmtMoney, valueInCurrency } from '../utils/currency';
import { ensureArray } from '../utils/helpers';
import KV from './KV';

const screenWidth = Dimensions.get('window').width - 32;

export default function ModelCarStats({
  theme,
  modelCars = [],
  favorites = [],
  fx,
  displayCcy = 'TRY',
}) {
  const { t } = useTranslation();
  const items = ensureArray(modelCars);

  const fxMatrix = useMemo(() => buildRatesMatrix(fx), [fx]);
  const [tab, setTab] = useState('overview');

  // --------------------------
  // Sayılar
  // --------------------------
  const total = items.length;
  const favCount = items.filter((it) => favorites.includes(it.id)).length;
  const favPct = total ? Math.round((favCount / total) * 1000) / 10 : 0;

  const sumCcy = (ccy) =>
    items.reduce((acc, it) => acc + (Number(valueInCurrency(it, ccy, fxMatrix)) || 0), 0);

  const totalTRY = sumCcy('TRY');
  const totalUSD = sumCcy('USD');

  const totalCostDisp = items.reduce(
    (a, it) => a + (Number(costInCurrency(it, displayCcy, fxMatrix)) || 0),
    0
  );

  const totalValDisp = items.reduce(
    (a, it) => a + (Number(valueInCurrency(it, displayCcy, fxMatrix)) || 0),
    0
  );

  const pnlDisp = totalValDisp - totalCostDisp;

  // Ortalama değer
  const avgValueDisp = total ? (totalValDisp / total).toFixed(2) : 0;

  // Toplam değer artışı %
  const growthPct = totalCostDisp
    ? Math.round(((totalValDisp - totalCostDisp) / totalCostDisp) * 1000) / 10
    : 0;

  // -------------------------
  // Güvenli GroupBy
  // -------------------------
  const safeGroupBy = (key) => {
    if (!items.length) return [];

    const map = {};
    items.forEach((it) => {
      let v = it[key];
      if (!v) v = t('common.unknown');
      map[v] = (map[v] || 0) + 1;
    });

    const palette = [
      '#377DFF',
      '#FF6B6B',
      '#FFD93D',
      '#6BCB77',
      '#4D96FF',
      '#9D4EDD',
      '#FF8E3C',
      '#00C49A',
      '#845EC2',
    ];

    return Object.entries(map).map(([name, value], i) => ({
      name,
      population: value,
      color: palette[i % palette.length],
      legendFontColor: theme.text,
      legendFontSize: 12,
    }));
  };

  const brandDist = safeGroupBy('brand');
  const scaleDist = safeGroupBy('scale');
  const yearDist = safeGroupBy('year');

  // -------------------------
  // UI
  // -------------------------
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* TAB BAR */}
      <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: theme.line }}>
        <Pressable
          onPress={() => setTab('overview')}
          style={{
            flex: 1,
            padding: 12,
            alignItems: 'center',
            borderBottomWidth: 3,
            borderColor: tab === 'overview' ? theme.primary : 'transparent',
          }}
        >
          <Text
            style={{ color: tab === 'overview' ? theme.primary : theme.text, fontWeight: '800' }}
          >
            {t('stats.tabs.overview')}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setTab('dist')}
          style={{
            flex: 1,
            padding: 12,
            alignItems: 'center',
            borderBottomWidth: 3,
            borderColor: tab === 'dist' ? theme.primary : 'transparent',
          }}
        >
          <Text style={{ color: tab === 'dist' ? theme.primary : theme.text, fontWeight: '800' }}>
            {t('stats.tabs.distribution')}
          </Text>
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {/* ---------------- GENEL BAKIŞ ---------------- */}
        {tab === 'overview' && (
          <>
            {/* {t("stats.storyTitle")} */}
            <View
              style={{
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.line,
                borderRadius: 16,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
                {t('stats.storyTitle')}
              </Text>

              <Text style={{ color: theme.sub, marginTop: 6 }}>
                {t('stats.totalCount.modelCars', { count: total })}
              </Text>

              <Text style={{ color: theme.sub, marginTop: 4 }}>
                {t('stats.avgValue')} {fmtMoney(avgValueDisp, displayCcy)}
              </Text>

              <Text
                style={{
                  color: growthPct >= 0 ? theme.success : theme.danger,
                  marginTop: 6,
                  fontWeight: '700',
                }}
              >
                {t('stats.totalValueGrowth')} {growthPct}%
              </Text>
            </View>

            <View
              style={{
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.line,
                borderRadius: 16,
                padding: 16,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
                {t('stats.portfolioSummary')}
              </Text>

              <KV
                k={t('stats.kv.totalValue')}
                v={fmtMoney(totalValDisp, displayCcy)}
                theme={theme}
              />
              <KV k={t('stats.kv.cost')} v={fmtMoney(totalCostDisp, displayCcy)} theme={theme} />
              <KV
                k={t('stats.kv.pnl')}
                v={fmtMoney(pnlDisp, displayCcy)}
                theme={{ ...theme, text: pnlDisp >= 0 ? theme.success : theme.danger }}
              />
            </View>
          </>
        )}

        {/* ---------------- DAĞILIM ---------------- */}
        {tab === 'dist' && (
          <>
            {/* Marka */}
            <View
              style={{
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.line,
                borderRadius: 16,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 12 }}>
                {t('stats.distribution.brandTitle')}
              </Text>

              {brandDist.length ? (
                <PieChart
                  data={brandDist}
                  width={screenWidth}
                  height={220}
                  accessor="population"
                  backgroundColor="transparent"
                />
              ) : (
                <Text style={{ color: theme.sub }}>{t('stats.noData')}</Text>
              )}
            </View>

            {/* Ölçek */}
            <View
              style={{
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.line,
                borderRadius: 16,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 12 }}>
                {t('stats.distribution.scaleTitle')}
              </Text>

              {scaleDist.length ? (
                <PieChart
                  data={scaleDist}
                  width={screenWidth}
                  height={220}
                  accessor="population"
                  backgroundColor="transparent"
                />
              ) : (
                <Text style={{ color: theme.sub }}>{t('stats.noData')}</Text>
              )}
            </View>

            {/* Üretim Yılı */}
            <View
              style={{
                backgroundColor: theme.card,
                borderWidth: 1,
                borderColor: theme.line,
                borderRadius: 16,
                padding: 16,
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 12 }}>
                {t('stats.distribution.yearTitle')}
              </Text>

              {yearDist.length ? (
                <PieChart
                  data={yearDist}
                  width={screenWidth}
                  height={220}
                  accessor="population"
                  backgroundColor="transparent"
                />
              ) : (
                <Text style={{ color: theme.sub }}>{t('stats.noData')}</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}
