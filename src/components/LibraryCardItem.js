import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import i18n from '../i18n';
import Chip from './AppChip';
import Cover from './AppCover';
import { Badge } from './UIComponents';

const TURKISH_LETTERS = /[a-zçğıöşü]/i;
const ACRONYMS = ['DC', 'TPB', 'ISBN', 'CGC', 'USA', 'UK', 'EU'];

function toTitleCase(value, locale) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const lower = raw.toLocaleLowerCase(locale);
  let result = '';
  let shouldCapitalize = true;

  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i];
    if (shouldCapitalize && TURKISH_LETTERS.test(ch)) {
      result += ch.toLocaleUpperCase(locale);
      shouldCapitalize = false;
    } else {
      result += ch;
    }

    if (/[\\s\\-–—\\/|:;,.!?()\\[\\]{}'"…]/.test(ch)) {
      shouldCapitalize = true;
    }
  }

  ACRONYMS.forEach((acronym) => {
    const re = new RegExp(`\\b${acronym.toLowerCase()}\\b`, 'g');
    result = result.replace(re, acronym);
  });

  return result;
}

const styles = {
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  listCoverWrap: {
    width: 80,
    borderRadius: 12,
    padding: 2,
    borderWidth: 1,
  },
  listMeta: {
    flex: 1,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  listSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  listDescription: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 6,
  },
  listChips: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    gap: 6,
    marginTop: 8,
  },
  listFavButton: {
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  listCardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(200, 178, 178, 0)',
  },
  listCardImage: {
    borderRadius: 16,
  },
};

