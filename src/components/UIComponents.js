/* eslint-disable no-unused-vars */
import { Text, TouchableOpacity, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
/* eslint-enable no-unused-vars */
import { fmtMoney } from '../utils/currency';

/**
 * ValuePill - Displays a formatted money amount in a pill-shaped container
 */
export function ValuePill({ amount = 0, ccy = 'TRY', theme }) {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: theme.chip,
        marginTop: 6,
        marginLeft: 6,
      }}
    >
      <Text style={{ color: theme.text, fontSize: 12, fontWeight: '800' }}>
        {fmtMoney(amount, ccy)}
      </Text>
    </View>
  );
}

/**
 * Separator - Simple horizontal line divider
 */
export function Separator({ theme }) {
  return <View style={{ height: 1, backgroundColor: theme.line }} />;
}

/**
 * TabBtn - Tab button for switching between views
 */
export function TabBtn({ label, active, onPress, theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderBottomWidth: 2,
        borderBottomColor: active ? theme.primary : 'transparent',
      }}
    >
      <Text
        style={{
          color: active ? theme.primary : theme.sub,
          fontWeight: active ? '700' : '400',
          fontSize: 14,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/**
 * SimpleTabBar - Horizontal tab bar with multiple tabs
 */
export function SimpleTabBar({ theme, tabs = [], activeKey }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: theme.line,
        backgroundColor: theme.card,
      }}
    >
      {tabs.map((t) => (
        <TabBtn
          key={t.key}
          label={t.label}
          active={t.key === activeKey}
          onPress={t.onPress}
          theme={theme}
        />
      ))}
    </View>
  );
}

/**
 * MenuHeader - Header for menu/drawer with back button and close button
 */
export function MenuHeader({ title, canBack, onBack, onClose, theme }) {
  const { useTranslation } = require('react-i18next');
  const { t } = useTranslation();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.line,
      }}
    >
      {canBack && (
        <TouchableOpacity onPress={onBack} style={{ paddingHorizontal: 12 }}>
          <Text style={{ color: theme.text, fontSize: 18 }}>{'\u2039'}</Text>
        </TouchableOpacity>
      )}
      <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700', flex: 1 }}>
        {title || t('menu.title')}
      </Text>
      {onClose && (
        <TouchableOpacity onPress={onClose} style={{ paddingHorizontal: 12 }}>
          <Text style={{ color: theme.text, fontSize: 18 }}>{'\u2715'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/**
 * MenuGridBtn - Grid button for menu options with icon and label
 */
export function MenuGridBtn({ icon, label, onPress, theme }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        aspectRatio: 1,
        backgroundColor: theme.card,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
      }}
    >
      <Text style={{ fontSize: 32, marginBottom: 8 }}>{icon}</Text>
      <Text
        style={{
          color: theme.text,
          fontSize: 12,
          textAlign: 'center',
          fontWeight: '600',
        }}
        numberOfLines={2}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

/**
 * Badge - Colored badge label with different tones
 */
export function Badge({
  label,
  tone = 'info',
  theme,
  style,
  textStyle,
  numberOfLines,
  ellipsizeMode,
}) {
  const defaultTones = {
    info: { bg: theme.primary + '20', text: theme.primary },
    success: { bg: theme.success + '20', text: theme.success },
    danger: { bg: theme.danger + '20', text: theme.danger },
    warning: { bg: '#F59E0B20', text: '#ffffff' },
    purple: { bg: '#8B5CF620', text: '#ffffff' },
    teal: { bg: '#14B8A620', text: '#ffffff' },
  };

  const toneColors = {
    ...defaultTones,
    ...(theme?.badgeTones || {}),
  };

  const colors = toneColors[tone] || toneColors.info || defaultTones.info;

  return (
    <View
      style={[
        {
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 4,
          backgroundColor: colors.bg,
          alignSelf: 'flex-start',
          marginRight: 8,
          marginBottom: 6,
        },
        style,
      ]}
    >
      <Text
        style={[{ color: colors.text, fontSize: 11, fontWeight: '600' }, textStyle]}
        numberOfLines={numberOfLines}
        ellipsizeMode={ellipsizeMode}
      >
        {label}
      </Text>
    </View>
  );
}

/**
 * StatTile - Statistics tile with icon, label and value
 */
export function StatTile({ theme, label, value, icon, renderExtra }) {
  return (
    <View
      style={{
        flex: 1,
        borderWidth: 1,
        borderColor: theme.line,
        backgroundColor: theme.bg,
        borderRadius: 12,
        padding: 10,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
        <Text style={{ color: theme.sub, fontSize: 12 }}>{label}</Text>
      </View>
      <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginTop: 4 }}>
        {value}
      </Text>
      {typeof renderExtra === 'function' ? (
        <View style={{ marginTop: 6 }}>{renderExtra()}</View>
      ) : null}
    </View>
  );
}

/**
 * ProgressBar - Simple horizontal progress bar
 */
export function ProgressBar({ theme, percent = 0 }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <View
      style={{
        height: 8,
        borderRadius: 999,
        backgroundColor: theme.line,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${p}%`,
          height: 8,
          borderRadius: 999,
          backgroundColor: theme.primary,
        }}
      />
    </View>
  );
}
