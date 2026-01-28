/**
 * Custom Fields Configuration Component
 * Kullanıcıların koleksiyonlar için custom field'ler tanımlaması için
 */

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useComicsStore } from '../store/slices/comicsSlice';
import { useFiguresStore } from '../store/slices/figuresSlice';
import { useModelCarsStore } from '../store/slices/modelCarsSlice';
import { useTheme } from '../theme/theme';
import { alertCritical, alertImportant } from '../utils/alertStrategy';
import { getDefaultFields } from '../utils/customFieldsManager';

const FIELD_TYPES = ['text', 'number', 'select', 'textarea'];

/**
 * Custom Fields Editor
 */
export default function CustomFieldsConfig({ collectionType = 'comics' }) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [editingField, setEditingField] = useState(null);
  const [isAddingField, setIsAddingField] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newFieldData, setNewFieldData] = useState({
    id: '',
    label: '',
    type: 'text',
    required: false,
    options: [],
  });

  // Get store hooks based on collection type
  const getStoreActions = () => {
    if (collectionType === 'comics') {
      return {
        store: useComicsStore,
        getState: () => useComicsStore.getState(),
      };
    } else if (collectionType === 'figures') {
      return {
        store: useFiguresStore,
        getState: () => useFiguresStore.getState(),
      };
    } else {
      return {
        store: useModelCarsStore,
        getState: () => useModelCarsStore.getState(),
      };
    }
  };

  const { getState } = getStoreActions();
  const storeState = getState();
  const customFields = storeState.customFields || [];
  const setCustomFields = storeState.setCustomFields;
  const getFieldDefinitions = storeState.getFieldDefinitions;

  const allFields = getFieldDefinitions();
  const defaultFields = getDefaultFields(collectionType);
  const defaultFieldIds = new Set(defaultFields.map((f) => f.id));

  const handleAddField = () => {
    if (!newFieldData.id.trim() || !newFieldData.label.trim()) {
      alertImportant(t('customFields.errors.missing.title'), t('customFields.errors.missing.body'));
      return;
    }

    // Aynı ID ile başka bir alan eklenemez
    if (allFields.some((f) => f.id === newFieldData.id)) {
      alertImportant(
        t('customFields.errors.duplicate.title'),
        t('customFields.errors.duplicate.body')
      );
      return;
    }

    const field = {
      ...newFieldData,
      id: newFieldData.id.toLowerCase().replace(/\s+/g, '_'),
    };

    setCustomFields([...customFields, field]);
    setNewFieldData({ id: '', label: '', type: 'text', required: false, options: [] });
    setModalVisible(false);
    alertImportant(t('customFields.success.added.title'), t('customFields.success.added.body'));
  };

  const handleUpdateField = (fieldId, updates) => {
    const isCustom = !defaultFieldIds.has(fieldId);

    if (isCustom) {
      const updated = customFields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f));
      setCustomFields(updated);
    } else {
      // Can only override default fields, not modify core ones
      const existing = customFields.find((f) => f.id === fieldId);
      if (existing) {
        const updated = customFields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f));
        setCustomFields(updated);
      } else {
        setCustomFields([...customFields, { id: fieldId, ...updates }]);
      }
    }

    setEditingField(null);
  };

  const handleDeleteField = (fieldId) => {
    const isDefault = defaultFieldIds.has(fieldId);

    if (isDefault) {
      alertImportant(t('customFields.info.default.title'), t('customFields.info.default.body'));
      return;
    }

    alertCritical(
      t('common.delete', 'Delete'),
      t('customFields.confirm.delete', 'Are you sure you want to delete this field?'),
      [
        { text: t('common.cancel', 'Cancel'), onPress: () => {} },
        {
          text: t('common.delete', 'Delete'),
          onPress: () => {
            setCustomFields(customFields.filter((f) => f.id !== fieldId));
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleResetToDefaults = () => {
    alertCritical(
      t('customFields.reset.title', 'Reset'),
      t('customFields.reset.body', 'Reset custom fields? Default fields will remain.'),
      [
        { text: t('common.cancel', 'Cancel'), onPress: () => {} },
        {
          text: t('customFields.reset.action', 'Reset'),
          onPress: () => {
            setCustomFields([]);
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.line }]}>
          <Text style={[styles.title, { color: theme.text }]}>{t('customFields.title')}</Text>
          <Text style={[styles.subtitle, { color: theme.secondaryText }]}>
            {t(`menu.type.${collectionType}`)} {t('customFields.collectionSuffix')}
          </Text>
        </View>

        {/* Field List */}
        <View style={styles.fieldsList}>
          {allFields.map((field) => {
            const isDefault = defaultFieldIds.has(field.id);
            const isEditing = editingField?.id === field.id;

            return (
              <View
                key={field.id}
                style={[
                  styles.fieldItem,
                  { backgroundColor: theme.card, borderColor: theme.line },
                  isEditing && { borderWidth: 2, borderColor: theme.primary },
                ]}
              >
                <View style={styles.fieldHeader}>
                  <View style={styles.fieldTitle}>
                    <Text style={[styles.fieldLabel, { color: theme.text }]}>{field.label}</Text>
                    {isDefault && (
                      <Text style={[styles.badge, { backgroundColor: theme.primary + '20' }]}>
                        {t('customFields.badge.default')}
                      </Text>
                    )}
                  </View>
                  {!isEditing && (
                    <View style={styles.actions}>
                      <TouchableOpacity onPress={() => setEditingField(field)}>
                        <MaterialCommunityIcons name="pencil" size={20} color={theme.primary} />
                      </TouchableOpacity>
                      {!isDefault && (
                        <TouchableOpacity
                          onPress={() => handleDeleteField(field.id)}
                          style={styles.deleteBtn}
                        >
                          <MaterialCommunityIcons name="delete" size={20} color={theme.error} />
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>

                {/* Field Details */}
                <View style={styles.fieldDetails}>
                  <Text style={[styles.detailText, { color: theme.secondaryText }]}>
                    {t('customFields.detail.id', { id: field.id })}
                  </Text>
                  <Text style={[styles.detailText, { color: theme.secondaryText }]}>
                    {t('customFields.detail.type', { type: field.type })}
                  </Text>
                  {field.type === 'select' && field.options?.length > 0 && (
                    <Text style={[styles.detailText, { color: theme.secondaryText }]}>
                      {t('customFields.detail.options', { options: field.options.join(', ') })}
                    </Text>
                  )}
                  {field.required && (
                    <Text style={[styles.detailText, { color: theme.warning }]}>
                      {t('customFields.detail.required')}
                    </Text>
                  )}
                </View>

                {/* Edit Form */}
                {isEditing && (
                  <View style={styles.editForm}>
                    <TextInput
                      style={[styles.input, { color: theme.text, borderColor: theme.line }]}
                      placeholder={t('customFields.placeholders.label')}
                      value={editingField.label}
                      onChangeText={(text) => setEditingField({ ...editingField, label: text })}
                      placeholderTextColor={theme.secondaryText}
                    />

                    <View style={styles.typeAndRequired}>
                      <View style={styles.typeContainer}>
                        <Text style={[styles.label, { color: theme.text }]}>
                          {t('customFields.labels.type')}
                        </Text>
                        <View style={[styles.select, { borderColor: theme.line }]}>
                          <Text style={{ color: theme.text }}>{editingField.type}</Text>
                        </View>
                      </View>

                      <View style={styles.requiredContainer}>
                        <Text style={[styles.label, { color: theme.text }]}>
                          {t('customFields.labels.required')}
                        </Text>
                        <Switch
                          value={editingField.required}
                          onValueChange={(value) =>
                            setEditingField({ ...editingField, required: value })
                          }
                        />
                      </View>
                    </View>

                    <View style={styles.buttonGroup}>
                      <Pressable
                        style={[styles.btn, { backgroundColor: theme.primary }]}
                        onPress={() =>
                          handleUpdateField(editingField.id, {
                            label: editingField.label,
                            required: editingField.required,
                          })
                        }
                      >
                        <Text style={styles.btnText}>{t('common.save')}</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.btn, styles.secondaryBtn]}
                        onPress={() => setEditingField(null)}
                      >
                        <Text style={[styles.btnText, { color: theme.primary }]}>
                          {t('common.cancel')}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <Pressable
            style={[styles.btn, { backgroundColor: theme.primary }]}
            onPress={() => {
              setNewFieldData({ id: '', label: '', type: 'text', required: false, options: [] });
              setModalVisible(true);
            }}
          >
            <MaterialCommunityIcons name="plus" size={20} color="white" />
            <Text style={styles.btnText}>{t('customFields.add')}</Text>
          </Pressable>

          <Pressable style={[styles.btn, styles.secondaryBtn]} onPress={handleResetToDefaults}>
            <MaterialCommunityIcons name="refresh" size={20} color={theme.primary} />
            <Text style={[styles.btnText, { color: theme.primary }]}>
              {t('customFields.reset.button')}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Add Field Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={[styles.modal, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {t('customFields.add.title')}
            </Text>

            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.line }]}
              placeholder={t('customFields.placeholders.id')}
              value={newFieldData.id}
              onChangeText={(text) => setNewFieldData({ ...newFieldData, id: text })}
              placeholderTextColor={theme.secondaryText}
            />

            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.line }]}
              placeholder={t('customFields.placeholders.label')}
              value={newFieldData.label}
              onChangeText={(text) => setNewFieldData({ ...newFieldData, label: text })}
              placeholderTextColor={theme.secondaryText}
            />

            <View style={styles.buttonGroup}>
              <Pressable
                style={[styles.btn, { backgroundColor: theme.primary }]}
                onPress={handleAddField}
              >
                <Text style={styles.btnText}>{t('common.add')}</Text>
              </Pressable>
              <Pressable
                style={[styles.btn, styles.secondaryBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={[styles.btnText, { color: theme.primary }]}>{t('common.cancel')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  fieldsList: {
    padding: 12,
    gap: 12,
  },
  fieldItem: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldTitle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  deleteBtn: {
    marginLeft: 8,
  },
  fieldDetails: {
    gap: 4,
    marginBottom: 8,
  },
  detailText: {
    fontSize: 12,
  },
  editForm: {
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
  },
  typeAndRequired: {
    flexDirection: 'row',
    gap: 12,
  },
  typeContainer: {
    flex: 1,
  },
  requiredContainer: {
    width: 80,
    justifyContent: 'flex-end',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  select: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButtons: {
    padding: 16,
    gap: 12,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 6,
    gap: 8,
  },
  secondaryBtn: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  btnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  modal: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    borderRadius: 12,
    padding: 20,
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
});
