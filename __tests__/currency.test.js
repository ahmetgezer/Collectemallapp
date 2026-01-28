// Basic unit tests for currency utils
const { fmtMoney, valueInCurrency, buildRatesMatrix } = require('../src/utils/currency');

describe('currency utils', () => {
  test('fmtMoney formats USD', () => {
    expect(fmtMoney(1234.56, 'USD')).toBe('$1,234.56');
  });

  test('valueInCurrency computes TRY from USD rate matrix', () => {
    const item = { priceUSD: 10 };
    const fx = { USDTRY: 40 };
    const mx = buildRatesMatrix(fx);
    expect(valueInCurrency(item, 'TRY', mx)).toBe(400);
  });
});
