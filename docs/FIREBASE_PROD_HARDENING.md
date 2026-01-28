# Firebase Prod Hardening (Checklist)

This project includes `firestore.rules` and a `firebase.json` so you can deploy rules easily with the Firebase CLI.

## 1) Deploy Firestore rules

1. Install Firebase CLI:
   - `npm i -g firebase-tools`
2. Login:
   - `firebase login`
3. Select your project (once):
   - `firebase use --add`
4. Deploy rules:
   - `firebase deploy --only firestore:rules`

## 2) App Check (optional)

This app uses the Firebase JS SDK (not `@react-native-firebase/*`). App Check support is enabled **only for web builds** via reCAPTCHA v3.

1. Create a reCAPTCHA v3 site key (Firebase Console → App Check → Web)
2. Put it into `.env`:
   - `FIREBASE_APPCHECK_SITE_KEY=...`
3. Restart the app.

Notes:

- For Android/iOS App Check (Play Integrity / DeviceCheck), you’d need native App Check integration (typically via a dev build + native Firebase SDK).
