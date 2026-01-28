import * as FileSystem from 'expo-file-system';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { getDownloadURL, ref, uploadString } from 'firebase/storage';

export function isUserProfileComplete(profile, user) {
  const firstName = String(profile?.firstName ?? '').trim();
  const lastName = String(profile?.lastName ?? '').trim();
  const email = String(profile?.email ?? user?.email ?? '').trim();
  return !!(firstName && lastName && email);
}

export async function getUserProfile(db, uid) {
  if (!db || !uid) return null;
  const snap = await getDoc(doc(db, 'users', uid, 'profile', 'main'));
  return snap.exists() ? snap.data() : null;
}

export async function saveUserProfile(db, uid, profile) {
  if (!db || !uid) throw new Error('Missing db/uid');
  const payload = {
    firstName: String(profile?.firstName ?? '').trim(),
    lastName: String(profile?.lastName ?? '').trim(),
    email: String(profile?.email ?? '').trim(),
    photoUrl: String(profile?.photoUrl ?? '').trim(),
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', uid, 'profile', 'main'), payload, { merge: true });
  return payload;
}

export async function uploadUserProfilePhoto(storage, uid, uri) {
  if (!storage || !uid) throw new Error('Missing storage/uid');
  if (!uri) throw new Error('Missing photo uri');

  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const objectRef = ref(storage, `users/${uid}/profile_${Date.now()}.jpg`);
  await uploadString(objectRef, base64, 'base64', { contentType: 'image/jpeg' });
  return getDownloadURL(objectRef);
}
