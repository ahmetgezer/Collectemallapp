import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Button from './Button';
import ModernButton from './ModernButton';
import Chip from './Chip';
import PickImageWebButton from './PickImageWebButton';
import { alertImportant } from '../utils/alertStrategy';
// eslint-disable-next-line no-unused-vars
const __ensureUsedWishlist = [
  React,
  Image,
  ScrollView,
  Text,
  TextInput,
  View,
  Button,
  Chip,
  PickImageWebButton,
];

function WishlistForm({ theme, initial, onSave, onCancel, type = 'comic', pickImage }) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(initial?.title || '');
  const [targetDate, setTargetDate] = useState(initial?.targetDate || '');
  const [link, setLink] = useState(initial?.link || '');
  const [notes, setNotes] = useState(initial?.notes || '');
  const [priority, setPriority] = useState(initial?.priority || 'medium');
  const [budget, setBudget] = useState(initial?.budget || '');
  const [image, setImage] = useState(initial?.image || '');

  const handleSave = () => {
    if (!title.trim()) {
      alertImportant(t('error.title'), t('wishlist.titleRequired'));
      return;
    }

    const wish = {
      id: initial?.id || `wish_${Date.now()}`,
      type,
      title: title.trim(),
      targetDate,
      link: link.trim(),
      notes: notes.trim(),
      priority,
      budget,
      image,
      completed: initial?.completed || false,
      createdAt: initial?.createdAt || Date.now(),
      completedAt: initial?.completedAt || null,
    };

    onSave(wish);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
    >
      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        {initial ? t('wishlist.form.editTitle') : t('wishlist.form.newTitle')}
      </Text>

      {/* Görsel önizleme ve ekleme */}
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginTop: 12 }}>
        {t('wishlist.form.imageLabel')}
      </Text>

      {image ? (
        <View style={{ marginTop: 8, marginBottom: 12 }}>
          <View
            style={{
              width: 160,
              aspectRatio: type === 'comic' ? 2 / 3 : 1,
              borderRadius: 12,
              overflow: 'hidden',
              backgroundColor: theme.line,
            }}
          >
            <Image
              source={{ uri: image }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Button
              title={t('wishlist.form.change')}
              color={theme.text}
              textColor={theme.bg}
              onPress={async () => {
                const uri = await pickImage();
                if (uri) setImage(uri);
              }}
              style={{ flex: 1 }}
            />
            <Button
              title={t('wishlist.form.remove')}
              color={theme.danger}
              onPress={() => setImage('')}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, marginBottom: 12 }}>
          <PickImageWebButton
            title={t('wishlist.form.takePhoto')}
            capture={true}
            onPicked={(uri) => setImage(uri)}
            color={theme.primary}
            textColor={theme.primaryText}
          />
          <PickImageWebButton
            title={t('wishlist.form.pickFromGallery')}
            capture={false}
            onPicked={(uri) => setImage(uri)}
            color={theme.text}
            textColor={theme.bg}
          />
        </View>
      )}

      {/* Başlık */}
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginTop: 12 }}>
        {t('wishlist.form.fields.title')}
      </Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder={
          type === 'comic'
            ? t('wishlist.form.placeholders.comicExample')
            : t('wishlist.form.placeholders.modelCarExample')
        }
        placeholderTextColor={theme.sub}
        style={[
          styles.input,
          { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
        ]}
      />

      {/* Öncelik */}
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginTop: 12 }}>
        {t('wishlist.form.fields.priority')}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
        <Chip theme={theme} active={priority === 'low'} onPress={() => setPriority('low')}>
          {t('wishlist.form.priority.low')}
        </Chip>
        <Chip theme={theme} active={priority === 'medium'} onPress={() => setPriority('medium')}>
          {t('wishlist.form.priority.medium')}
        </Chip>
        <Chip theme={theme} active={priority === 'high'} onPress={() => setPriority('high')}>
          {t('wishlist.form.priority.high')}
        </Chip>
      </View>

      {/* Hedef Tarih */}
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginTop: 12 }}>
        {t('wishlist.form.fields.targetDate')}
      </Text>
      <TextInput
        value={targetDate}
        onChangeText={setTargetDate}
        placeholder={t('wishlist.form.placeholders.targetDate')}
        placeholderTextColor={theme.sub}
        style={[
          styles.input,
          { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
        ]}
      />

      {/* Bütçe */}
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginTop: 12 }}>
        {t('wishlist.form.fields.price')}
      </Text>
      <TextInput
        value={budget}
        onChangeText={setBudget}
        keyboardType="numeric"
        placeholder={t('wishlist.form.placeholders.budget')}
        placeholderTextColor={theme.sub}
        style={[
          styles.input,
          { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
        ]}
      />

      {/* Link */}
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginTop: 12 }}>
        {t('wishlist.form.fields.link')}
      </Text>
      <TextInput
        value={link}
        onChangeText={setLink}
        placeholder={t('wishlist.form.placeholders.link')}
        placeholderTextColor={theme.sub}
        autoCapitalize="none"
        keyboardType="url"
        style={[
          styles.input,
          { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
        ]}
      />

      {/* Notlar */}
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '700', marginTop: 12 }}>
        {t('wishlist.form.fields.notes')}
      </Text>
      <TextInput
        value={notes}
        onChangeText={setNotes}
        placeholder={t('wishlist.form.placeholders.notes')}
        placeholderTextColor={theme.sub}
        multiline
        numberOfLines={4}
        style={[
          styles.textarea,
          { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
        ]}
      />

      {/* Butonlar */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
        <ModernButton
          title={t('common.cancel')}
          icon="close"
          color="#6b7280"
          onPress={onCancel}
          style={{ flex: 1 }}
        />
        <ModernButton
          title={t('common.save')}
          icon="content-save"
          color="#10b981"
          onPress={handleSave}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textarea: {
    minHeight: 140,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
});

export default WishlistForm;
