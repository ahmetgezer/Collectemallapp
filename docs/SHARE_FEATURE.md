# 📤 Paylaşım & Vitrin Özelliği

Bu özellik, kullanıcıların seçili koleksiyon öğelerini güvenli şifreli linkler ile paylaşmasını sağlar.

## 🏗️ Mimari

```
📁 src/
  ├── store/slices/shareSlice.js          ← Paylaşım state yönetimi (Zustand)
  ├── utils/shareUtils.js                  ← Link gen, şifre, QR payload
  ├── components/ShareModal.js             ← Paylaşım oluşturma UI
  └── screens/SharedShowcase.js            ← Halka açık vitrin ekranı
📁 __tests__/
  └── share.test.js                        ← Paylaşım feature testleri
```

## 🚀 Hızlı Başlangıç

### 1️⃣ ShareModal'ı bir bileşene entegre edin

```jsx
import { useState } from 'react';
import ShareModal from './src/components/ShareModal';

export default function ComicDetails({ item, theme }) {
  const [shareModalVisible, setShareModalVisible] = useState(false);

  return (
    <View>
      {/* Paylaş Butonu */}
      <Pressable onPress={() => setShareModalVisible(true)}>
        <Text>📤 Paylaş</Text>
      </Pressable>

      {/* Modal */}
      <ShareModal
        visible={shareModalVisible}
        items={[item]}
        itemType="comic"
        onClose={() => setShareModalVisible(false)}
        theme={theme}
      />
    </View>
  );
}
```

### 2️⃣ Deep Link Handler'a entegre edin

```jsx
// App.js veya Navigation ayarlarında
import SharedShowcase from './src/screens/SharedShowcase';
import { extractShareIdFromLink, extractPasswordFromLink } from './src/utils/shareUtils';

// Deep link handler
const handleDeepLink = (url) => {
  if (url.includes('celapp://share/')) {
    const shareId = extractShareIdFromLink(url);
    const password = extractPasswordFromLink(url);

    // Vitrin ekranını aç
    navigation.navigate('SharedShowcase', { shareId, password });
  }
};

// Linking.addEventListener('url', ({ url }) => handleDeepLink(url));
```

### 3️⃣ Navigation Stack'a vitrin ekranını ekleyin

```jsx
<Stack.Screen name="SharedShowcase" component={SharedShowcase} options={{ headerShown: false }} />
```

## 📚 API Referansı

### useShareStore

```javascript
import { useShareStore } from './src/store/slices/shareSlice';

// Paylaşım oluştur
const shareId = createShare(itemType, items, {
  title: 'Başlığım',
  password: 'hashedPassword',
  isPublic: false,
  expiresInDays: 30,
});

// Paylaşımı al (şifre doğrulama ile)
const share = getShare(shareId, password);

// Tüm paylaşımlarını listele
const shares = getAllShares();

// Paylaşımı sil
deleteShare(shareId);

// Paylaşımı güncelle
updateShare(shareId, { title: 'Yeni Başlık' });
```

### shareUtils

```javascript
import {
  generateShareLink,
  hashPassword,
  extractShareIdFromLink,
  extractPasswordFromLink,
  isShareValid,
  generateShowcaseTitle,
} from './src/utils/shareUtils';

// Link oluştur
const link = generateShareLink('shareId123', 'password');
// → "celapp://share/shareId123?password=..."

// Şifre hash'le
const hashed = await hashPassword('myPassword');

// Link'ten shareId çıkar
const id = extractShareIdFromLink('celapp://share/abc123');

// Paylaşım geçerli mi?
const valid = isShareValid(shareObject);
```

## 🔐 Güvenlik Notları

- **Şifreler** yerel olarak AsyncStorage'da depolanır (backend kimlik doğrulaması yapılmalı)
- **Link'ler** `celapp://share/{shareId}?password=...` formatıdır
- **Şifre doğrulama** sunucu tarafında yapılmalıdır (üretim için)
- **Süresi dolmuş paylaşımlar** otomatik olarak erişime kapatılır

## 🧪 Test

```bash
npm test -- __tests__/share.test.js
```

## 📦 Bileşen Özellikleri

### ShareModal

- ✅ Başlık ve şifre ayarlama
- ✅ Herkese açık/gizli seçeneği
- ✅ Seçili öğeler listesi
- ✅ QR kod göstergesi (link ile)
- ✅ Link kopyalama (placeholder)

### SharedShowcase

- ✅ Şifreli erişim (modal ile)
- ✅ Galerideki stil vitrin
- ✅ Öğe detayları (marka, yıl, vb)
- ✅ Süresi dolmuş kontrol
- ✅ Sadece okunur (kültürel)

## 🚧 Gelecek Geliştirmeler

- [ ] Paylaşımı QR kod ile bir kütüphane ile render et
- [ ] Backend entegrasyonu (sunucuda şifre doğrulama)
- [ ] İstatistik (kaç kez açıldı, kimin açtığı)
- [ ] Yorum/derecelendirme (vitrinde)
- [ ] Otomatik temizleme (süresi dolmuş paylaşımlar)
- [ ] Social media share (Twitter, Instagram)
- [ ] Clipboard entegrasyonu (link kopyala)
