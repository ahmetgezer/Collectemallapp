import React from 'react';
import { ActivityIndicator, Animated, Image, Text, View } from 'react-native';
import { initials, stringToColor } from '../theme/colors';

const Cover = React.memo(
  function Cover({ uri, title, theme, ratio = 2 / 3, rounded = 8 }) {
    const fallback = !uri;
    const [loading, setLoading] = React.useState(true);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      if (!loading) {
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    }, [loading, fadeAnim]);

    const handleLoadEnd = React.useCallback(() => {
      setLoading(false);
    }, []);

    return (
      <View
        style={{
          width: '100%',
          aspectRatio: ratio,
          borderRadius: rounded,
          overflow: 'hidden',
          backgroundColor: fallback ? stringToColor(title || 'K') : theme.line,
        }}
      >
        {uri ? (
          <>
            <Animated.View style={{ opacity: fadeAnim, width: '100%', height: '100%' }}>
              <Image
                source={{ uri }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
                onLoadEnd={handleLoadEnd}
              />
            </Animated.View>
            {loading && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: theme.line,
                }}
              >
                <ActivityIndicator color={theme.primary} />
              </View>
            )}
          </>
        ) : (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 22 }}>
              {initials(title || 'Kapak')}
            </Text>
          </View>
        )}
      </View>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.uri === nextProps.uri &&
      prevProps.title === nextProps.title &&
      prevProps.theme.line === nextProps.theme.line &&
      prevProps.ratio === nextProps.ratio &&
      prevProps.rounded === nextProps.rounded
    );
  }
);

export default Cover;
