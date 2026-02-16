import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { alertImportant, alertInfo } from '../utils/alertStrategy';
import { useAppStore } from '../store/slices/appSlice';
import { useFirebaseCloudSync } from '../hooks/useFirebaseCloudSync';
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore/lite';
import { getFirebaseDb } from '../firebase';
import DeleteAccountModal from './DeleteAccountModal';
import PinSettingsModal from './PinSettingsModal';
import ProfileScreen from './ProfileScreen';

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedProfileScreenWithPinAndDelete = [
  React,
  useAppStore,
  useFirebaseCloudSync,
  DeleteAccountModal,
  PinSettingsModal,
  ProfileScreen,
];

export default function ProfileScreenWithPinAndDelete(props) {
  const { t } = useTranslation();
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const pinHash = useAppStore((state) => state.settings.pinHash);
  const setPin = useAppStore((state) => state.setPin);
  const clearPin = useAppStore((state) => state.clearPin);
  const cloud = useFirebaseCloudSync();

  async function handleDeleteAccount() {
    if (deleting) return;
    setDeleting(true);
    try {
      const user = cloud?.user;
      if (!user) throw new Error('Kullanıcı bulunamadı');

      const db = getFirebaseDb();

      if (db && user.uid) {
        const uid = user.uid;
        const deleteCollection = async (pathParts) => {
          const snap = await getDocs(collection(db, ...pathParts));
          for (const d of snap.docs) {
            await deleteDoc(d.ref);
          }
        };

        await deleteCollection(['users', uid, 'comics']);
        await deleteCollection(['users', uid, 'figures']);
        await deleteCollection(['users', uid, 'modelcars']);
        await deleteCollection(['users', uid, 'wishlist']);
        await deleteCollection(['users', uid, 'collections']);

        await deleteDoc(doc(db, 'users', uid, 'meta', 'main'));
        await deleteDoc(doc(db, 'users', uid, 'settings', 'main'));
        await deleteDoc(doc(db, 'users', uid, 'profile', 'main'));

        await deleteDoc(doc(db, 'leaderboard', 'global', 'users', uid));
      }

      await user.delete();
      try {
        await AsyncStorage.clear();
      } catch {}
      alertInfo(t('account.delete.success.title'), t('account.delete.success.body'));
      setDeleteModalOpen(false);
      props.onSignOut?.();
    } catch (e) {
      const msg = String(e?.message || e);
      if (msg.includes('requires-recent-login')) {
        alertImportant(t('account.delete.failed.title'), t('account.delete.failed.reauth'));
        setDeleteModalOpen(false);
        props.onSignOut?.();
      } else {
        alertImportant(t('account.delete.failed.title'), msg);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <ProfileScreen
        {...props}
        onPinSettings={() => setPinModalOpen(true)}
        onDeleteAccount={() => setDeleteModalOpen(true)}
      />
      <PinSettingsModal
        visible={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSetPin={setPin}
        onClearPin={clearPin}
        hasPin={!!pinHash}
        theme={props.theme}
      />
      <DeleteAccountModal
        visible={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onDelete={handleDeleteAccount}
        theme={props.theme}
      />
    </>
  );
}
