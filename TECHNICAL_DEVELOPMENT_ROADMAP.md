# 🛠️ CELAPP - Teknik Geliştirme Roadmap

**Hedef:** v1.2.0 → v1.5.0 (6 Ay)  
**Team Boyutu:** 1 Dev, 1 QA, 1 Growth Lead  
**Release Cycle:** 4 hafta sprints

---

## 📊 Versiyon Haritası

```
v1.2.0 (Dec 2025)      [CURRENT] ✅
  └─ Bug fixes & launch

v1.2.1 (Jan 2026)      [P0 HOTFIXES]
  ├─ View stack fix
  ├─ Sentry init fix
  ├─ Error handling
  └─ Performance optimize

v1.3.0 (Mar 2026)      [ENGAGEMENT FEATURES]
  ├─ Smart suggestions (AI)
  ├─ Wishlist & alerts
  ├─ Social sharing
  └─ Advanced analytics

v1.4.0 (Jun 2026)      [MARKETPLACE INTEGRATION]
  ├─ eBay API sync
  ├─ Market intelligence
  ├─ Selling assistant
  └─ Price optimizer

v1.5.0 (Sep 2026)      [COMMUNITY & BUSINESS]
  ├─ Community hub
  ├─ Multi-user workspace
  ├─ Role-based access
  └─ Business features

v2.0.0 (2027)          [NEXT GENERATION]
  ├─ Web app (React)
  ├─ Desktop app (Electron)
  ├─ API (REST/GraphQL)
  └─ Marketplace platform
```

---

# 🎯 v1.2.1 - HOTFIX RELEASE (Ocak 2026)

**Deadline:** Jan 10, 2026  
**Release Day:** Jan 12-15, 2026

## Yapılacaklar

### Critical Bugs (P0) - 3 gün

#### 1. View Stack Navigation Fix

```
Scope: App.js, CoverScannerScreen
Issue: Alert.alert -> setView('collection') not working
Root Cause: Modal state persisting after view change
Solution:
  - Explicit onPress handler for Alert buttons
  - Close modal before setView
  - Add useEffect cleanup

Test Plan:
  ✓ Barcode scan complete
  ✓ Select comic from OpenLibrary
  ✓ Click "Tamam"
  ✓ Assert: Shows collection view (not scanner)
```

#### 2. Sentry Initialization

```
Scope: App.js, SentryService.js
Issue: Cannot read property 'init' of undefined
Root Cause: Sentry SDK not loaded or DSN missing
Solution:
  - Null-safe Sentry.init() call
  - Wrap in try-catch
  - Skip init in dev mode
  - Use @sentry/react-native v7.8+

Test Plan:
  ✓ Dev build: Sentry disabled
  ✓ Release build: Sentry initialized
  ✓ Console: No warnings
```

#### 3. Error Handling Framework

````
Scope: App.js, all API calls
Issue: Network timeout = crash, no recovery
Solution:
  - Add ErrorBoundary component
  - Retry logic (exponential backoff)
  - User-friendly error messages
  - Fallback UI states

Implementation:
  ```javascript
  const retryAsync = async (fn, maxRetries = 3) => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (err) {
        if (i === maxRetries - 1) throw err;
        await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000));
      }
    }
  };
````

Test Plan:
✓ Slow 3G network
✓ Timeout handling
✓ Retry message shown

```

#### 4. Data Validation
```

Scope: All forms (ComicForm, FigureForm, ModelCarForm)
Issue: Invalid data causes crashes or silent failures
Solution:

- Schema validation (Zod or Yup)
- Input sanitization
- CSV import validation
- Duplicate detection

Example (Zod):

```javascript
const ComicSchema = z.object({
  title: z.string().min(1),
  isbn: z.string().optional(),
  price: z.number().positive().optional(),
});

const validated = ComicSchema.parse(data);
```

Test Plan:
✓ Empty title: Error shown
✓ Negative price: Error shown
✓ Invalid CSV: Report issues

```

### Performance Optimization (P1) - 2 gün

