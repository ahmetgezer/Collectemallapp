# 🔍 Gelişmiş Arama & Filtre Sistemi

## Genel Bakış

Fuzzy search + kaydedilebilir filtreler + voice search + QR/barkod arama

## Features

### 1. Fuzzy Search (Tolerant Search)

- Typo-tolerant: "spiderman" → "Spider-Man"
- Partial match: "dark kn" → "Dark Knight"
- Phonetic search: "supermen" → "Superman"
- Library: `fuse.js` (6KB, lightweight)

### 2. Kaydedilebilir Filtre Setleri

- Preset filters: "Favorilerim", "Pahalı Olanlar (>500₺)", "Grade 9.0+"
- Custom filter builder
- Quick access: Chip buttons
- Share filter sets

### 3. Voice Search

- expo-speech: Voice-to-text
- Natural language: "beş yüz liradan pahalı çizgi romanlar"
- Language support: TR/EN

### 4. Barkod/QR Hızlı Bulma

- Mevcut BarcodeScanner'ı genişlet
- Scan → Instant search
- Highlight found item
- Fallback: Create new if not found

## Technical Implementation

### Dependencies

```json
{
  "fuse.js": "^7.0.0",
  "expo-speech": "~13.0.0",
  "react-native-voice": "^3.2.4"
}
```

### Fuzzy Search Integration

```javascript
// src/utils/searchUtils.js
import Fuse from 'fuse.js';

const fuseOptions = {
  keys: [
    { name: 'title', weight: 0.6 },
    { name: 'publisher', weight: 0.2 },
    { name: 'series', weight: 0.2 },
    { name: 'notes', weight: 0.1 },
  ],
  threshold: 0.3, // 0 = exact, 1 = match anything
  ignoreLocation: true,
  minMatchCharLength: 2,
};

export const fuzzySearch = (collection, query) => {
  const fuse = new Fuse(collection, fuseOptions);
  return fuse.search(query).map((result) => result.item);
};
```

### Filter Store

```javascript
// src/store/slices/filterSlice.js
{
  savedFilters: [
    {
      id: 'uuid',
      name: 'Expensive Comics',
      icon: 'dollar-sign',
      collectionType: 'comics',
      criteria: {
        priceMin: 500,
        gradeMin: 9.0,
        favoriteOnly: true,
        tags: ['rare', 'first-appearance']
      }
    }
  ],
  activeFilterId: null,
  quickFilters: ['favorites', 'recent', 'expensive'] // Preset IDs
}
```

### Voice Search Component

```javascript
// src/components/VoiceSearch.js
import Voice from '@react-native-voice/voice';

export const VoiceSearch = ({ onResult }) => {
  const [isListening, setIsListening] = useState(false);

  const startListening = async () => {
    try {
      await Voice.start('tr-TR');
      setIsListening(true);
    } catch (e) {
      console.error(e);
    }
  };

  Voice.onSpeechResults = (e) => {
    const text = e.value[0];
    parseVoiceQuery(text); // NLP parsing
    onResult(text);
  };

  return (
    <Pressable onPress={startListening}>
      <Feather
        name={isListening ? 'mic' : 'mic-off'}
        size={24}
        color={isListening ? 'red' : 'gray'}
      />
    </Pressable>
  );
};
```

### Natural Language Parser

```javascript
// src/utils/nlpParser.js
export const parseVoiceQuery = (text) => {
  const filters = {};

  // Price patterns
  const priceMatch = text.match(/(\d+)\s*(lira|₺|tl)/i);
  if (priceMatch) {
    filters.priceMin = parseInt(priceMatch[1]);
  }

  // Grade patterns
  const gradeMatch = text.match(/grade\s*(\d+\.?\d*)/i);
  if (gradeMatch) {
    filters.gradeMin = parseFloat(gradeMatch[1]);
  }

  // Keywords
  if (text.includes('favori')) filters.favoriteOnly = true;
  if (text.includes('pahalı')) filters.sortBy = 'price-desc';

  return filters;
};
```

## UI Design

### Search Bar (Enhanced)

```jsx
// src/components/AdvancedSearchBar.js
<View style={styles.searchContainer}>
  {/* Text Input */}
  <TextInput
    placeholder="Ara... (fuzzy search aktif)"
    value={query}
    onChangeText={(q) => {
      setQuery(q);
      const results = fuzzySearch(collection, q);
      setSearchResults(results);
    }}
  />

  {/* Voice Button */}
  <Pressable onPress={startVoiceSearch}>
    <Feather name="mic" size={20} />
  </Pressable>

  {/* Barcode Scanner Button */}
  <Pressable onPress={() => setScannerVisible(true)}>
    <Feather name="maximize" size={20} />
  </Pressable>

  {/* Filter Button */}
  <Pressable onPress={() => setFilterModalVisible(true)}>
    <Feather name="filter" size={20} />
    {activeFiltersCount > 0 && <Badge>{activeFiltersCount}</Badge>}
  </Pressable>
</View>;

{
  /* Quick Filter Chips */
}
<ScrollView horizontal style={styles.chipContainer}>
  {savedFilters.map((filter) => (
    <Chip
      key={filter.id}
      label={filter.name}
      icon={filter.icon}
      active={activeFilterId === filter.id}
      onPress={() => applyFilter(filter)}
      onLongPress={() => editFilter(filter)}
    />
  ))}
</ScrollView>;
```

### Filter Builder Modal

