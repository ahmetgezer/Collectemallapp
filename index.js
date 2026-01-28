// polyfills
import { decode as _atob, encode as _btoa } from 'base-64';
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
if (!global.btoa) global.btoa = _btoa;
if (!global.atob) global.atob = _atob;

// app
import { registerRootComponent } from 'expo';
// prod'da Sentry'yi (varsa) başlat
import './src/utils/sentryInit';

// STORE TEST MODE - Store'ları test etmek için uncomment edin
// import StoreTest from './StoreTest';
// registerRootComponent(StoreTest);

// NORMAL MODE - Normal uygulamayı çalıştırmak için
import App from './App';
registerRootComponent(App);