const CardItem = React.memo(
  function CardItem({
    item,
    isComics,
    collectionTypeOverride,
    mode,
    theme,
    isFav,
    onPress,
    onToggleFav,
  }) {
    const caseLocale = i18n?.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
    const title = isComics
      ? item.title || `(${i18n.t('common.noTitle')})`
      : item.name || `(${i18n.t('common.unnamed')})`;
    const titleText = toTitleCase(title, caseLocale);

    const handlePress = React.useCallback(() => {
      onPress?.();
    }, [onPress]);

    const handleToggleFav = React.useCallback(() => {
      onToggleFav?.();
    }, [onToggleFav]);

    if (mode === 'list') {
      const itemType =
        collectionTypeOverride || item?.collectionType || (isComics ? 'comics' : 'collectible');
      const listCardBackgroundImage = theme?.comicsCardListBackgroundImage;
      const listCardOverlayColor = theme?.comicsCardListOverlay ?? 'rgba(9, 12, 30, 0.55)';
      const listCardBaseColor = theme?.comicsCardListBaseColor ?? theme.card;
      const listCardBorderColor = theme?.comicsCardListBorderColor ?? theme.line;
      const listCardBorderWidth = theme?.comicsCardListBorderWidth ?? styles.rowCard.borderWidth;
      const description = String(item?.info || item?.description || item?.notes || '').trim();

      const chips = (() => {
        const entries = [];
        if (itemType === 'comics') {
          if (item?.readStatus) {
            const s = String(item.readStatus).toLowerCase();
            const tone =
              s.includes('okundu') || s === 'read'
                ? 'success'
                : s.includes('okunmad') || s === 'unread'
                  ? 'danger'
                  : s.includes('okunuyor') || s === 'reading'
                    ? 'warning'
                    : 'info';
            entries.push({ label: String(item.readStatus), tone });
          }
          if (item?.publisher) entries.push({ label: String(item.publisher), tone: 'teal' });
          if (item?.format) entries.push({ label: String(item.format), tone: 'purple' });
        } else if (itemType === 'manga') {
          if (item?.readStatus) {
            const s = String(item.readStatus).toLowerCase();
            const tone =
              s.includes('okundu') || s === 'read'
                ? 'success'
                : s.includes('okunmad') || s === 'unread'
                  ? 'danger'
                  : s.includes('okunuyor') || s === 'reading'
                    ? 'warning'
                    : 'info';
            entries.push({ label: String(item.readStatus), tone });
          }
          if (item?.publisher || item?.publisherJP) {
            entries.push({
              label: String(item.publisher || item.publisherJP),
              tone: 'teal',
            });
          }
          if (item?.edition) entries.push({ label: String(item.edition), tone: 'purple' });
          if (item?.demographic) entries.push({ label: String(item.demographic), tone: 'info' });
        } else if (itemType === 'cards') {
          const gameLabel = String(item?.game || '').trim();
          const rarityLabel = String(item?.rarity || '').trim();
          const setName = String(item?.setName || '').trim();
          const setCode = String(item?.setCode || '')
            .trim()
            .toUpperCase();
          const cardNo = String(item?.cardNumber || '').trim();
          const setOrCode = setName || setCode;
          const setLabel = setOrCode && cardNo
            ? `${setOrCode} • #${cardNo}`
            : setOrCode || (cardNo ? `#${cardNo}` : '');

          if (gameLabel) entries.push({ label: gameLabel, tone: 'teal' });
          if (setLabel) entries.push({ label: setLabel, tone: 'purple' });
          if (rarityLabel) entries.push({ label: rarityLabel, tone: 'success' });
        } else {
          if (item?.brand) entries.push({ label: String(item.brand), tone: 'teal' });
          if (item?.line || item?.series) {
            entries.push({ label: String(item.line || item.series), tone: 'purple' });
          }
          if (item?.scale) entries.push({ label: String(item.scale), tone: 'info' });
        }
        return entries.filter((entry) => String(entry.label || '').trim()).slice(0, 3);
      })();

      const listContent = (
        <>
          <View
            style={[
              styles.listCoverWrap,
              {
                borderColor: listCardBorderColor,
                backgroundColor: theme.bg,
              },
            ]}
          >
            <Cover uri={item.image} title={titleText} theme={theme} rounded={10} />
          </View>
          <View style={[styles.listMeta, { marginLeft: 12 }]}>
            <Text style={[styles.listTitle, { color: theme.text }]} numberOfLines={2}>
              {titleText}
            </Text>
            {!!description && (
              <Text style={[styles.listDescription, { color: theme.sub }]} numberOfLines={2}>
                {description}
              </Text>
            )}
            {!!chips.length && (
              <View style={styles.listChips}>
                {chips.map((chip, idx) => (
                  <Badge
                    key={`${chip.label}-${idx}`}
                    label={chip.label}
                    tone={chip.tone}
                    theme={theme}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      marginRight: 0,
                      marginBottom: 0,
                      alignSelf: 'stretch',
                      paddingHorizontal: 6,
                    }}
                    textStyle={{ textAlign: 'center' }}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  />
                ))}
              </View>
            )}
          </View>
          <Pressable
            onPress={handleToggleFav}
            style={[
              styles.listFavButton,
              {
                borderColor: listCardBorderColor,
                backgroundColor: theme.bg,
                marginTop: 2,
              },
            ]}
          >
            <Feather name="heart" size={18} color={isFav ? theme.danger : theme.sub} />
          </Pressable>
        </>
      );

      const listCardStyle = [
        styles.rowCard,
        {
          backgroundColor: listCardBackgroundImage ? 'transparent' : listCardBaseColor,
          borderColor: listCardBorderColor,
          borderWidth: listCardBorderWidth,
          borderRadius: 16,
          alignItems: 'flex-start',
          overflow: 'hidden',
        },
      ];

      return (
        <Pressable onPress={handlePress}>
          {listCardBackgroundImage ? (
            <ImageBackground
              source={listCardBackgroundImage}
              style={listCardStyle}
              imageStyle={styles.listCardImage}
              resizeMode="cover"
            >
              <View
                pointerEvents="none"
                style={[styles.listCardOverlay, { backgroundColor: listCardOverlayColor }]}
              />
              {listContent}
            </ImageBackground>
          ) : (
            <View style={listCardStyle}>{listContent}</View>
          )}
        </Pressable>
      );
    }

    if (mode === 'grid') {
      return (
        <Pressable onPress={handlePress} style={{ flex: 1 }}>
          <View
            style={{
              borderWidth: 1,
              borderRadius: 12,
              padding: 8,
              borderColor: theme.line,
              backgroundColor: theme.card,
            }}
          >
            <View style={{ position: 'relative' }}>
              <Cover uri={item.image} title={titleText} theme={theme} />
              <Pressable
                onPress={handleToggleFav}
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  paddingHorizontal: 6,
                  paddingVertical: 4,
                  transform: [{ scale: 1.25 }],
                  borderRadius: 999,
                  backgroundColor: theme.card,
                  borderWidth: 1,
                  borderColor: theme.line,
                }}
              >
                <Feather name="heart" size={14} color={isFav ? theme.danger : theme.sub} />
              </Pressable>
            </View>
            <Text
              style={{
                color: theme.text,
                fontWeight: '700',
                marginTop: 6,
              }}
              numberOfLines={2}
            >
              {titleText}
            </Text>
          </View>
        </Pressable>
      );
    }

    // covers-only
    return (
      <Pressable onPress={handlePress} style={{ flex: 1 }}>
        <View style={{ position: 'relative' }}>
          <Cover uri={item.image} title={titleText} theme={theme} />
          <Pressable
            onPress={handleToggleFav}
            style={{
              position: 'absolute',
              top: 6,
              right: 6,
              paddingHorizontal: 6,
              paddingVertical: 3,
              transform: [{ scale: 1.25 }],
              borderRadius: 999,
              backgroundColor: theme.card,
              borderWidth: 1,
              borderColor: theme.line,
            }}
          >
            <Feather name="heart" size={14} color={isFav ? theme.danger : theme.sub} />
          </Pressable>
        </View>
      </Pressable>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.item.id === nextProps.item.id &&
      prevProps.mode === nextProps.mode &&
      prevProps.isFav === nextProps.isFav &&
      prevProps.theme.card === nextProps.theme.card
    );
  }
);

export default CardItem;
