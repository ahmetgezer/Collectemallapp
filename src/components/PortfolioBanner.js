/* eslint-disable no-unused-vars */
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ensureArray } from '../utils/helpers';
import { fmtMoney, buildRatesMatrix, valueInCurrency, costInCurrency } from '../utils/currency';

function withHexAlpha(color, alphaHex) {
  if (typeof color !== 'string') return color;
  const c = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(c)) return `${c}${alphaHex}`;
  if (/^#[0-9a-fA-F]{8}$/.test(c)) return `${c.slice(0, 7)}${alphaHex}`;
  return color;
}

export default function PortfolioBanner({ list = [], displayCcy = 'TRY', theme, fx }) {
  const { t } = useTranslation();
  const fxMatrix = React.useMemo(() => buildRatesMatrix(fx), [fx]);
  const totals = ensureArray(list).reduce(
    (acc, it) => {
      acc.value += valueInCurrency(it, displayCcy, fxMatrix);
      acc.cost += costInCurrency(it, displayCcy, fxMatrix);
      return acc;
    },
    { value: 0, cost: 0 }
  );
  const pnl = totals.value - totals.cost;
  const pnlColor = pnl >= 0 ? theme.success : theme.danger;
  const bgImage = theme?.portfolioBannerBgImage;
  const bgOverlayColor = withHexAlpha(theme.card, 'CC');

  return (
    <View
      style={{
        marginHorizontal: 0,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: theme.line,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: theme.card,
      }}
    >
      {bgImage ? (
        <Image source={bgImage} style={StyleSheet.absoluteFill} resizeMode="cover" blurRadius={2} />
      ) : null}
      {bgImage ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: bgOverlayColor }]} />
      ) : null}

      <View style={{ padding: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800' }}>
              {t('stats.kv.totalValue')}
            </Text>
            <Text style={{ color: theme.text, fontWeight: '800' }}>
              {fmtMoney(totals.value, displayCcy)}
            </Text>
          </View>
          <View>
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800' }}>
              {t('stats.kv.cost')}
            </Text>
            <Text style={{ color: theme.text, fontWeight: '800' }}>
              {fmtMoney(totals.cost, displayCcy)}
            </Text>
          </View>
          <View>
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800' }}>
              {t('stats.kv.pnl')}
            </Text>
            <Text style={{ color: pnlColor, fontWeight: '800' }}>{fmtMoney(pnl, displayCcy)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