#### Bundle Size Optimization
```

Current: ~8-10 MB (estimate)
Target: <7 MB (pre-gzip)

Actions:

- Remove unused dependencies (audit)
- Code split navigation screens
- Lazy load heavy components
- Tree shake (verify with `expo-build-analyzer`)

Check:
✓ npx expo-build-analyzer
✓ Identify unused modules

```

#### List Rendering Performance
```

Issue: 1000+ items = lag
Solution:

- FlatList optimization
- Use getItemLayout()
- windowSize optimization
- useListPerfProps hook

Metrics:
✓ Scrolling 60 FPS (not dropped)
✓ Initial render <1s
✓ Memory stable

```

### Documentation (1 gün)

- [ ] Release notes finalize
- [ ] Changelog update
- [ ] Hotfix summary (for support team)
- [ ] Known issues document

---

# 🚀 v1.3.0 - ENGAGEMENT FEATURES (Mart 2026)

**Deadline:** Mar 20, 2026
**Release Day:** Mar 23-25, 2026

## Feature Breakdown

### 1. Smart Suggestions Engine 🤖 (4 gün)

**Goal:** Personalized collection recommendations

#### Scope
```

- Analyze user collection
- Find similar items on market
- Suggest trending categories
- Seasonal recommendations

````

#### Implementation
```javascript
// src/utils/smartSuggestions.js

export async function getSmartSuggestions(collection, userPrefs) {
  const features = extractFeatures(collection);
  // Features: [brand, category, yearRange, priceRange, etc]

  const suggestions = [];

  // 1. Similar items
  const similar = findSimilarItems(collection, features);
  suggestions.push(...similar);

  // 2. Trending in category
  const trending = await fetchTrendingByCategory(features.categories);
  suggestions.push(...trending);

  // 3. Price gaps (items user almost has)
  const gaps = findPriceGaps(collection);
  suggestions.push(...gaps);

  return suggestions.slice(0, 5); // Top 5
}

// Database: Simple scoring
// Score = similarity % + trending score + uniqueness
````

#### Integration

- ComicDetails, FigureDetails, ModelCarDetails
- "Benzer Ürünler" section (expandable)
- "Tamamla Koleksiyonunu" recommendation card

#### Testing

```
✓ Collection with 10 items → 5 suggestions
✓ Suggestions relevant (manual review)
✓ API call <2s
✓ No duplicate suggestions
```

### 2. Wishlist & Price Alerts 📌 (3 gün)

**Goal:** Track desired items and get price alerts

#### Database Schema

```javascript
wishlist: [
  {
    id: 'wish_123',
    itemId: 'item_456', // Optional (already in system)
    title: string,
    notes: string,
    targetPrice: number,
    addedDate: Date,
    category: 'comics' | 'figures' | 'modelcars' | 'other',
    status: 'active' | 'purchased' | 'abandoned',
  },
];
```

#### Features

- Add to wishlist (from detail screen)
- Set target price alerts
- Browse wishlist
- Mark as purchased
- Price drop notifications

#### Implementation

```javascript
// src/store/slices/wishlistSlice.js
export const useWishlistStore = create((set, get) => ({
  wishlist: [],
  addToWishlist: async (item) => {
    /* ... */
  },
  removeFromWishlist: (id) => {
    /* ... */
  },
  updateTargetPrice: (id, price) => {
    /* ... */
  },
  markAsPurchased: (id) => {
    /* ... */
  },
  hydrate: async () => {
    /* ... */
  },
}));

// src/services/priceAlerts.js
export async function checkPriceAlerts() {
  // Daily background job (if mobile)
  // Or weekly push notification
  const wishlist = get().wishlist;

  for (const item of wishlist) {
    if (item.targetPrice) {
      const currentPrice = await fetchPrice(item);
      if (currentPrice < item.targetPrice) {
        sendNotification(`Price drop! ${item.title} now ₺${currentPrice}`);
      }
    }
  }
}
```

#### UI Components

- `WishlistScreen` (new)
- `WishlistButton` (add to detail)
- `PriceAlertModal` (set target)
- Notification (push or in-app)

