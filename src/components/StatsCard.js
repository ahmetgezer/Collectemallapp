/* eslint-disable no-unused-vars */
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { buildRatesMatrix, costInCurrency, fmtMoney, valueInCurrency } from '../utils/currency';
import { ensureArray } from '../utils/helpers';

import Cover from './Cover';
import KV from './KV';
import ProgressBar from './ProgressBar';
import StatTile from './StatTile';
import ValuePill from './ValuePill';

export default function StatsCard({
  title,
  list = [],
  favorites = [],
  theme,
  fx,
  displayCcy = 'TRY',
  mode = 'comics',
}) {
  const { t } = useTranslation();
  const items = ensureArray(list);
  const fxMatrix = React.useMemo(() => buildRatesMatrix(fx), [fx]);
  const [comicDistType, setComicDistType] = React.useState('publisher');
  // sayılar
  const total = items.length;
  const favCount = items.filter((it) => favorites.includes(it.id || it.isbn)).length;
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

  // en değerli ilk 3
  const top3 = [...items]
    .sort(
      (a, b) => valueInCurrency(b, displayCcy, fxMatrix) - valueInCurrency(a, displayCcy, fxMatrix)
    )
    .slice(0, 3);

  return (
    <ScrollView
      style={{ flex: 1, padding: 16, backgroundColor: theme.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      <View
        style={{
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card,
          borderRadius: 16,
          padding: 14,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        }}
      >
        {/* Başlık */}
        <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 2 }}>
          {title}
        </Text>
        <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 10 }}>
          {t('stats.card.subtitle', { ccy: displayCcy })}
        </Text>

        {/* 2x2 metrik grid */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StatTile
            theme={theme}
            label={t('stats.card.totalItems')}
            value={String(total)}
            icon={{ name: 'layers', color: theme.primary }}
          />
          <StatTile
            theme={theme}
            label={t('stats.card.favoriteRatio')}
            value={`${favPct}%`}
            icon={{ name: 'heart', color: theme.danger }}
            renderExtra={() => <ProgressBar theme={theme} percent={favPct} />}
          />
        </View>

        <View style={{ height: 8 }} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StatTile
            theme={theme}
            label={t('stats.card.totalUsd')}
            value={fmtMoney(totalUSD, 'USD')}
            icon={{ name: 'dollar-sign', color: theme.success }}
          />
          <StatTile
            theme={theme}
            label={t('stats.card.totalTry')}
            value={fmtMoney(totalTRY, 'TRY')}
            icon={{ name: 'credit-card', color: theme.primary }}
          />
        </View>

        {/* Değer / Maliyet / P&L */}
        <View
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 12,
            backgroundColor: theme.chip,
            borderWidth: 1,
            borderColor: theme.line,
          }}
        >
          <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800', marginBottom: 6 }}>
            {t('stats.portfolioSummary')} ({displayCcy})
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <KV k={t('stats.kv.totalValue')} v={fmtMoney(totalValDisp, displayCcy)} theme={theme} />
            <KV k={t('stats.kv.cost')} v={fmtMoney(totalCostDisp, displayCcy)} theme={theme} />
            <KV
              k={t('stats.kv.pnl')}
              v={fmtMoney(pnlDisp, displayCcy)}
              theme={{ ...theme, text: pnlDisp >= 0 ? theme.success : theme.danger }}
            />
          </View>
        </View>

        {/* En değerli 3 */}
        {!!top3.length && (
          <>
            <View style={{ height: 12 }} />
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800', marginBottom: 6 }}>
              {t('stats.topValuable3')}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {top3.map((it) => {
                const key = it.id || it.isbn;
                const val = valueInCurrency(it, displayCcy, fxMatrix);
                return (
                  <View
                    key={String(key)}
                    style={{
                      flex: 1,
                      borderWidth: 1,
                      borderColor: theme.line,
                      backgroundColor: theme.card,
                      borderRadius: 12,
                      padding: 8,
                      alignItems: 'stretch',
                    }}
                  >
                    <Cover
                      uri={it.image}
                      title={mode === 'comics' ? it.title : it.name}
                      theme={theme}
                      ratio={mode === 'comics' ? 2 / 3 : 1}
                      rounded={10}
                    />
                    <Text
                      style={{ color: theme.text, fontSize: 12, fontWeight: '700', marginTop: 6 }}
                      numberOfLines={2}
                    >
                      {mode === 'comics'
                        ? it.title || `(${t('common.noTitle')})`
                        : it.name || `(${t('common.unnamed')})`}
                    </Text>
                    <Text style={{ color: theme.sub, fontSize: 11 }} numberOfLines={1}>
                      {mode === 'comics' ? it.seriesName || '-' : it.brand || '-'}
                    </Text>
                    <View style={{ marginTop: 6 }}>
                      <ValuePill amount={val} ccy={displayCcy} theme={theme} />
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}
