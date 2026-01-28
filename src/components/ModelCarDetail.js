// src/components/ModelCarDetail.js

import ValueTrendChart from './ValueTrendChart';
import { useTranslation } from 'react-i18next';

export default function ModelCarDetail({
  car,
  theme,
  isFav,
  onBack,
  onEdit,
  onDelete,
  onToggleFav,
  fx, // ✅ EKLEYIN: fx prop olarak gelmelidir
  displayCcy = 'TRY', // ✅ EKLEYIN: displayCcy prop
}) {
  if (!car) return null;

  const { t } = useTranslation();

  // ✅ Fiyat gösterimi için helper
  const formatPrice = (usd, try_) => {
    if (!usd && !try_) return '-';
    const parts = [];
    if (usd) parts.push(`${usd} $`);
    if (try_) parts.push(`${try_} ₺`);
    return parts.join(' / ');
  };

  const InfoRow = ({ label, value }) =>
    !value ? null : (
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 4,
        }}
      >
        <Text style={{ color: theme.sub, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: theme.text }}>{value}</Text>
      </View>
    );

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 80 }}>
      {/* Üst bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <Pressable
          onPress={onBack}
          style={{
            paddingVertical: 6,
            paddingHorizontal: 10,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: theme.line,
            marginRight: 10,
          }}
        >
          <Text style={{ color: theme.sub }}>{t('common.back')}</Text>
        </Pressable>
        <Text
          style={{
            color: theme.text,
            fontWeight: '800',
            fontSize: 18,
            flex: 1,
          }}
          numberOfLines={1}
        >
          {car.name}
        </Text>
      </View>

      {/* Kapak + temel info */}
      <View style={{ alignItems: 'center', marginBottom: 16 }}>
        <View style={{ width: 220 }}>
          <Cover uri={car.image} title={car.name} theme={theme} ratio={3 / 2} />
        </View>
        <Text
          style={{
            marginTop: 50,
            color: theme.sub,
            fontSize: 14,
          }}
        >
          {car.brand} {car.line ? `• ${car.line}` : ''} {car.series ? `• ${car.series}` : ''}
        </Text>
      </View>

      {/* Üçlü ikon bar (edit / fav / sil) */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'flex-end',
          marginBottom: 10,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            gap: 6,
            padding: 4,
            borderRadius: 999,
            backgroundColor: theme.bgAlt || theme.bg,
          }}
        >
          <Pressable
            onPress={onEdit}
            style={({ pressed }) => ({
              padding: 6,
              borderRadius: 999,
              backgroundColor: pressed ? theme.card : 'transparent',
            })}
          >
            <Feather name="edit-3" size={16} color={theme.sub} />
          </Pressable>

          <Pressable
            onPress={onToggleFav}
            style={({ pressed }) => ({
              padding: 6,
              borderRadius: 999,
              backgroundColor: pressed ? theme.card : 'transparent',
            })}
          >
            <Feather name="heart" size={16} color={isFav ? '#e11d48' : theme.sub} />
          </Pressable>

          <Pressable
            onPress={onDelete}
            style={({ pressed }) => ({
              padding: 6,
              borderRadius: 999,
              backgroundColor: pressed ? theme.card : 'transparent',
            })}
          >
            <Feather name="trash-2" size={16} color={theme.sub} />
          </Pressable>
        </View>
      </View>

      {/* Bilgiler kartı */}
      <View
        style={{
          backgroundColor: theme.card,
          borderRadius: 14,
          padding: 12,
          borderWidth: 1,
          borderColor: theme.line,
          marginBottom: 12,
        }}
      >
        <InfoRow label={t('details.fields.brand')} value={car.brand} />
        <InfoRow label={t('details.fields.line')} value={car.line} />
        <InfoRow label={t('details.fields.subSeries')} value={car.series} />
        <InfoRow label={t('details.fields.year')} value={car.year} />
        <InfoRow label={t('details.fields.scale')} value={car.scale} />
        <InfoRow label={t('details.fields.category')} value={car.category} />
        <InfoRow label={t('details.fields.material')} value={car.material} />
        <InfoRow label={t('details.fields.color')} value={car.color} />
        <InfoRow label={t('details.fields.condition')} value={car.condition} />
        <InfoRow label={t('details.fields.card')} value={car.cardState} />
        <InfoRow label={t('details.fields.purchase')} value={car.purchaseType} />
        <InfoRow label={t('details.fields.rating')} value={car.rating} />
        <InfoRow label={t('details.fields.barcode')} value={car.barcode} />
      </View>

      {/* Fiyatlar */}
      {(car.priceUSD ||
        car.valueTRY ||
        car.purchaseUSD ||
        car.purchaseTRY ||
        car.saleUSD ||
        car.saleTRY) && (
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            padding: 12,
            borderWidth: 1,
            borderColor: theme.line,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              color: theme.sub,
              fontWeight: '700',
              marginBottom: 6,
            }}
          >
            {t('details.priceTitle')}
          </Text>
          <InfoRow
            label={t('details.price.valueLabel')}
            value={formatPrice(car.priceUSD, car.valueTRY)}
          />
          <InfoRow
            label={t('details.price.purchaseLabel')}
            value={formatPrice(car.purchaseUSD, car.purchaseTRY)}
          />
          <InfoRow
            label={t('details.price.saleLabel')}
            value={formatPrice(car.saleUSD, car.saleTRY)}
          />
        </View>
      )}

      {/* Notlar / Açıklama */}
      {(car.notes || car.info) && (
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            padding: 12,
            borderWidth: 1,
            borderColor: theme.line,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              color: theme.sub,
              fontWeight: '700',
              marginBottom: 6,
            }}
          >
            {t('details.notesTitle')}
          </Text>
          {!!car.notes && <Text style={{ color: theme.text, marginBottom: 4 }}>{car.notes}</Text>}
          {!!car.info && <Text style={{ color: theme.sub }}>{car.info}</Text>}
        </View>
      )}
      {/* Değer Trend Analizi */}
      <ValueTrendChart valueHistory={car.valueHistory} theme={theme} />
    </ScrollView>
  );
}