#### Testing

```
✓ Add to wishlist from detail
✓ View wishlist
✓ Set price alert
✓ Mark as purchased
✓ Search/filter wishlist
```

### 3. Social Sharing 👥 (3 gün)

**Goal:** Share collections publicly

#### Features

1. **Share Link** (unique per collection)
   - Deep link format: `celapp://collection/abc123`
   - Web fallback: `celapp.com/share/abc123`
   - Read-only public view

2. **Compare Collections** (two users)
   - Venn diagram view (what's similar)
   - Unique items (in A but not B)
   - Duplicate counts

#### Implementation

```javascript
// src/utils/collectionSharing.js
export function generateShareLink(collectionId, collectionType) {
  const code = generateShortCode(); // 6-8 char
  // Store: mapping code → collectionId
  // celapp://share/ABC123
  return `celapp://share/${code}`;
}

export async function getPublicCollection(code) {
  const collectionId = lookupCode(code);
  const collection = get().collection.filter((c) => c.id === collectionId);
  return { collection, metadata: { itemCount, value } };
}

export function compareCollections(col1, col2) {
  const ids1 = new Set(col1.map((c) => c.isbn || c.id));
  const ids2 = new Set(col2.map((c) => c.isbn || c.id));

  return {
    inBoth: intersection(ids1, ids2),
    onlyIn1: difference(ids1, ids2),
    onlyIn2: difference(ids2, ids1),
  };
}
```

#### UI

- Share button (collection list & detail)
- Share dialog (link + copy)
- Public view (read-only)
- Compare screen (side-by-side)

#### Testing

```
✓ Generate shareable link
✓ Open link → view collection
✓ Deep link works (app installed)
✓ Web fallback works
✓ Compare accuracy
```

### 4. Advanced Analytics 📈 (2 gün)

**Goal:** Deep insights into collection

#### Features

1. **Value Trend Chart**
   - Historical values (if snapshots)
   - Projected growth

2. **Category Breakdown**
   - Pie chart (items by category)
   - Stacked bar (value by category)

3. **ROI Calculator**
   - Total cost (purchase price)
   - Current value
   - Profit/loss %
   - Break-even analysis

#### Implementation

```javascript
// src/utils/advancedAnalytics.js
export function calculateValueTrend(collection, snapshots) {
  const trend = snapshots.map((s) => ({
    date: s.date,
    value: sumValue(s.items),
  }));
  return trend; // For chart
}

export function calculateROI(collection) {
  const totalCost = collection.reduce((acc, item) => acc + (parseFloat(item.purchaseUSD) || 0), 0);
  const totalValue = collection.reduce((acc, item) => acc + (parseFloat(item.priceUSD) || 0), 0);
  return {
    cost: totalCost,
    value: totalValue,
    profit: totalValue - totalCost,
    roiPercent: (((totalValue - totalCost) / totalCost) * 100).toFixed(1),
  };
}

