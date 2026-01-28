# Advanced Collector Gamification (Taslak Spec)

Bu doküman, “Level / Mastery / Badge / Rarity / Prestige” sistemini **ölçülebilir ve istismar edilemez** kurallara indirger.
Amaç: Koleksiyon eklemeyi “veri girişi” olmaktan çıkarıp “koleksiyoncu gelişimi” hissine dönüştürmek.

## 0) Mevcut veri modeline uyum

Uygulamadaki formlara göre alanlar:

- **Comics**: `title`, `seriesName`, `issueNumber`, `year`, `publisher`, `category`, `format`, `condition`, `readStatus`, `info`, `notes`, `rating`, `tags`, `images[]`, `grade/gradeStandard/certificateNo`
- **Figures**: `name`, `brand`, `line`, `scale`, `category`, `material`, `year`, `condition`, `purchaseType`, `boxState`, `accessoryState`, `info`, `notes`, `rating`, `tags`, `images[]`, `grade/...`
- **ModelCars/Die-Cast**: `name`, `brand`, `line`, `series`, `scale`, `category`, `material`, `color`, `year`, `condition`, `cardState`, `purchaseType`, `info`, `notes`, `rating`, `tags`, `images[]`, `grade/...`

Bu yüzden “Run/Variant/Museum Grade” gibi rozetler:

- Ya bu alanlardan **türetilecek** (örn. `variant` string’i, `grade >= 8.5`),
- Ya da ileride veri modeline **net alan** eklenerek (örn. `isVariant`, `runId`) güçlendirilecek.

## 1) İlerleme katmanları (net)

### 1.1 Global Level (Prestij)

- Kaynak: **Global XP**
- Global XP: her kategoriden gelen XP’nin toplamı
- Global level sadece “prestij” ve kozmetik (çerçeve, profil kartı, rozet vitrin slotu) açar.

### 1.2 Kategori Uzmanlığı (Mastery)

- Kaynak: **Mastery XP**
- 3 bar:
  - `comicMasteryXp`
  - `figureMasteryXp`
  - `diecastMasteryXp`
- Mastery ödülleri: kategoriye özel unvan/çerçeve/öneri filtreleri/istatistik kartları.

### 1.3 Badge & Rarity

- Badge koşulları “event + snapshot” ile hesaplanır.
- Rarity: “piyasa nadirliği” değil, **zorluk ve süre** göstergesi.
  - Common: 5–30 dk
  - Rare: 1–7 gün
  - Epic: 2–8 hafta
  - Legendary: 2–6 ay

### 1.4 Prestige

- Global Level 50 sonrası açılır.
- Prestige “manual opt-in” olmalı (kullanıcı isterse).
- Öneri: XP bonusu **azalan getirili**:
  - Prestige 1: +%5
  - Prestige 2: +%3
  - Prestige 3+: +%1
- Prestige sadece **kozmetik + küçük bonus**. Rozet koşullarını etkilemez.

## 2) Event tasarımı (tek kaynak)

Sistem “event log” üretir, XP/rozet hesapları buradan yapılır. Örnek eventler:

### 2.1 Item eventleri

- `item.create` (comics/figures/modelcars)
- `item.update` (milestone alanlar değiştiyse)
- `item.add_photo` (ilk foto)
- `item.add_notes` (ilk kez `notes` veya `info`)
- `item.add_grade` (ilk grading)
- `item.favorite_on` (favoriye alındı)

### 2.2 Meta eventleri

- `cloud.sync.success` (ilk senkron + belirli aralıklarla)
- `data.export.success` (ilk export)
- `profile.complete` (ilk kez profil tam)

### 2.3 Anti-spam kuralı (çok kritik)

Her item için “XP verilen milestone’lar” bir kere verilir:

`itemXpMilestones[itemId] = { created: true, firstPhoto: true, fullCore: true, firstGrade: true, ... }`

Bu sayede kullanıcı “aynı item’i sürekli düzenleyip XP kasamaz”.

## 3) XP Ekonomisi (öneri)

### 3.1 Formül (sade + okunur)

Çarpan yerine **kademeli bonus** öneriyorum:

`finalXp = baseXp(category) + detailBonus(points) + rarityBonus(optional)`

Neden? Çarpanlar kullanıcıya “hilesi açık” ve kafa karıştırıcı gelir.

### 3.2 Base XP (kategoriye göre)

- Comic: 10
- Figure/Statue: 12
- Die-Cast: 11

### 3.3 Detail points (objektif)

Detay puanı sadece “ölçülebilir” şeylerden gelir (metin uzunluğu vb. yok):

**Her item için:**

- Foto: `images.length >= 1` → +2 puan
- Etiket: `tags.length >= 3` → +1 puan
- Info: `info` dolu → +1 puan
- Notes: `notes` dolu → +1 puan
- Rating: `rating` dolu → +1 puan

**Kategori core metadata (her biri +1 puan):**

