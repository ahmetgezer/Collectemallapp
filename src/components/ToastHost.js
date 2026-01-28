import React, { useEffect, useState } from 'react';
import Toast from './Toast';
import { registerToastListener } from '../utils/toastBus';

export default function ToastHost() {
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    type: 'info',
    duration: 2400,
  });

  useEffect(() => {
    const unsubscribe = registerToastListener((payload) => {
      setToast({
        visible: true,
        message: payload?.message || '',
        type: payload?.type || 'info',
        duration: payload?.duration || 2400,
      });
    });
    return unsubscribe;
  }, []);

  if (!toast.visible) return null;

  return (
    <Toast
      visible={toast.visible}
      message={toast.message}
      type={toast.type}
      duration={toast.duration}
      onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
    />
  );
}
