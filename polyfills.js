// polyfills.js
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';
import { encode as _btoa, decode as _atob } from 'base-64';

if (!global.btoa) global.btoa = _btoa;
if (!global.atob) global.atob = _atob;
