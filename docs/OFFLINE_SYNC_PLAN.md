# 📡 Çevrimdışı/Online Senkronizasyon Sistemi

## Genel Bakış

İnternetsiz çalışma + otomatik senkron + çakışma çözümü

## Mimari

### 1. Sync Queue System

```javascript
// src/store/slices/syncSlice.js
{
  queue: [
    {
      id: 'uuid',
      action: 'CREATE' | 'UPDATE' | 'DELETE',
      entityType: 'comic' | 'figure' | 'modelcar',
      entityId: 'item-id',
      data: {...},
      timestamp: ISO8601,
      synced: false,
      retries: 0
    }
  ],
  lastSyncTime: ISO8601,
  syncInProgress: false,
  conflicts: []
}
```

### 2. Offline First Architecture

- Tüm işlemler önce local store'a yazılır
- Sync queue'ya eklenir
- Network varsa otomatik push
- Network yoksa queue'da bekler

### 3. Conflict Detection

```javascript
// Server'dan gelen data vs local data karşılaştırması
{
  conflictId: 'uuid',
  entityType: 'comic',
  entityId: 'item-id',
  serverVersion: {...},
  localVersion: {...},
  serverTimestamp: ISO8601,
  localTimestamp: ISO8601,
  fields: ['title', 'price', 'grade'] // Çakışan alanlar
}
```

### 4. Conflict Resolution UI

Side-by-side diff ekranı:

- Sol: Server versiyonu
- Sağ: Local versiyonu
- Ortada: Alan bazlı seçim butonları
- Diff highlighting (kırmızı/yeşil)
- Bulk actions: "Keep All Local" | "Keep All Server" | "Review Each"

## Teknik Stack

### Dependencies

```json
{
  "@react-native-async-storage/async-storage": "^2.1.0",
  "react-native-netinfo": "^11.4.1",
  "uuid": "^10.0.0"
}
```

### API Endpoints (Backend)

```
POST   /api/sync/push      - Queue'daki değişiklikleri gönder
GET    /api/sync/pull      - Server değişikliklerini çek
POST   /api/sync/resolve   - Conflict çözümünü gönder
GET    /api/sync/status    - Sync durumu
```

## Implementation Plan

### Phase 1: Sync Queue Infrastructure

- [ ] syncSlice.js oluştur
- [ ] Queue management functions (add, remove, clear)
- [ ] NetInfo listener ekle
- [ ] Auto-sync on network connect

### Phase 2: Offline Operations

- [ ] Create/Update/Delete wrapper functions
- [ ] Queue'ya otomatik ekleme
- [ ] Optimistic UI updates
- [ ] Rollback mekanizması

### Phase 3: Server Communication

- [ ] Push API implementation
- [ ] Pull API implementation
- [ ] Timestamp-based change detection
- [ ] Retry logic with exponential backoff

### Phase 4: Conflict Detection

- [ ] Server vs Local comparison
- [ ] Field-level diff calculation
- [ ] Conflict store slice
- [ ] Conflict notification

### Phase 5: Conflict Resolution UI

- [ ] ConflictScreen.js component
- [ ] Side-by-side diff viewer
- [ ] Field selector UI
- [ ] Merge strategy picker
- [ ] Apply resolution API call

### Phase 6: Testing & Polish

- [ ] Unit tests (sync logic)
- [ ] Integration tests (API)
- [ ] Offline scenario testing
- [ ] Conflict resolution testing
- [ ] Performance optimization

## UI Components

### SyncStatusIndicator (TopBar'da)

```jsx
<View style={styles.syncStatus}>
  {syncInProgress && <ActivityIndicator />}
  {offline && <Feather name="wifi-off" color="red" />}
  {conflicts.length > 0 && (
    <Pressable onPress={() => navigation.navigate('Conflicts')}>
      <Feather name="alert-triangle" color="orange" />
      <Text>{conflicts.length}</Text>
    </Pressable>
  )}
</View>
```

