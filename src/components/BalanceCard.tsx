import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { formatAmountShort } from '../utils/smsParser';

interface Props {
  totalBalance: number;
  monthlyExpense: number;
  monthlyIncome: number;
}

export const BalanceCard: React.FC<Props> = ({ totalBalance, monthlyExpense, monthlyIncome }) => {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.primary }]}>
      <Text style={styles.label}>Total Balance</Text>
      <Text style={styles.balance}>{formatAmountShort(totalBalance)}</Text>
      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.subLabel}>↑ Income</Text>
          <Text style={styles.subValue}>{formatAmountShort(monthlyIncome)}</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
        <View style={styles.half}>
          <Text style={styles.subLabel}>↓ Expense</Text>
          <Text style={styles.subValue}>{formatAmountShort(monthlyExpense)}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 20,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  label: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '600',
  },
  balance: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '900',
    marginTop: 4,
    marginBottom: 16,
    letterSpacing: -1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 12,
  },
  half: { flex: 1, alignItems: 'center' },
  divider: { width: 1, height: 30 },
  subLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  subValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
