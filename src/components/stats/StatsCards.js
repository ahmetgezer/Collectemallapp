/* eslint-disable no-unused-vars */
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ensureArray } from '../../utils/collectionHelpers';
import { buildRatesMatrix, costInCurrency, fmtMoney, valueInCurrency } from '../../utils/currency';
import Cover from '../Cover';
import { KV } from '../FormComponents';
import SelectInput from '../SelectInput';

export default function StatsCards({ list = [], favorites = [], theme, fx, displayCcy = 'TRY' }) {
  const { t, i18n } = useTranslation();
  const items = ensureArray(list);
  const fxMatrix = React.useMemo(() => buildRatesMatrix(fx), [fx]);
  const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
  const unspecifiedLabel = t('common.unspecified');

  const total = items.length;
  const favCount = items.filter((it) => favorites.includes(it.id)).length;
  const favPct = total ? ((favCount / total) * 100).toFixed(1) : 0;

  const totalCost = items.reduce((a, it) => a + (costInCurrency(it, displayCcy, fxMatrix) || 0), 0);
  const totalVal = items.reduce((a, it) => a + (valueInCurrency(it, displayCcy, fxMatrix) || 0), 0);
  const pnl = totalVal - totalCost;
  const nowMs = Date.now();
  const last30Ms = 30 * 24 * 60 * 60 * 1000;
  const last30Count = items.filter((it) => {
    const raw = it.createdAt || it.updatedAt || null;
    const ts = raw ? new Date(raw).getTime() : 0;
    return ts && nowMs - ts <= last30Ms;
  }).length;

  const distOptions = React.useMemo(
    () => [
      { label: t('cardForm.fields.game', { defaultValue: 'Game' }), value: 'game' },
      { label: t('cardForm.fields.setName', { defaultValue: 'Set' }), value: 'setName' },
      { label: t('cardForm.fields.setCode', { defaultValue: 'Set Code' }), value: 'setCode' },
      { label: t('cardForm.fields.rarity', { defaultValue: 'Rarity' }), value: 'rarity' },
      { label: t('cardForm.fields.condition', { defaultValue: 'Condition' }), value: 'condition' },
      { label: t('cardForm.fields.graded', { defaultValue: 'Graded' }), value: 'graded' },
      { label: t('cardForm.fields.purchaseType', { defaultValue: 'Where bought' }), value: 'purchaseType' },
      { label: t('stats.distribution.year'), value: 'year' },
    ],
    [t, i18n.language]
  );

  const [distField, setDistField] = React.useState('game');
  const grouped = React.useMemo(() => {
    const counts = {};
    items.forEach((it) => {
      const key = it?.[distField] || unspecifiedLabel;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [distField, items, unspecifiedLabel]);

  const totalCount = Object.values(grouped).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(grouped)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const top10 = [...items]
    .sort(
      (a, b) => valueInCurrency(b, displayCcy, fxMatrix) - valueInCurrency(a, displayCcy, fxMatrix)
    )
    .slice(0, 10);

  const profitable = [...items]
    .filter((it) => Number(it.purchaseTRY || 0) > 0 && Number(it.valueTRY || 0) > 0)
    .map((it) => ({
      ...it,
      profit: Number(it.valueTRY || 0) - Number(it.purchaseTRY || 0),
      pct:
        Number(it.purchaseTRY || 0) > 0
          ? ((Number(it.valueTRY || 0) - Number(it.purchaseTRY || 0)) / Number(it.purchaseTRY || 0)) *
            100
          : 0,
    }))
    .sort((a, b) => b.profit - a.profit)
    .slice(0, 5);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      <View style={{ padding: 16 }}>
        <View
          style={{
            borderRadius: 16,
            backgroundColor: theme.card,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 14,
            marginBottom: 12,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 8 }}>
            {t('stats.quickSummary.title')}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                borderRadius: 12,
                padding: 10,
              }}
            >
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('stats.kv.totalValue')}</Text>
              <Text style={{ color: theme.text, fontWeight: '700', marginTop: 4 }}>
                {fmtMoney(totalVal, displayCcy)}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                borderRadius: 12,
                padding: 10,
              }}
            >
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('stats.kv.cost')}</Text>
              <Text style={{ color: theme.text, fontWeight: '700', marginTop: 4 }}>
                {fmtMoney(totalCost, displayCcy)}
              </Text>
            </View>
          </View>
          <View style={{ height: 8 }} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                borderRadius: 12,
                padding: 10,
              }}
            >
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('stats.kv.pnl')}</Text>
              <Text
                style={{
                  color: pnl >= 0 ? theme.success : theme.danger,
                  fontWeight: '700',
                  marginTop: 4,
                }}
              >
                {fmtMoney(pnl, displayCcy)}
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                borderRadius: 12,
                padding: 10,
              }}
            >
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('stats.card.totalItems')}</Text>
              <Text style={{ color: theme.text, fontWeight: '700', marginTop: 4 }}>
                {String(total)}
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{
            borderRadius: 16,
            backgroundColor: theme.card,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 14,
            marginBottom: 16,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 8 }}>
            {t('stats.quickSummary.trendsTitle')}
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <KV k={t('stats.quickSummary.last30')} v={String(last30Count)} theme={theme} />
            <KV k={t('stats.card.favoriteRatio')} v={`${favPct}%`} theme={theme} />
          </View>
        </View>

        {!!top10.length && (
          <>
            <Text style={{ color: theme.text, fontWeight: '700', marginTop: 20 }}>
              {t('stats.topValuable10')}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
              {top10.map((it, i) => {
                const val = valueInCurrency(it, displayCcy, fxMatrix);
                const purchase = Number(it.purchaseTRY || 0);
                const pct = purchase > 0 ? ((val - purchase) / purchase) * 100 : null;
                const name = String(it.cardName || it.name || '').trim() || `(${t('common.unnamed')})`;
                return (
                  <View
                    key={i}
                    style={{
                      width: 90,
                      marginRight: 10,
                      borderWidth: 1,
                      borderColor: theme.line,
                      backgroundColor: theme.card,
                      borderRadius: 10,
                      padding: 6,
                      alignItems: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 70,
                        aspectRatio: 2 / 3,
                        borderRadius: 8,
                        overflow: 'hidden',
                      }}
                    >
                      <Cover uri={it.image} title={name} theme={theme} />
                    </View>
                    <Text
                      numberOfLines={2}
                      style={{ color: theme.text, fontSize: 10, marginTop: 4 }}
                    >
                      {name}
                    </Text>
                    {!!purchase && (
                      <Text
                        style={{
                          color: theme.sub,
                          fontSize: 9,
                          textDecorationLine: 'line-through',
                        }}
                      >
                        {fmtMoney(purchase, 'TRY')}
                      </Text>
                    )}
                    {pct !== null ? (
                      <Text
                        style={{
                          color: pct >= 0 ? theme.success : theme.danger,
                          fontSize: 10,
                          fontWeight: '700',
                        }}
                      >
                        {`${pct.toFixed(1)}%`}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </ScrollView>
          </>
        )}

        {!!profitable.length && (
          <>
            <Text style={{ color: theme.text, fontWeight: '700', marginTop: 20 }}>
              {t('stats.mostProfitableBuys')}
            </Text>
            {profitable.map((it, i, arr) => {
              const maxProfit = Math.max(...arr.map((x) => x.profit));
              const barWidth = `${maxProfit > 0 ? (it.profit / maxProfit) * 100 : 0}%`;
              const isProfit = it.profit >= 0;
              const name = String(it.cardName || it.name || '').trim() || `(${t('common.unnamed')})`;
              return (
                <View
                  key={i}
                  style={{
                    marginVertical: 4,
                    borderWidth: 1,
                    borderColor: theme.line,
                    borderRadius: 8,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: barWidth,
                      backgroundColor: isProfit ? theme.success + '33' : theme.danger + '33',
                      height: 26,
                      position: 'absolute',
                    }}
                  />
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingHorizontal: 10,
                      height: 26,
                    }}
                  >
                    <Text style={{ color: theme.text, fontSize: 12, flex: 1 }} numberOfLines={1}>
                      {name}
                    </Text>
                    <Text style={{ color: isProfit ? theme.success : theme.danger, fontSize: 12 }}>
                      {fmtMoney(it.profit, 'TRY')} ({it.pct.toFixed(1)}%)
                    </Text>
                  </View>
                </View>
              );
            })}
          </>
        )}
      </View>

      <View style={{ padding: 16, paddingTop: 0 }}>
        <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 8 }}>
          {t('stats.distribution.title')}
        </Text>
        <SelectInput
          label=""
          value={distField}
          onChange={setDistField}
          options={distOptions}
          placeholder={t('common.selectCategory')}
          theme={theme}
        />
        <View style={{ marginTop: 10 }}>
          {sorted.map(([name, count], i) => {
            const pct = totalCount ? ((count / totalCount) * 100).toFixed(1) : 0;
            return (
              <View
                key={i}
                style={{
                  marginVertical: 4,
                  backgroundColor: theme.bg,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: theme.line,
                }}
              >
                <View
                  style={{
                    width: `${pct}%`,
                    backgroundColor: ['#93C5FD', '#A5B4FC', '#F9A8D4', '#FDE68A', '#FDBA74'][i % 5],
                    height: 26,
                    position: 'absolute',
                    borderRadius: 8,
                  }}
                />
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    paddingHorizontal: 10,
                    height: 26,
                  }}
                >
                  <Text style={{ color: theme.text, fontSize: 12 }}>{name}</Text>
                  <Text style={{ color: theme.text, fontSize: 12 }}>{pct}%</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
