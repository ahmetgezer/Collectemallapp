import { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedJSXTags = [Pressable, ScrollView, Switch, Text, View];

function Section({ title, subtitle, open, onToggle, theme, children }) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: theme.line,
        borderRadius: 14,
        backgroundColor: theme.card,
        overflow: 'hidden',
        marginBottom: 12,
      }}
    >
      <Pressable
        onPress={onToggle}
        style={({ pressed }) => [
          {
            paddingHorizontal: 14,
            paddingVertical: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>{title}</Text>
          {!!subtitle && (
            <Text style={{ color: theme.sub, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
        <Text style={{ color: theme.sub, fontSize: 16 }}>{open ? '▾' : '▸'}</Text>
      </Pressable>

      {open && <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>{children}</View>}
    </View>
  );
}

function Row({ label, icon, right, onPress, disabled, theme }) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={!!disabled}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card,
          marginBottom: 8,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 }}>
        {!!icon && <Text style={{ width: 26 }}>{icon}</Text>}
        <Text
          style={{ color: disabled ? theme.sub : theme.text, fontWeight: '700' }}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
      {right}
    </Pressable>
  );
}

function SwitchRow({ label, icon, value, onValueChange, theme }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.line,
        backgroundColor: theme.card,
        marginBottom: 8,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 }}>
        {!!icon && <Text style={{ width: 26 }}>{icon}</Text>}
        <Text style={{ color: theme.text, fontWeight: '700' }} numberOfLines={2}>
          {label}
        </Text>
      </View>
      <Switch
        value={!!value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.line, true: theme.primary }}
        thumbColor={value ? theme.bg : theme.subtext}
      />
    </View>
  );
}

// eslint-disable-next-line no-unused-vars
const __ensureUsedJSXComponents = [Section, Row, SwitchRow];

