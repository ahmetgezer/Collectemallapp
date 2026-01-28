/\*\*

- ENTEGRASYON ÖRNEĞI - Paylaşım özelliğini mevcut komponentlere eklemek
-
- Bu dosya örnek gösterir; kendi komponentlerinize uyarlayın
  \*/

// ============================================
// 1️⃣ ComicDetails.js örneği
// ============================================

/\*
import { useState } from 'react';
import ShareModal from '../components/ShareModal';

export default function ComicDetails({
it, // mevcut item
theme,
onBack,
onEdit,
onDelete,
onToggleFav,
// ... diğer props
}) {
const [shareModalVisible, setShareModalVisible] = useState(false);

return (
<ScrollView>
{/_ Mevcut içerik _//\*}

      {/* Modern Mini Action Buttons *//*}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: 10,
          marginTop: 16,
          marginBottom: 8,
        }}
      >
        {/* Düzenle *//*}
        <Pressable onPress={onEdit}>
          <Feather name="edit-3" size={16} color={theme.sub} />
        </Pressable>

        {/* Favori *//*}
        <Pressable onPress={onToggleFav}>
          <Feather
            name="heart"
            size={16}
            color={isFav ? '#e11d48' : theme.sub}
          />
        </Pressable>

        {/* ✨ YENİ: Paylaş *//*}
        <Pressable onPress={() => setShareModalVisible(true)}>
          <Feather name="share-2" size={16} color={theme.sub} />
        </Pressable>

        {/* Sil *//*}
        <Pressable onPress={onDelete}>
          <Feather name="trash-2" size={16} color={theme.sub} />
        </Pressable>
      </View>

      {/* Modal *//*}
      <ShareModal
        visible={shareModalVisible}
        items={[it]}
        itemType="comic"
        onClose={() => setShareModalVisible(false)}
        theme={theme}
      />
    </ScrollView>

);
}
\*/

// ============================================
// 2️⃣ App.js / Navigation kurulumu örneği
// ============================================

/\*
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SharedShowcase from './src/screens/SharedShowcase';
import { useShareDeepLink } from './src/hooks/useShareDeepLink';

const Stack = createNativeStackNavigator();

export default function Navigation() {
const navigation = useRef(null);

// Deep link handler
useShareDeepLink(navigation.current);

return (
<NavigationContainer ref={navigation}>
<Stack.Navigator>
{/_ Diğer ekranlar _//\*}

        {/* ✨ YENİ: Paylaşılmış Vitrin Ekranı *//*}
        <Stack.Screen
          name="SharedShowcase"
          component={SharedShowcase}
          options={{
            headerShown: false,
            animationEnabled: true,
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>

);
}
\*/

// ============================================
// 3️⃣ Bulk/List ekranında entegrasyon
// ============================================

/\*
import { useState } from 'react';
import { FlatList, Pressable } from 'react-native';
import ShareModal from '../components/ShareModal';

export default function ComicsList({ comics, theme }) {
const [selectedItems, setSelectedItems] = useState([]);
const [shareModalVisible, setShareModalVisible] = useState(false);

const handleSelectItem = (comic) => {
setSelectedItems(prev => {
if (prev.find(c => c.id === comic.id)) {
return prev.filter(c => c.id !== comic.id);
}
return [...prev, comic];
});
};

return (
<View style={{ flex: 1 }}>
<FlatList
data={comics}
renderItem={({ item }) => (
<Pressable
onPress={() => handleSelectItem(item)}
style={{
              backgroundColor: selectedItems.find(c => c.id === item.id)
                ? theme.primary
                : theme.card,
            }} >
{/_ Comic item _//\*}
</Pressable>
)}
/>

      {/* Seçili varsa paylaş butonu *//*}
      {selectedItems.length > 0 && (
        <View style={{ padding: 12 }}>
          <Pressable
            onPress={() => setShareModalVisible(true)}
            style={{ backgroundColor: theme.primary, padding: 12, borderRadius: 8 }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center' }}>
              📤 {selectedItems.length} öğeyi Paylaş
            </Text>
          </Pressable>
        </View>
      )}

      {/* Modal *//*}
      <ShareModal
        visible={shareModalVisible}
        items={selectedItems}
        itemType="comic"
        onClose={() => {
          setShareModalVisible(false);
          setSelectedItems([]);
        }}
        theme={theme}
      />
    </View>

);
}
\*/

// ============================================
// 4️⃣ Ayarlar ekranında paylaşımları yönetme
// ============================================

/\*
import { useShareStore } from '../store/slices/shareSlice';
import { isShareValid } from '../utils/shareUtils';

export default function ShareSettings({ theme }) {
const shares = useShareStore(state => state.getAllShares());
const deleteShare = useShareStore(state => state.deleteShare);

return (
<ScrollView>
<Text style={{ fontSize: 16, fontWeight: '800', padding: 12 }}>
📤 Aktif Paylaşımlar
</Text>

      {shares.filter(isShareValid).map(share => (
        <View
          key={share.id}
          style={{
            backgroundColor: theme.card,
            borderRadius: 8,
            padding: 12,
            marginBottom: 8,
            marginHorizontal: 12,
          }}
        >
          <Text style={{ fontWeight: '700', color: theme.text }}>
            {share.title}
          </Text>
          <Text style={{ color: theme.sub, fontSize: 12 }}>
            {share.items.length} öğe • {new Date(share.createdAt).toLocaleDateString()}
          </Text>

          <Pressable
            onPress={() => deleteShare(share.id)}
            style={{
              marginTop: 8,
              paddingVertical: 6,
              paddingHorizontal: 10,
              backgroundColor: '#fee2e2',
              borderRadius: 6,
            }}
          >
            <Text style={{ color: '#dc2626', fontWeight: '600' }}>
              🗑️ Sil
            </Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>

);
}
\*/

export const INTEGRATION_NOTES = `
✅ Tamamlanan:

- useShareStore (Zustand store)
- shareUtils (link, hash, validation)
- ShareModal (UI)
- SharedShowcase (vitrin)
- useShareDeepLink (deep link handler)
- store/index.js (export)

🔧 Sonraki Adımlar:

1. Deep link desteğini app.json'a ekleyin:
   "plugins": [
   ["expo-build-properties", {
   "ios": {
   "infoPlist": {
   "CFBundleURLTypes": [{
   "CFBundleURLSchemes": ["celapp"]
   }]
   }
   }
   }]
   ]

2. Mevcut komponentlere ShareModal entegre edin
3. Navigation'a SharedShowcase ekleyin
4. useShareDeepLink'i App.js'de kullanın

5. AsyncStorage verilerinin bakuplarını test edin
6. Backend entegrasyonu yapın (sunucu-tarafı şifre doğrulaması)
   `;
