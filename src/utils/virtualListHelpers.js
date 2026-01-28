/* eslint-disable no-unused-vars */
/**
 * Intelligent item renderer for virtual lists
 * Handles selective rendering and memoization strategies
 */
import React from 'react';
import { View } from 'react-native';

/**
 * Wrapper for memoized list items with selective updates
 * Prevents unnecessary re-renders of list items
 */
export const MemoizedListItem = React.memo(
  ({ item, renderItem, index, isFav, theme }) => {
    return <View>{renderItem({ item, index, isFav, theme })}</View>;
  },
  (prevProps, nextProps) => {
    // Custom comparison - return true if props are equal (skip render)
    const itemsEqual =
      prevProps.item?.id === nextProps.item?.id &&
      prevProps.item?.isbn === nextProps.item?.isbn &&
      prevProps.item?.name === nextProps.item?.name &&
      prevProps.isFav === nextProps.isFav;

    const themeEqual = prevProps.theme?.primary === nextProps.theme?.primary;

    return itemsEqual && themeEqual; // If true, skip re-render
  }
);

MemoizedListItem.displayName = 'MemoizedListItem';

/**
 * Batch rendering utility for lists with many items
 * Divides list into chunks and renders progressively
 */
export function createBatchRenderer(items = [], batchSize = 10) {
  return {
    getBatch: (startIndex) => {
      return items.slice(startIndex, startIndex + batchSize);
    },
    getTotalBatches: () => {
      return Math.ceil(items.length / batchSize);
    },
    getNextBatchIndex: (currentIndex) => {
      return Math.min(currentIndex + batchSize, items.length);
    },
  };
}

/**
 * Optimize getItemLayout for better scrolling performance
 * Requires consistent item heights
 */
export function createGetItemLayout(itemHeight = 100) {
  return (data, index) => ({
    length: itemHeight,
    offset: itemHeight * index,
    index,
  });
}

/**
 * Smart list separator that avoids memory issues
 */
export const SmartListSeparator = React.memo(({ height = 12, theme }) => (
  <View style={{ height, backgroundColor: 'transparent' }} />
));

SmartListSeparator.displayName = 'SmartListSeparator';

export default {
  MemoizedListItem,
  createBatchRenderer,
  createGetItemLayout,
  SmartListSeparator,
};
