// Firebase Firestore cloud sync service
import { getFirestore, doc, setDoc, getDoc, collection, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { firebaseConfig } from '../../firebaseConfig';

// Initialize Firebase app (if not already)
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Save collection to Firestore
export async function saveCollection(type, data) {
  const user = auth.currentUser;
  if (!user) throw new Error('Giriş yapılmadı');
  const ref = doc(db, 'users', user.uid, 'collections', type);
  await setDoc(ref, { items: data, updatedAt: Date.now() });
}

// Load collection from Firestore
export async function loadCollection(type) {
  const user = auth.currentUser;
  if (!user) throw new Error('Giriş yapılmadı');
  const ref = doc(db, 'users', user.uid, 'collections', type);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().items : [];
}

// Update single item in collection
export async function updateCollectionItem(type, itemId, updates) {
  const user = auth.currentUser;
  if (!user) throw new Error('Giriş yapılmadı');
  const ref = doc(db, 'users', user.uid, 'collections', type);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('Koleksiyon bulunamadı');
  const items = snap.data().items.map((it) => (it.id === itemId ? { ...it, ...updates } : it));
  await setDoc(ref, { items, updatedAt: Date.now() });
}

// Delete item from collection
export async function deleteCollectionItem(type, itemId) {
  const user = auth.currentUser;
  if (!user) throw new Error('Giriş yapılmadı');
  const ref = doc(db, 'users', user.uid, 'collections', type);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('Koleksiyon bulunamadı');
  const items = snap.data().items.filter((it) => it.id !== itemId);
  await setDoc(ref, { items, updatedAt: Date.now() });
}

// List all collections for user
export async function listCollections() {
  const user = auth.currentUser;
  if (!user) throw new Error('Giriş yapılmadı');
  const collRef = collection(db, 'users', user.uid, 'collections');
  const snap = await getDocs(collRef);
  const out = {};
  snap.forEach((doc) => {
    out[doc.id] = doc.data().items;
  });
  return out;
}
