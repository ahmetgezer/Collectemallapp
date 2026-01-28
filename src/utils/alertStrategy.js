import { Alert } from 'react-native';
import { emitToast } from './toastBus';

function toMessage(title, message) {
  if (!message) return String(title || '');
  if (!title) return String(message || '');
  return `${title}: ${message}`;
}

export function alertCritical(title, message, buttons, options) {
  Alert.alert(title, message, buttons, options);
}

export function alertImportant(title, message) {
  emitToast(toMessage(title, message), 'warning');
}

export function alertInfo(title, message) {
  emitToast(toMessage(title, message), 'info');
}
