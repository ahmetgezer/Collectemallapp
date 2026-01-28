import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function ReadMoreText({
  text,
  numberOfLines = 4,
  expanded: controlledExpanded,
  onExpandedChange,
  theme,
  textStyle,
  linkStyle,
  containerStyle,
}) {
  const { t } = useTranslation();
  const [uncontrolledExpanded, setUncontrolledExpanded] = React.useState(false);
  const expanded = controlledExpanded ?? uncontrolledExpanded;
  const setExpanded = React.useCallback(
    (next) => {
      if (typeof onExpandedChange === 'function') onExpandedChange(next);
      if (controlledExpanded == null) setUncontrolledExpanded(next);
    },
    [controlledExpanded, onExpandedChange]
  );

  const [isTruncated, setIsTruncated] = React.useState(false);
  const onVisibleTextLayout = React.useCallback(
    (e) => {
      if (expanded) return;

      const lines = e?.nativeEvent?.lines;
      if (!Array.isArray(lines) || !lines.length) return;

      if (lines.length < numberOfLines) {
        setIsTruncated((prev) => (prev ? false : prev));
        return;
      }

      const fullNoWhitespace = String(text).replace(/\s+/g, '');
      const renderedNoWhitespace = lines
        .map((line) => line.text)
        .join('')
        .replace(/\s+/g, '');

      const nextIsTruncated = renderedNoWhitespace.length < fullNoWhitespace.length;
      setIsTruncated((prev) => (prev === nextIsTruncated ? prev : nextIsTruncated));
    },
    [expanded, numberOfLines, text]
  );

  const hasMore = isTruncated;

  const toggle = React.useCallback(() => {
    setExpanded(!expanded);
  }, [expanded, setExpanded]);

  const linkColor = theme?.primary || '#2563eb';

  if (!text) return null;

  return (
    <View style={[{ position: 'relative' }, containerStyle]}>
      <Text
        style={textStyle}
        numberOfLines={expanded ? undefined : numberOfLines}
        onTextLayout={onVisibleTextLayout}
      >
        {text}
      </Text>

      {hasMore ? (
        <Pressable
          onPress={toggle}
          hitSlop={8}
          style={({ pressed }) => ({
            alignSelf: 'flex-start',
            marginTop: 8,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Text style={[{ color: linkColor, fontWeight: '800' }, linkStyle]}>
            {expanded ? t('common.readLess') : t('common.readMore')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
