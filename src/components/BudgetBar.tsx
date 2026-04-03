import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/useTheme';

interface Props {
  categoryName: string;
  icon: string;
  spent: number;
  budget: number;
  color: string;
}

export const BudgetBar: React.FC<Props> = ({ categoryName, icon, spent, budget, color }) => {
  const theme = useTheme();
  const percentage = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const isOver = percentage >= 100;
  const isWarning = percentage >= 80;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <View style={styles.row}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.info}>
          <Text style={[styles.name, { color: theme.colors.text }]}>{categoryName}</Text>
          <Text style={[styles.meta, { color: theme.colors.textMuted }]}>
            ₹{spent.toLocaleString('en-IN', { maximumFractionDigits: 0 })} of ₹{budget.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </Text>
        </View>
        <Text style={[styles.percentage, { color: isOver ? theme.colors.expense : isWarning ? '#f59e0b' : theme.colors.income }]}>
          {Math.round(percentage)}%
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.colors.border }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%` as any,
              backgroundColor: isOver ? theme.colors.expense : isWarning ? '#f59e0b' : color,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: { fontSize: 20, width: 28, textAlign: 'center' },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600' },
  meta: { fontSize: 12, marginTop: 2 },
  percentage: { fontSize: 14, fontWeight: '800' },
  track: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
