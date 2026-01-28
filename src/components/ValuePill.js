import React from 'react';
import { View, Text } from 'react-native';
import { fmtMoney } from '../utils/currency';

export default function ValuePill({ amount, ccy, theme }) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: theme.line,
        backgroundColor: theme.card,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 4,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: theme.text, fontSize: 12, fontWeight: '700' }}>
        {fmtMoney(amount, ccy)}
      </Text>
    </View>
  );
}

/*

function ValuePill({ amount = 0, ccy = "TRY", theme }) {
  return (
    <View style={{
      alignSelf: "flex-start",
      paddingHorizontal: 10, paddingVertical: 6,
      borderRadius: 999, backgroundColor: theme.chip
    }}>
      <Text style={{ color: theme.text, fontSize: 12, fontWeight: "800" }}>
        {fmtMoney(amount, ccy)}
      </Text>
    </View>
  );
}

*/
