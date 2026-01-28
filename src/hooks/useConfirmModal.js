import { useCallback, useMemo, useState } from 'react';

export function useConfirmModal() {
  const [confirmState, setConfirmState] = useState(null);

  const openConfirm = useCallback((opts) => {
    setConfirmState(opts || null);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const handleConfirm = useCallback(async () => {
    const action = confirmState?.onConfirm;
    closeConfirm();
    if (action) await action();
  }, [confirmState, closeConfirm]);

  const handleCancel = useCallback(() => {
    const action = confirmState?.onCancel;
    closeConfirm();
    if (action) action();
  }, [confirmState, closeConfirm]);

  const confirmModalProps = useMemo(() => {
    if (!confirmState) return null;

    return {
      visible: true,
      title: confirmState?.title,
      message: confirmState?.message,
      confirmText: confirmState?.confirmText,
      cancelText: confirmState?.cancelText,
      destructive: confirmState?.destructive,
      onConfirm: handleConfirm,
      onCancel: handleCancel,
    };
  }, [confirmState, handleCancel, handleConfirm]);

  return { openConfirm, confirmModalProps };
}

export default useConfirmModal;
