import { StyleSheet, Text, View } from 'react-native';

export default function BarcodeScanner({ onClose }) {
  // Camera/Barcode scanner requires development build
  return (
    <View style={styles.center}>
      <Text style={styles.text}>Barkod tarayıcı Expo Go'da çalışmaz.</Text>
      <Text style={styles.text}>Development build gereklidir.</Text>
      <View onPress={onClose} style={styles.button}>
        <Text style={styles.buttonText}>Kapat</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { color: '#fff', textAlign: 'center', margin: 10 },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  closeBtn: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
});
