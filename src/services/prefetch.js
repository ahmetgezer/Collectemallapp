// Ağ/Pil farkındalıklı prefetch yardımcıları (Root'a dokunmadan)
// Expo modülleri mevcutsa kullanır; yoksa güvenli varsayılanlar ile çalışır.

let Battery;
let Network;
try {
  Battery = require('expo-battery');
} catch {}
try {
  Network = require('expo-network');
} catch {}

// Ağ/pil durumuna göre prefetch kararı
export async function shouldPrefetch() {
  // Varsayılan: dikkatli davran (yalnızca Wi‑Fi + orta/yüksek pil)
  let isWifi = true;
  let batteryLevel = 0.7;
  let isLowPower = false;

  try {
    if (Network && Network.getNetworkStateAsync) {
      const ns = await Network.getNetworkStateAsync();
      isWifi = !!ns.isConnected && ns.type === Network.NetworkStateType.WIFI;
    }
  } catch {}

  try {
    if (Battery && Battery.getBatteryLevelAsync) {
      batteryLevel = await Battery.getBatteryLevelAsync();
    }
    if (Battery && Battery.isLowPowerModeEnabledAsync) {
      isLowPower = await Battery.isLowPowerModeEnabledAsync();
    }
  } catch {}

  // Kurallar: düşük güç modunda veya pil < 30% ise kapat
  if (isLowPower || batteryLevel < 0.3) return false;
  // Hücreselde (Wi‑Fi değil) kapat
  if (!isWifi) return false;
  return true;
}

// İsteğe bağlı: haberleri önceden ısıt
import { getCachedComicNews, loadNewsFromFeeds } from './comicNews';
export async function prefetchNews() {
  const ok = await shouldPrefetch();
  if (!ok) return { skipped: true };

  // Cache'i anında oku ve arkaplanda yenile
  const initial = await getCachedComicNews();
  // Arkaplanda yenile (await etmek zorunda değiliz)
  try {
    await loadNewsFromFeeds();
  } catch {}
  return { skipped: false, initialCount: Array.isArray(initial) ? initial.length : 0 };
}
