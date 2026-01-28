import { Image as ExpoImage } from 'expo-image';
import React from 'react';
import { View } from 'react-native';

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedSmartImage = [ExpoImage, React, View];

export default function SmartImage({
  uri,
  style,
  contentFit = 'cover',
  cachePolicy = 'memory-disk',
  transition = 120,
  placeholder,
  placeholderContentFit = 'cover',
  recyclingKey,
}) {
  if (!uri) return <View style={style} />;

  return (
    <ExpoImage
      source={{ uri }}
      style={style}
      contentFit={contentFit}
      cachePolicy={cachePolicy}
      transition={transition}
      placeholderContentFit={placeholderContentFit}
      placeholder={placeholder}
      recyclingKey={recyclingKey}
    />
  );
}