export function getCategoryBreakdown(collection) {
  const byCategory = groupBy(collection, 'category');
  return Object.entries(byCategory).map(([cat, items]) => ({
    category: cat,
    count: items.length,
    value: items.reduce((acc, i) => acc + parseFloat(i.priceUSD || 0), 0),
  }));
}
```

#### UI Components

- New "Analytics+" tab in stats
- LineChart (value trend)
- PieChart (category split)
- Card (ROI metrics)

#### Testing

```
✓ ROI calculation accuracy
✓ Charts render correctly
✓ Empty data handling
✓ Currency conversion correct
```

---

## v1.3 QA Plan

### Manual Testing (3 gün)

- [ ] All new features flow
- [ ] Integration with existing features
- [ ] Performance (no regressions)
- [ ] Edge cases (empty data, etc)

### Automated Testing

- [ ] Unit tests for suggestions algorithm
- [ ] Integration tests for wishlist CRUD
- [ ] E2E tests for share link flow

### Beta Testing (1 hafta)

- [ ] 50-100 beta testers
- [ ] Feedback collection
- [ ] Bug triage

---

# 📅 v1.4.0 - MARKETPLACE (Jun 2026)

**Timeline:** 4 weeks  
**Key Features:** eBay integration, price sync, selling assistant

### Feature Outline

#### 1. eBay API Integration (3-4 gün)

- Search eBay for item
- Get current prices
- Track price changes
- Show seller listings

#### 2. Market Intelligence (3 gün)

- Price comparison
- Historical prices
- Comicbase lookup
- PSA/CGC valuation

#### 3. Selling Assistant (2 gün)

- Suggest selling price (based on market)
- Generate listing description
- Tax/fee calculator
- Shipping estimator

#### 4. Price History (2 gün)

- Track price changes (user's items)
- Alerts on drops
- Analytics (profitability)

---

# 🌍 v1.5.0 - COMMUNITY & BUSINESS (Sep 2026)

**Timeline:** 6-8 weeks  
**Key Features:** Community hub, multi-user workspace, business features

### Feature Outline

#### 1. Community Hub

- Discover other collections
- Rate & review
- Discussion threads

#### 2. Multi-User Workspace

- Invite team members
- Role-based access (admin, editor, viewer)
- Activity log

#### 3. Business Features

- Store integration (Shopify)
- Bulk upload/manage
- Advanced reporting

---

# 🏗️ Teknik Borç (Technical Debt)

## Priority 1 (Next Sprint)

### 1. App.js Refactoring

```
Current: 6700+ lines (MONOLITHIC)
Target: <2000 lines (modular)

Actions:
  - Extract each collection type → separate component
  - Extract dialogs → separate components
  - Extract hooks → custom hooks
  - Extract utils → separate modules

Timeline: 2-3 days
```

### 2. TypeScript Migration (Gradual)

```
Start: Core types (store, API)
Target: All components (6 months)

Phase 1 (next sprint):
  - Install TypeScript
  - Create tsconfig.json
  - Type store slices
  - Type utils

Phase 2 (next month):
  - Type components
  - Type props

Timeline: Ongoing (parallel to features)
```

### 3. Testing Infrastructure

```
Current: 40% coverage (estimate)
Target: 80% coverage

Actions:
  - Unit tests for utils
  - Integration tests for stores
  - Component tests (Enzyme/RTL)
  - E2E tests (Detox)

Timeline: 1-2 weeks
```

---

# 📊 Dependency Management

### Current Stack (v1.2.0)

```json
{
  "react": "19.1.0",
  "react-native": "0.81.5",
  "expo": "54.0.25",
  "zustand": "5.0.8",
  "@react-navigation/*": "^6.1.x",
  "@expo/vector-icons": "latest",
  "react-native-chart-kit": "6.12.0"
}
```

### Planned Upgrades

- Q2 2026: React 19.2+, React Native 0.82+
- Q3 2026: TypeScript 5.2+
- Q4 2026: Zustand 6.0 (if released)

### New Dependencies (Planned)

**v1.3:**

- `zustand-immer` (immutable updates)
- `react-native-gesture-handler@2.10+` (optimization)

**v1.4:**

- `axios` or `ky` (HTTP client)
- `date-fns` (date utilities)
- `zod` (schema validation)

**v1.5:**

- `@supabase/supabase-js` (backend, if needed)
- `graphql-request` (GraphQL client)

---

# 🚀 Release Strategy

### Versioning

- **Major (x.0.0):** Breaking changes, major features (1-2/year)
- **Minor (1.x.0):** New features (monthly)
- **Patch (1.0.x):** Bugfixes (weekly)

### Release Schedule

- **Stable Release:** Every 4 weeks
- **Hotfix Release:** As needed (<24h)
- **Beta Release:** 1 week before stable

### Testing Gates

```
Beta → 50+ testers (1 week) →
Staging → smoke tests (2 days) →
Production → gradual rollout (50% → 100% over 2 days)
```

---

**Document Owner:** Technical Lead  
**Last Updated:** December 2025  
**Review Cycle:** Monthly
