import Feather from '@expo/vector-icons/Feather';
import { Pressable, Text, View } from 'react-native';
// eslint-disable-next-line no-unused-vars
const __ensureUsedFancy = [Pressable, Text, View, Feather];

function FancyBottomBar({ theme, tabs = [] }) {
  return (
    <View
      style={{
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: theme.card,
        borderTopWidth: 1,
        borderTopColor: theme.line,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
      }}
    >
      {tabs.map((t) => {
        const active = !!t.active;
        const isAddButton = t.key === 'add';

        return (
          <Pressable
            key={t.key}
            onPress={t.onPress}
            accessibilityLabel={t.label}
            style={({ pressed }) => [
              {
                flex: 1,
                alignItems: 'center',
                paddingVertical: 8,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            {isAddButton ? (
              <View style={{ alignItems: 'center' }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: theme.primary,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 4,
                  }}
                >
                  <Feather name={t.icon || 'plus'} size={22} color="#fff" />
                </View>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: theme.primary,
                  }}
                >
                  {t.label}
                </Text>
              </View>
            ) : (
              <>
                <Feather
                  name={t.icon || 'circle'}
                  size={20}
                  color={active ? theme.primary : theme.sub}
                  style={{ marginBottom: 4 }}
                />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: active ? '700' : '500',
                    color: active ? theme.primary : theme.sub,
                  }}
                >
                  {t.label}
                </Text>
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export default FancyBottomBar;