- Comics: `seriesName`, `issueNumber`, `year`, `publisher`, `format`, `condition`, `readStatus`
- Figures: `brand`, `scale`, `category`, `material`, `year`, `condition`, `boxState`, `accessoryState`
- Die-Cast: `brand`, `line`, `series`, `scale`, `category`, `material`, `color`, `year`, `condition`, `cardState`

### 3.4 Detail bonus (kademeli)

- 0–2 puan: +0 XP
- 3–5 puan: +3 XP
- 6–8 puan: +6 XP
- 9–11 puan: +10 XP
- 12+ puan: +15 XP

### 3.5 Özel bonuslar (milestone)

- İlk foto ekleme (ilk kez): +6 XP
- İlk grading ekleme (ilk kez): +10 XP
- İlk favori: +3 XP (sonra her 10 favoride bir “batch” bonus)

### 3.6 Günlük sınır (opsiyonel ama önerilir)

Spam’i daha da azaltmak için:

- Günlük “detail bonus” kazanımı tavanı (örn. 200 XP)
- `item.create` base XP’de tavan daha yüksek (örn. 400 XP)

## 4) Badge ağaçları (mevcut veriyle uygulanabilir)

Bu bölümde her rozet için:

- Koşul
- Rarity
- Önerilen XP
  verilir. (İsimler daha sonra TR/EN i18n’e taşınır.)

### 4.1 Comic Mastery Badges

**Common**

- First Issue: 1 comic ekle
- Paperback Soul: 5 comic ekle
- Shelf Filler: 20 comic ekle

**Rare**

- Series Starter: aynı `seriesName` ile 5 kayıt
- Publisher Aware: 3 farklı publisher
- Variant Hunter (mevcut alanla): `variant` dolu 5 kayıt

**Epic**

- Run Completer (MVP): aynı `seriesName` + 10 issue (tam run değil, “mini run”)
- Golden Spine: 25 comic + condition dolu oranı %70+
- Archivist: 50 comic + tag dolu oranı %70+

**Legendary**

- Comic Historian: 100 comic + yıl dolu oranı %80+
- Full Run Legend (v2): `runId` alanı eklenince
- Vault of Stories: 250 comic

### 4.2 Figure/Statue Mastery Badges

**Common**

- First Figure: 1 figure ekle
- Shelf Ready: 10 figure ekle
- Display Mode: 10 figure + foto oranı %70+

**Rare**

- Brand Loyalist: aynı brand 10 item
- Scale Keeper: aynı scale 10 item
- Pose Master (MVP): `notes` dolu 20 item

**Epic**

- Curator: 50 figure
- Museum Grade: grade >= 8.5 olan 10 item (grading store ile)
- Statue Hall: 100 figure

**Legendary**

- Legendary Curator: 250 figure
- One Sixth God (MVP): scale == 1:6 olan 50 item
- Hall of Plastic: 500 figure

### 4.3 Die-Cast / Hot Wheels Mastery Badges

**Common**

- First Ride: 1 die-cast ekle
- Pocket Racer: 10 die-cast ekle
- Garage Opened: 25 die-cast

**Rare**

- Series Driver: aynı `line` 20 item
- Color Variant: aynı `name` + farklı `color` 5 kayıt (MVP)
- Loose vs Carded: `cardState` dolu 30 item

**Epic**

- Garage King: 100 die-cast
- Premium Lane: line == Premium / Car Culture toplam 25 (MVP)
- Track Builder: tag dolu oranı %70+ ve 150 item

**Legendary**

- Die-Cast Legend: 250 die-cast
- Red Line Myth (v2): özel seri alanı eklenince
- Full Throttle: 500 die-cast

## 5) Meta & Prestij rozetleri (tüm kategoriler)

**Epic**

- Multi-Class Collector: 20/20/20 (comics/figures/diecast)
- Completionist (MVP): en az 20 rozet aç
- Detail Maniac: 50 item “12+ detail point” tier’ına ulaşsın

**Legendary**

- Grand Archivist: toplam 500 item
- Collector Prime: Mastery’lerin her biri 20+ level
- Living Archive: 1000 item

## 6) Sıralama ve sunum (UX)

- “Rozet Kazanıldı” modalı: 1–2 saniye, kuyrukla göster.
- Rozet ekranı:
  - Üstte Global Level + XP progress
  - Tabs: Global / Comics / Figures / Die-Cast / Meta
  - Locked rozetlerde “ilerleme” göstergesi (örn. 17/50)
- Profil “vitrin”: kullanıcı 3 rozet seçip profile sabitleyebilsin.

## 7) Firestore senkron modeli

Mevcut yapıya uygun öneri:

- `users/{uid}/settings/main`:
  - `badgesState` (global xp/level + unlocked)
  - `badgeEvents` (event flag’leri)
  - `mastery` (3 kategori xp/level)
  - `itemMilestones` (opsiyonel; büyürse ayrı doc’a taşınır)

## 8) MVP sırası (en hızlı değer)

1. Event + anti-spam milestone altyapısı
2. Global XP + Mastery XP
3. “Detail points” ve item update eventleri
4. Badge ağaçları (Common/Rare) + ilerleme göstergesi
5. Prestige
