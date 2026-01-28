/* eslint-disable no-unused-vars */
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ensureArray } from '../../utils/collectionHelpers';
import { buildRatesMatrix, costInCurrency, fmtMoney, valueInCurrency } from '../../utils/currency';
import Cover from '../Cover';
import { KV } from '../FormComponents';

function SelectInput({ label, value, onChange, options = [], placeholder, theme }) {
  const [open, setOpen] = React.useState(false);
  const normalized = options.map((opt) =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  );
  const selectedLabel = normalized.find((o) => o.value === value)?.label;

  return (
    <View>
      {label && <Text style={{ color: theme.text, marginBottom: 4, fontSize: 13 }}>{label}</Text>}
      <Pressable
        onPress={() => setOpen(!open)}
        style={{
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card,
          borderRadius: 8,
          paddingVertical: 10,
          paddingHorizontal: 12,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{ color: value ? theme.text : theme.sub, fontSize: 14 }}>
          {selectedLabel || placeholder}
        </Text>
        <Text style={{ color: theme.sub }}>{open ? '^' : 'v'}</Text>
      </Pressable>
      {open && (
        <View
          style={{
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            borderRadius: 8,
            marginTop: 4,
            maxHeight: 200,
          }}
        >
          <ScrollView>
            {normalized.map((opt) => (
              <Pressable
                key={String(opt.value)}
                onPress={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: theme.line,
                }}
              >
                <Text style={{ color: theme.text, fontSize: 14 }}>{opt.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

export default function StatsModelCars({
  list = [],
  favorites = [],
  theme,
  fx,
  displayCcy = 'TRY',
}) {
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

  const firstItemDate = items.length
    ? new Date(Math.min(...items.map((i) => new Date(i.createdAt || Date.now()))))
    : null;
  const avgValue = total > 0 ? totalVal / total : 0;
  const growthPct = totalCost > 0 ? ((totalVal - totalCost) / totalCost) * 100 : 0;

  const distOptions = React.useMemo(
    () => [
      { label: t('stats.distribution.brand'), value: 'brand' },
      { label: t('stats.distribution.scale'), value: 'scale' },
      { label: t('stats.distribution.material'), value: 'material' },
      { label: t('stats.distribution.category'), value: 'category' },
      { label: t('stats.distribution.year'), value: 'year' },
    ],
    [t, i18n.language]
  );
  const [distField, setDistField] = React.useState('brand');
  const grouped = React.useMemo(() => {
    const counts = {};
    items.forEach((it) => {
      const key = it[distField] || unspecifiedLabel;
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
    .filter((it) => it.purchaseTRY && it.valueTRY)
    .map((it) => ({
      ...it,
      profit: it.valueTRY - it.purchaseTRY,
      pct: ((it.valueTRY - it.purchaseTRY) / it.purchaseTRY) * 100,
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
                        aspectRatio: 3 / 2,
                        borderRadius: 8,
                        overflow: 'hidden',
                      }}
                    >
                      <Cover uri={it.image} title={it.name} theme={theme} />
                    </View>
                    <Text
                      numberOfLines={2}
                      style={{ color: theme.text, fontSize: 10, marginTop: 4 }}
                    >
                      {it.name}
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
              const barWidth = `${(it.profit / maxProfit) * 100}%`;
              const isProfit = it.profit >= 0;
              return (
                <View
                  key={i}
                  style={{
                    marginVertical: 4,
                    borderWidth: 1,
                    borderColor: theme.line,
                    backgroundColor: theme.card,
                    borderRadius: 8,
                    padding: 8,
                  }}
                >
                  <Text
                    style={{ color: theme.text, fontSize: 12, fontWeight: '700' }}
                    numberOfLines={1}
                  >
                    {it.name || `(${t('common.unnamed')})`}
                  </Text>
                  <View style={{ height: 6 }} />
                  <View
                    style={{
                      height: 6,
                      backgroundColor: theme.line,
                      borderRadius: 4,
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{
                        width: barWidth,
                        backgroundColor: isProfit ? theme.success : theme.danger,
                        height: '100%',
                      }}
                    />
                  </View>
                  <Text
                    style={{
                      color: isProfit ? theme.success : theme.danger,
                      fontSize: 11,
                      marginTop: 4,
                    }}
                  >
                    {fmtMoney(it.profit, 'TRY')} ({it.pct.toFixed(1)}%)
                  </Text>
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
          value={distField}
          onChange={setDistField}
          options={distOptions}
          placeholder={t('common.selectCategory')}
          theme={theme}
        />
        <View style={{ height: 12 }} />
        <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 8 }}>
          {t('stats.distribution.top10Summary', { count: totalCount })}
        </Text>
        {sorted.map(([name, count], i) => {
          const pct = totalCount ? ((count / totalCount) * 100).toFixed(1) : 0;
          return (
            <View
              key={name + i}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 6,
                borderBottomWidth: 1,
                borderBottomColor: theme.line,
              }}
            >
              <Text style={{ color: theme.text, flex: 1, fontSize: 12 }} numberOfLines={1}>
                {name}
              </Text>
              <View
                style={{
                  width: 120,
                  height: 6,
                  backgroundColor: theme.line,
                  borderRadius: 4,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: pct + '%',
                    height: '100%',
                    backgroundColor: theme.primary,
                  }}
                />
              </View>
              <View style={{ width: 50, alignItems: 'flex-end' }}>
                <Text style={{ color: theme.text, fontSize: 12 }}>{count}</Text>
                <Text style={{ color: theme.sub, fontSize: 10 }}>{pct}%</Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
