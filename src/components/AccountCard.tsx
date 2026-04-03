import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import type { Account } from '../database/schema';

interface Props {
  account: Account;
  onPress?: () => void;
}

export const AccountCard: React.FC<Props> = ({ account, onPress }) => {
  const theme = useTheme();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={[styles.iconBox, { backgroundColor: account.color + '20' }]}>
        <Text style={styles.icon}>{account.icon}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.colors.text }]}>{account.name}</Text>
        <Text style={[styles.digits, { color: theme.colors.textMuted }]}>
          ••{account.last_4_digits} • {account.type}
        </Text>
      </View>
      <Text style={[styles.balance, { color: theme.colors.text }]}>
        ₹{account.balance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: { fontSize: 20 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600' },
  digits: { fontSize: 12, marginTop: 2 },
  balance: { fontSize: 15, fontWeight: '700' },
});
