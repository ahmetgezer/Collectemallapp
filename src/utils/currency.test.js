/* eslint-env jest */
import { buildRatesMatrix, valueInCurrency, costInCurrency } from './currency';

describe('currency utils', () => {
  const fx = { USDTRY: 30, EURTRY: 33, GBPTRY: 39 };
  const matrix = buildRatesMatrix(fx);

  test('buildRatesMatrix produces reciprocal mappings', () => {
    expect(matrix.USD.TRY).toBe(30);
    expect(Number(matrix.TRY.USD.toFixed(6))).toBe(Number((1 / 30).toFixed(6)));
    expect(Number(matrix.EUR.USD.toFixed(6))).toBe(Number((33 / 30).toFixed(6)));
    expect(Number(matrix.GBP.EUR.toFixed(6))).toBe(Number((39 / 33).toFixed(6)));
  });

  test('valueInCurrency precedence: valueTRY > valueUSD > priceUSD', () => {
    const item1 = { valueTRY: 1000 };
    expect(valueInCurrency(item1, 'TRY', fx)).toBe(1000);

    const item2 = { valueUSD: 100 };
    expect(valueInCurrency(item2, 'TRY', fx)).toBe(100 * fx.USDTRY);
    expect(valueInCurrency(item2, 'USD', fx)).toBe(100);

    const item3 = { priceUSD: 50 };
    expect(valueInCurrency(item3, 'TRY', fx)).toBe(50 * fx.USDTRY);
    expect(Number(valueInCurrency(item3, 'EUR', fx).toFixed(6))).toBe(
      Number(((50 * fx.USDTRY) / fx.EURTRY).toFixed(6))
    );
  });

  test('costInCurrency uses purchaseTRY or purchaseUSD', () => {
    const it1 = { purchaseTRY: 900 };
    expect(costInCurrency(it1, 'TRY', fx)).toBe(900);
    const it2 = { purchaseUSD: 20 };
    expect(costInCurrency(it2, 'TRY', fx)).toBe(20 * fx.USDTRY);
    expect(costInCurrency(it2, 'USD', fx)).toBe(20);
  });
});
