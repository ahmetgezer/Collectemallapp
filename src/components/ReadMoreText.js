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
  const displayText = React.useMemo(() => {
    const raw = String(text || '').trim();
    if (!raw) return '';
    if (raw.includes('\n')) return raw;
    if (raw.length < 200) return raw;
    const sentences = raw.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
    if (!sentences || sentences.length < 2) return raw;
    const paragraphs = [];
    let current = '';
    let count = 0;
    sentences.forEach((sentence) => {
      const clean = String(sentence).trim();
      if (!clean) return;
      const next = current ? `${current} ${clean}` : clean;
      const nextCount = count + 1;
      if ((next.length >= 220 || nextCount >= 2) && current) {
        paragraphs.push(current.trim());
        current = clean;
        count = 1;
        return;
      }
      current = next;
      count = nextCount;
    });
    if (current) paragraphs.push(current.trim());
    return paragraphs.length > 1 ? paragraphs.join('\n\n') : raw;
  }, [text]);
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

      const fullNoWhitespace = String(displayText).replace(/\s+/g, '');
      const renderedNoWhitespace = lines
        .map((line) => line.text)
        .join('')
        .replace(/\s+/g, '');

      const nextIsTruncated = renderedNoWhitespace.length < fullNoWhitespace.length;
      setIsTruncated((prev) => (prev === nextIsTruncated ? prev : nextIsTruncated));
    },
    [expanded, numberOfLines, displayText]
  );

  const hasMore = isTruncated;

  const toggle = React.useCallback(() => {
    setExpanded(!expanded);
  }, [expanded, setExpanded]);

  const linkColor = theme?.primary || '#2563eb';

  if (!displayText) return null;

  return (
    <View style={[{ position: 'relative' }, containerStyle]}>
      <Text
        style={textStyle}
        numberOfLines={expanded ? undefined : numberOfLines}
        onTextLayout={onVisibleTextLayout}
      >
        {displayText}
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
