// utils/profileAnalyzer.js
// Kullanıcının koleksiyonundan ilgi alanı profili çıkarır

function getTopN(arr, key, n = 3) {
  const freq = {};
  arr.forEach((item) => {
    const val = item[key];
    if (val) freq[val] = (freq[val] || 0) + 1;
  });
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([val]) => val);
}

export function analyzeFigureProfile(figures) {
  return {
    topBrands: getTopN(figures, 'brand'),
    topSeries: getTopN(figures, 'series'),
    topCharacters: getTopN(figures, 'character'),
    topScales: getTopN(figures, 'scale'),
    topCategories: getTopN(figures, 'category'),
    topMaterials: getTopN(figures, 'material'),
    topConditions: getTopN(figures, 'condition'),
  };
}

export function analyzeModelCarProfile(modelCars) {
  return {
    topBrands: getTopN(modelCars, 'brand'),
    topSeries: getTopN(modelCars, 'series'),
    topScales: getTopN(modelCars, 'scale'),
    topCategories: getTopN(modelCars, 'category'),
    topMaterials: getTopN(modelCars, 'material'),
    topColors: getTopN(modelCars, 'color'),
    topConditions: getTopN(modelCars, 'condition'),
  };
}