export default function AccordionMenu(props) {
  const { t } = useTranslation();
  const {
    theme,
    onClose,
    onChangeType,
    onOpenFilters,
    onDedupe,
    onOpenReminders,
    onOpenInventory,
    cloudConnected,
    cloudUserEmail,
    cloudBusy,
    onCloudConnect,
    onCloudDisconnect,
    onCloudSyncNow,
    onCloudRestore,
    autoCloudSyncEnabled,
    onToggleAutoCloudSync,
    driveConnected,
    driveBusy,
    onDriveConnect,
    onDriveDisconnect,
    onDriveBackup,
    onDriveRestore,
    onSetThemeLight,
    onSetThemeDark,
    onSetThemeGeek,
    setView,
  } = props;

  const [open, setOpen] = useState({
    type: false,
    tools: false,
    backup: false,
    view: false,
  });

  return (
    <View style={{ flex: 1, backgroundColor: theme.card }}>
      <View
        style={{
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: theme.line,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Text style={{ color: theme.text, fontWeight: '900', fontSize: 18 }}>
          {t('menu.title')}
        </Text>
        <Pressable onPress={onClose} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
          <Text style={{ color: theme.sub, fontWeight: '800' }}>{t('common.close')} ✕</Text>
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1, padding: 12 }} contentContainerStyle={{ paddingBottom: 40 }}>
        <Section
          title={t('menu.type.title')}
          subtitle={t('menu.type.subtitle')}
          open={open.type}
          onToggle={() => setOpen((s) => ({ ...s, type: !s.type }))}
          theme={theme}
        >
          <Row
            icon={'\u{1F9F8}'}
            label={t('menu.type.figures')}
            onPress={() => onChangeType?.('figures')}
            theme={theme}
          />
          <Row
            icon={'\u{1F4DA}'}
            label={t('menu.type.comics')}
            onPress={() => onChangeType?.('comics')}
            theme={theme}
          />
          <Row
            icon={'\u{1F0CF}'}
            label={t('menu.type.cards')}
            onPress={() => onChangeType?.('cards')}
            theme={theme}
          />
          <Row
            icon={'\u{1F4D6}'}
            label={t('menu.type.manga')}
            onPress={() => onChangeType?.('manga')}
            theme={theme}
          />
          <Row
            icon={'\u{1F697}'}
            label={t('menu.type.modelcars')}
            onPress={() => onChangeType?.('modelcars')}
            theme={theme}
          />
        </Section>

        <Section
          title={t('menu.tools.title')}
          subtitle={t('menu.tools.subtitle')}
          open={open.tools}
          onToggle={() => setOpen((s) => ({ ...s, tools: !s.tools }))}
          theme={theme}
        >
          <Row
            icon={'\u{1F496}'}
            label={t('menu.tools.wishlist')}
            onPress={() => {
              onClose?.();
              setView?.('wishlist');
            }}
            theme={theme}
          />
          <Row
            icon={'\u{23F0}'}
            label={t('menu.tools.reminders')}
            onPress={onOpenReminders}
            theme={theme}
          />
          <Row
            icon={'\u{1F9F0}'}
            label={t('menu.tools.inventory')}
            onPress={onOpenInventory}
            theme={theme}
          />
          <Row
            icon={'\u{1F9E9}'}
            label={t('menu.tools.dedupe')}
            onPress={onDedupe}
            theme={theme}
          />
          <Row
            icon={'\u{1F50E}'}
            label={t('menu.tools.filters')}
            onPress={onOpenFilters}
            theme={theme}
          />
          <Row
            icon={'\u{1F9F8}'}
            label={t('menu.tools.figureGlossary')}
            onPress={() => {
              onClose?.();
              setView?.('figureGlossary');
            }}
            theme={theme}
          />
          <Row
            icon={'\u{1F4D8}'}
            label={t('menu.tools.comicGlossary')}
            onPress={() => {
              onClose?.();
              setView?.('comicGlossary');
            }}
            theme={theme}
          />
          <Row
            icon={'\u{1F698}'}
            label={t('menu.tools.modelcarGlossary')}
            onPress={() => {
              onClose?.();
              setView?.('modelcarGlossary');
            }}
            theme={theme}
          />
          <Row
            icon={'\u{1F4D7}'}
            label={t('menu.tools.mangaGlossary')}
            onPress={() => {
              onClose?.();
              setView?.('mangaGlossary');
            }}
            theme={theme}
          />
          <Row
            icon={'\u{1F0CF}'}
            label={t('menu.tools.cardGlossary')}
            onPress={() => {
              onClose?.();
              setView?.('cardGlossary');
            }}
            theme={theme}
          />
        </Section>

        <Section
          title={t('menu.backup.title')}
          subtitle={t('menu.backup.subtitle')}
          open={open.backup}
          onToggle={() => setOpen((s) => ({ ...s, backup: !s.backup }))}
          theme={theme}
        >
          {/* Cloud sync (Firebase) */}
          <View style={{ paddingHorizontal: 4, paddingBottom: 6 }}>
            <Text style={{ color: theme.sub, fontSize: 12, lineHeight: 16 }}>
              {cloudConnected ? t('menu.cloud.helpConnected') : t('menu.cloud.help')}
            </Text>
          </View>
          <Row
            icon={'\u{2601}\uFE0F'}
            label={
              cloudConnected
                ? `${t('menu.cloud.connected')}${cloudUserEmail ? ` (${cloudUserEmail})` : ''}`
                : t('menu.cloud.connect')
            }
            right={
              cloudBusy ? <Text style={{ color: theme.sub, fontWeight: '800' }}>⏳</Text> : null
            }
            onPress={cloudConnected ? onCloudDisconnect : onCloudConnect}
            theme={theme}
          />
          <SwitchRow
            icon={'\u{1F501}'}
            label={t('menu.cloud.autoSync')}
            value={!!autoCloudSyncEnabled}
            onValueChange={onToggleAutoCloudSync}
            theme={theme}
          />
          <Row
            icon={'\u{2B06}\uFE0F'}
            label={t('menu.cloud.syncNow')}
            right={
              cloudBusy ? <Text style={{ color: theme.sub, fontWeight: '800' }}>⏳</Text> : null
            }
            onPress={onCloudSyncNow}
            disabled={!cloudConnected}
            theme={theme}
          />
          <Row
            icon={'\u{2B07}\uFE0F'}
            label={t('menu.cloud.restore')}
            right={
              cloudBusy ? <Text style={{ color: theme.sub, fontWeight: '800' }}>⏳</Text> : null
            }
            onPress={onCloudRestore}
            disabled={!cloudConnected}
            theme={theme}
          />

          {/* Google Drive */}
          <View style={{ paddingHorizontal: 4, paddingTop: 8, paddingBottom: 6 }}>
            <Text style={{ color: theme.sub, fontSize: 12, lineHeight: 16 }}>
              {driveConnected ? t('menu.drive.helpConnected') : t('menu.drive.help')}
            </Text>
          </View>
          <Row
            icon={'\u{1F50C}'}
            label={driveConnected ? t('menu.drive.connected') : t('menu.drive.connect')}
            right={
              driveBusy ? <Text style={{ color: theme.sub, fontWeight: '800' }}>⏳</Text> : null
            }
            onPress={driveConnected ? onDriveDisconnect : onDriveConnect}
            theme={theme}
          />
          <Row
            icon={'\u{1F4BE}'}
            label={t('menu.drive.backup')}
            right={
              driveBusy ? <Text style={{ color: theme.sub, fontWeight: '800' }}>⏳</Text> : null
            }
            onPress={onDriveBackup}
            disabled={!driveConnected}
            theme={theme}
          />
          <Row
            icon={'\u{1F4E5}'}
            label={t('menu.drive.restore')}
            right={
              driveBusy ? <Text style={{ color: theme.sub, fontWeight: '800' }}>⏳</Text> : null
            }
            onPress={onDriveRestore}
            disabled={!driveConnected}
            theme={theme}
          />
        </Section>

        <Section
          title={t('menu.view.title')}
          subtitle={t('menu.view.subtitle')}
          open={open.view}
          onToggle={() => setOpen((s) => ({ ...s, view: !s.view }))}
          theme={theme}
        >
          <Row
            icon={'\u{1F31E}'}
            label={t('settings.theme.light')}
            onPress={() => onSetThemeLight?.()}
            theme={theme}
          />
          <Row
            icon={'\u{1F319}'}
            label={t('settings.theme.dark')}
            onPress={() => onSetThemeDark?.()}
            theme={theme}
          />
          <Row
            icon={'\u{1F9E0}'}
            label={t('settings.theme.geek')}
            onPress={() => onSetThemeGeek?.()}
            theme={theme}
          />
        </Section>
        <Row
          label={t('help.title')}
          onPress={() => {
            onClose?.();
            setView?.('help');
          }}
          theme={theme}
        />
      </ScrollView>
    </View>
  );
}