```jsx
// src/components/FilterBuilderModal.js
<Modal visible={visible} animationType="slide">
  <ScrollView>
    <Text style={styles.title}>Filtre Oluştur</Text>

    {/* Filter Name */}
    <TextInput placeholder="Filtre adı" value={filterName} onChangeText={setFilterName} />

    {/* Price Range */}
    <View style={styles.section}>
      <Text>Fiyat Aralığı</Text>
      <View style={styles.row}>
        <TextInput placeholder="Min" value={priceMin} keyboardType="numeric" />
        <Text> - </Text>
        <TextInput placeholder="Max" value={priceMax} keyboardType="numeric" />
      </View>
    </View>

    {/* Grade Range */}
    <View style={styles.section}>
      <Text>Grade</Text>
      <Slider
        minimumValue={0}
        maximumValue={10}
        step={0.1}
        value={gradeMin}
        onValueChange={setGradeMin}
      />
      <Text>{gradeMin}+</Text>
    </View>

    {/* Tags */}
    <View style={styles.section}>
      <Text>Etiketler</Text>
      <View style={styles.tagContainer}>
        {allTags.map((tag) => (
          <Chip
            key={tag}
            label={tag}
            selected={selectedTags.includes(tag)}
            onPress={() => toggleTag(tag)}
          />
        ))}
      </View>
    </View>

    {/* Favorites Only */}
    <View style={styles.row}>
      <Text>Sadece Favoriler</Text>
      <Switch value={favoriteOnly} onValueChange={setFavoriteOnly} />
    </View>

    {/* Sort By */}
    <View style={styles.section}>
      <Text>Sıralama</Text>
      <Picker selectedValue={sortBy} onValueChange={setSortBy}>
        <Picker.Item label="Fiyat (Artan)" value="price-asc" />
        <Picker.Item label="Fiyat (Azalan)" value="price-desc" />
        <Picker.Item label="Grade (Yüksek)" value="grade-desc" />
        <Picker.Item label="Tarih (Yeni)" value="date-desc" />
      </Picker>
    </View>

    {/* Actions */}
    <View style={styles.actions}>
      <Button title="Kaydet" onPress={saveFilter} />
      <Button title="Uygula" onPress={applyFilter} />
      <Button title="İptal" onPress={onClose} />
    </View>
  </ScrollView>
</Modal>
```

### Search Results Screen

```jsx
// Enhanced search results with highlights
<FlatList
  data={searchResults}
  renderItem={({ item }) => (
    <Pressable onPress={() => navigate('Details', { item })}>
      <View style={styles.resultCard}>
        <Image source={{ uri: item.cover }} style={styles.thumb} />
        <View style={styles.info}>
          {/* Highlight matching text */}
          <HighlightText text={item.title} query={query} style={styles.title} />
          <Text style={styles.meta}>
            {item.publisher} • {item.year}
          </Text>
          <Text style={styles.price}>{item.price}₺</Text>
        </View>
      </View>
    </Pressable>
  )}
  ListEmptyComponent={
    <View style={styles.empty}>
      <Feather name="search" size={48} color="gray" />
      <Text>Sonuç bulunamadı</Text>
      <Text>Farklı terimler deneyin</Text>
    </View>
  }
/>
```

## Advanced Features

### Search History

```javascript
// Recent searches için
{
  recentSearches: [
    { query: 'spider-man', timestamp: ISO8601 },
    { query: 'batman dark knight', timestamp: ISO8601 }
  ],
  maxHistory: 10
}
```

### Search Suggestions

```javascript
// As-you-type suggestions
const getSuggestions = (query) => {
  const allTitles = collection.map((item) => item.title);
  const allPublishers = [...new Set(collection.map((item) => item.publisher))];
  const allSeries = [...new Set(collection.map((item) => item.series))];

  return [
    ...allTitles.filter((t) => t.toLowerCase().includes(query.toLowerCase())),
    ...allPublishers.filter((p) => p.toLowerCase().includes(query.toLowerCase())),
    ...allSeries.filter((s) => s.toLowerCase().includes(query.toLowerCase())),
  ].slice(0, 5);
};
```

### Barcode Quick Find

```javascript
// Existing BarcodeScanner enhancement
const handleBarcodeScan = ({ data }) => {
  const found = collection.find((item) => item.barcode === data);

  if (found) {
    // Navigate to item detail with highlight animation
    navigation.navigate('Details', {
      item: found,
      highlight: true,
    });
  } else {
    Alert.alert('Bulunamadı', 'Bu barkod koleksiyonunuzda yok. Eklemek ister misiniz?', [
      { text: 'Hayır', style: 'cancel' },
      { text: 'Evet', onPress: () => navigation.navigate('Add', { barcode: data }) },
    ]);
  }
};
```

## Implementation Plan

### Phase 1: Fuzzy Search

- [ ] fuse.js entegrasyonu
- [ ] Search utils oluştur
- [ ] Mevcut search'ü fuzzy'ye geçir
- [ ] Highlight matching text
- **1 gün**

### Phase 2: Filter Store & Builder

- [ ] filterSlice.js oluştur
- [ ] Filter builder modal
- [ ] Save/load/delete filters
- [ ] Quick filter chips
- **2 gün**

### Phase 3: Voice Search

- [ ] expo-speech veya react-native-voice setup
- [ ] VoiceSearch component
- [ ] NLP parser (basic)
- [ ] UI integration
- **2 gün**

### Phase 4: Barcode Quick Find

- [ ] BarcodeScanner enhance
- [ ] Quick find logic
- [ ] Not found → Add flow
- [ ] Highlight animation
- **1 gün**

### Phase 5: Polish & UX

- [ ] Search history
- [ ] Auto-suggestions
- [ ] Empty states
- [ ] Loading states
- [ ] Animations
- **1 gün**

**Total: ~7 iş günü**

## Success Metrics

- Search result relevance > 90%
- Filter save rate > 30%
- Voice search success rate > 80%
- Barcode quick find < 2 seconds

## Future Enhancements

- AI-powered search (OpenAI embedding)
- Image search (reverse image search)
- Similar items recommendation
- Search analytics dashboard
