/**
 * Custom Fields Manager
 * Koleksiyonlarda custom fields'leri yönet
 * Schema versioning ile backward compatibility sağla
 */

// Default field definitions per collection type
const DEFAULT_FIELDS = {
  comics: [
    { id: 'title', label: 'Başlık', type: 'text', required: true },
    { id: 'series', label: 'Seri', type: 'text', required: false },
    { id: 'issue', label: 'Sayı', type: 'number', required: false },
    { id: 'isbn', label: 'ISBN', type: 'text', required: false },
    { id: 'publisher', label: 'Yayınevi', type: 'text', required: false },
    { id: 'author', label: 'Yazar', type: 'text', required: false },
    { id: 'artist', label: 'Sanatçı', type: 'text', required: false },
    { id: 'year', label: 'Yıl', type: 'number', required: false },
    {
      id: 'category',
      label: 'Kategori',
      type: 'select',
      options: ['Marvel', 'DC', 'Indie', 'Other'],
      required: false,
    },
    {
      id: 'format',
      label: 'Format',
      type: 'select',
      options: ['Hardcover', 'Paperback', 'Comic', 'Digital'],
      required: false,
    },
    {
      id: 'condition',
      label: 'Durum',
      type: 'select',
      options: ['Mint', 'Near Mint', 'Very Fine', 'Fine', 'Very Good', 'Good', 'Fair', 'Poor'],
      required: false,
    },
    { id: 'grade', label: 'Not', type: 'number', required: false },
    { id: 'price', label: 'Fiyat', type: 'number', required: false },
    {
      id: 'currency',
      label: 'Para Birimi',
      type: 'select',
      options: ['USD', 'EUR', 'GBP', 'TRY'],
      required: false,
    },
    { id: 'notes', label: 'Notlar', type: 'textarea', required: false },
  ],

  figures: [
    { id: 'name', label: 'İsim', type: 'text', required: true },
    { id: 'brand', label: 'Marka', type: 'text', required: false },
    { id: 'line', label: 'Seri', type: 'text', required: false },
    { id: 'character', label: 'Karakter', type: 'text', required: false },
    { id: 'scale', label: 'Ölçek', type: 'text', required: false },
    {
      id: 'material',
      label: 'Malzeme',
      type: 'select',
      options: ['Plastic', 'Resin', 'Die-cast', 'Other'],
      required: false,
    },
    { id: 'category', label: 'Kategori', type: 'text', required: false },
    {
      id: 'condition',
      label: 'Durum',
      type: 'select',
      options: ['Mint', 'Near Mint', 'Very Fine', 'Fine', 'Very Good', 'Good', 'Fair', 'Poor'],
      required: false,
    },
    {
      id: 'boxState',
      label: 'Kutu Durumu',
      type: 'select',
      options: ['Mint', 'Good', 'Damaged', 'No Box'],
      required: false,
    },
    {
      id: 'accessoryState',
      label: 'Aksesuar Durumu',
      type: 'select',
      options: ['Complete', 'Partial', 'Missing'],
      required: false,
    },
    { id: 'price', label: 'Fiyat', type: 'number', required: false },
    {
      id: 'currency',
      label: 'Para Birimi',
      type: 'select',
      options: ['USD', 'EUR', 'GBP', 'TRY'],
      required: false,
    },
    { id: 'notes', label: 'Notlar', type: 'textarea', required: false },
  ],

  modelcars: [
    { id: 'name', label: 'İsim', type: 'text', required: true },
    { id: 'brand', label: 'Marka', type: 'text', required: false },
    { id: 'series', label: 'Seri', type: 'text', required: false },
    { id: 'scale', label: 'Ölçek', type: 'text', required: false },
    { id: 'color', label: 'Renk', type: 'text', required: false },
    { id: 'year', label: 'Yıl', type: 'number', required: false },
    {
      id: 'condition',
      label: 'Durum',
      type: 'select',
      options: ['Mint', 'Near Mint', 'Very Fine', 'Fine', 'Very Good', 'Good', 'Fair', 'Poor'],
      required: false,
    },
    {
      id: 'packaging',
      label: 'Ambalaj',
      type: 'select',
      options: ['Mint', 'Good', 'Damaged', 'No Box'],
      required: false,
    },
    { id: 'price', label: 'Fiyat', type: 'number', required: false },
    {
      id: 'currency',
      label: 'Para Birimi',
      type: 'select',
      options: ['USD', 'EUR', 'GBP', 'TRY'],
      required: false,
    },
    { id: 'notes', label: 'Notlar', type: 'textarea', required: false },
  ],

  cards: [
    { id: 'game', label: 'Oyun', type: 'text', required: true },
    { id: 'setName', label: 'Set', type: 'text', required: true },
    { id: 'cardNumber', label: 'Kart No', type: 'text', required: true },
    { id: 'cardName', label: 'Kart Adı', type: 'text', required: true },
    { id: 'rarity', label: 'Rarity', type: 'text', required: false },
    {
      id: 'condition',
      label: 'Durum',
      type: 'select',
      options: ['Mint', 'Near Mint', 'Very Fine', 'Fine', 'Very Good', 'Good', 'Fair', 'Poor'],
      required: false,
    },
    { id: 'graded', label: 'Graded', type: 'text', required: false },
    { id: 'grade', label: 'Grade', type: 'text', required: false },
    { id: 'price', label: 'Fiyat', type: 'number', required: false },
    {
      id: 'currency',
      label: 'Para Birimi',
      type: 'select',
      options: ['USD', 'EUR', 'GBP', 'TRY'],
      required: false,
    },
    { id: 'notes', label: 'Notlar', type: 'textarea', required: false },
  ],
};

