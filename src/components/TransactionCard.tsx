import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import type { Transaction } from '../database/schema';
import { CATEGORIES } from '../constants';
import { formatAmount } from '../utils/smsParser';

interface Props {
  transaction: Transaction;
  onPress?: (transaction: Transaction) => void;
}

export const TransactionCard: React.FC<Props> = ({ transaction, onPress }) => {
  const theme = useTheme();
  const cat = CATEGORIES.find(c => c.id === transaction.category);
  const isCredit = transaction.direction === 'credit';

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
      onPress={() => onPress?.(transaction)}
      activeOpacity={0.7}
    >
      <View style={[styles.iconBox, { backgroundColor: (cat?.color ?? '#94a3b8') + '20' }]}>
        <Text style={styles.icon}>{cat?.icon ?? '📦'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.merchant, { color: theme.colors.text }]} numberOfLines={1}>
          {transaction.merchant}
        </Text>
        <Text style={[styles.meta, { color: theme.colors.textMuted }]}>
          {cat?.name ?? 'Other'} • {transaction.date}
        </Text>
      </View>
      <Text style={[styles.amount, { color: isCredit ? theme.colors.income : theme.colors.expense }]}>
        {isCredit ? '+' : '-'}{formatAmount(transaction.amount)}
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
  merchant: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
});
