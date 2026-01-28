import React, { useState } from 'react';
import PinSettingsModal from './PinSettingsModal';
import { useAppStore } from '../store/slices/appSlice';
import ProfileScreen from './ProfileScreen';

export default function ProfileScreenWithPin(props) {
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const pinHash = useAppStore((state) => state.settings.pinHash);
  const setPin = useAppStore((state) => state.setPin);
  const clearPin = useAppStore((state) => state.clearPin);

  return (
    <>
      <ProfileScreen {...props} onPinSettings={() => setPinModalOpen(true)} />
      <PinSettingsModal
        visible={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSetPin={setPin}
        onClearPin={clearPin}
        hasPin={!!pinHash}
        theme={props.theme}
      />
    </>
  );
}