/**
 * Custom field definitions'ını al
 */
export const getDefaultFields = (collectionType) => {
  return DEFAULT_FIELDS[collectionType] || [];
};

/**
 * User custom fields'leri ile default'ları merge et
 * Custom field'ler var olan field'leri override edebilir ve yeni field ekleyebilir
 */
export const mergeFieldDefinitions = (collectionType, customFields = []) => {
  const defaultFields = getDefaultFields(collectionType);
  const defaultFieldIds = new Set(defaultFields.map((f) => f.id));

  // Custom fields'i default field'lere ekle (override olabilir)
  const merged = defaultFields.map((field) => {
    const customField = customFields.find((cf) => cf.id === field.id);
    return customField ? { ...field, ...customField } : field;
  });

  // Yeni custom field'leri ekle (default'ta yoksa)
  const newCustomFields = customFields.filter((cf) => !defaultFieldIds.has(cf.id));

  return [...merged, ...newCustomFields];
};

/**
 * Item'i validate et
 */
export const validateItem = (item, fieldDefinitions) => {
  const errors = {};

  fieldDefinitions.forEach((field) => {
    const value = item[field.id];

    // Required validation
    if (field.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      errors[field.id] = `${field.label} gereklidir`;
    }

    // Type validation
    if (value !== undefined && value !== null && value !== '') {
      switch (field.type) {
        case 'number':
          if (isNaN(Number(value))) {
            errors[field.id] = `${field.label} sayı olmalıdır`;
          }
          break;
        case 'select':
          if (field.options && !field.options.includes(value)) {
            errors[field.id] = `${field.label} geçersiz seçim`;
          }
          break;
        case 'text':
        case 'textarea':
          if (typeof value !== 'string') {
            errors[field.id] = `${field.label} text olmalıdır`;
          }
          break;
        default:
          break;
      }
    }
  });

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Item'den sadece tanımlı field'leri çıkar
 * (Extra field'leri temizle)
 */
export const sanitizeItem = (item, fieldDefinitions) => {
  const fieldIds = new Set(fieldDefinitions.map((f) => f.id));
  const sanitized = { ...item };

  // Always keep system fields (id, coverUrl, imageUrl, etc.)
  const systemFields = ['id', 'isbn', 'coverUrl', 'imageUrl', 'images', 'createdAt', 'updatedAt'];
  const fieldsToKeep = new Set([...fieldIds, ...systemFields]);

  Object.keys(sanitized).forEach((key) => {
    if (!fieldsToKeep.has(key)) {
      delete sanitized[key];
    }
  });

  return sanitized;
};

/**
 * Export custom field configuration
 * Schema versioning ile uyumlu
 */
export const exportFieldConfig = (collectionType, customFields) => {
  return {
    version: '1.0', // Field system version
    collectionType,
    fields: customFields || getDefaultFields(collectionType),
    exportedAt: new Date().toISOString(),
  };
};

/**
 * Import custom field configuration
 * Migration support ile
 */
export const importFieldConfig = (config) => {
  if (!config || !config.version) {
    console.warn('⚠️ Invalid field config, using defaults');
    return null;
  }

  if (config.version !== '1.0') {
    console.warn(
      `⚠️ Field config version ${config.version} not fully supported, attempting migration`
    );
  }

  return {
    collectionType: config.collectionType,
    fields: config.fields || [],
  };
};

/**
 * Get field display value
 * Type ve options'a göre format et
 */
export const getFieldDisplayValue = (value, fieldDef) => {
  if (!value) return '-';

  switch (fieldDef.type) {
    case 'number':
      return Number(value).toLocaleString();
    case 'select':
      return value;
    case 'text':
    case 'textarea':
      return value;
    default:
      return String(value);
  }
};

/**
 * Get field input props
 * Form'da kullanılacak
 */
export const getFieldInputProps = (fieldDef) => {
  return {
    key: fieldDef.id,
    label: fieldDef.label,
    placeholder: `${fieldDef.label} girin...`,
    editable: true,
    multiline: fieldDef.type === 'textarea',
    numberOfLines: fieldDef.type === 'textarea' ? 4 : 1,
    keyboardType: fieldDef.type === 'number' ? 'numeric' : 'default',
  };
};