### ConflictResolutionScreen

```jsx
<ScrollView>
  <Text>Çakışma Tespit Edildi: {item.title}</Text>

  <View style={styles.diffContainer}>
    <View style={styles.serverColumn}>
      <Text>Server Versiyonu</Text>
      <Text>{serverVersion.title}</Text>
      <Text>{serverVersion.price}</Text>
    </View>

    <View style={styles.actionColumn}>
      <Pressable onPress={() => selectField('title', 'server')}>
        <Feather name="chevron-left" />
      </Pressable>
      <Pressable onPress={() => selectField('title', 'local')}>
        <Feather name="chevron-right" />
      </Pressable>
    </View>

    <View style={styles.localColumn}>
      <Text>Lokal Versiyonu</Text>
      <Text>{localVersion.title}</Text>
      <Text>{localVersion.price}</Text>
    </View>
  </View>

  <View style={styles.actions}>
    <Button title="Tümünü Sunucudan Al" onPress={keepAllServer} />
    <Button title="Tümünü Lokalde Tut" onPress={keepAllLocal} />
    <Button title="Seçtiklerimle Birleştir" onPress={applyMerge} />
  </View>
</ScrollView>
```

## Data Flow

### Normal Flow (Online)

1. User creates comic
2. Add to local store
3. Add to sync queue
4. Push to server immediately
5. Mark as synced
6. Remove from queue

### Offline Flow

1. User creates comic (offline)
2. Add to local store
3. Add to sync queue
4. Show "waiting to sync" indicator
5. (Later) Network reconnects
6. Auto-push queue
7. Resolve any conflicts

### Conflict Flow

1. Push queue to server
2. Server returns conflicts
3. Store conflicts in state
4. Show conflict indicator
5. User navigates to ConflictScreen
6. User resolves each conflict
7. Push resolution to server
8. Clear conflict from state

## Storage Strategy

### AsyncStorage Keys

```
@celapp:sync:queue          - JSON array of pending changes
@celapp:sync:lastSync       - Last successful sync timestamp
@celapp:sync:conflicts      - Array of unresolved conflicts
@celapp:sync:metadata       - Server version hashes for quick diff
```

### Sync Metadata

Her item için:

```javascript
{
  id: 'comic-123',
  localHash: 'abc123',      // Local version hash
  serverHash: 'def456',     // Last known server hash
  lastModified: ISO8601,
  syncStatus: 'synced' | 'pending' | 'conflict'
}
```

## Edge Cases

### Çift Taraflı Değişiklik

Hem server hem client aynı item'ı değiştirmiş:

- Timestamp karşılaştır
- Conflict olarak işaretle
- Manual resolution iste

### Silinen Item Güncellenmesi

Server'da silinmiş item local'de güncellenmiş:

- "Item deleted on server" conflict
- Options: Restore & update | Delete local

### Network Timeout

Push sırasında timeout:

- Retry 3 kez (exponential backoff)
- Sonra queue'da bırak
- Notification göster

### Multiple Device Sync

Farklı cihazlardan aynı anda edit:

- Last-write-wins by default
- Conflict detection ile user'a sor

## Performance Considerations

### Batch Operations

- Queue'yu tek tek değil batch olarak push
- 50 item'a kadar tek request

### Incremental Sync

- Full sync yerine delta sync
- lastSyncTime'dan sonraki değişiklikleri çek

### Background Sync

- App background'a geçince sync başlat
- react-native-background-fetch kullan

## Success Metrics

- Sync success rate > 99%
- Conflict rate < 5%
- Average conflict resolution time < 2 min
- Offline operation success 100%

## Next Steps

1. syncSlice.js + NetInfo setup (1 gün)
2. Queue management + offline ops (2 gün)
3. Backend API implementation (3 gün)
4. Conflict detection logic (2 gün)
5. Conflict resolution UI (2 gün)
6. Testing & polish (2 gün)

**Total: ~12 iş günü**
