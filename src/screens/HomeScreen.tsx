import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, StatusBar,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { BalanceCard } from '../components/BalanceCard';
import { TransactionCard } from '../components/TransactionCard';
import { AccountCard } from '../components/AccountCard';
import { EmptyState } from '../components/EmptyState';
import { SectionHeader } from '../components/SectionHeader';
import { formatAmountShort, getCurrentMonthRange } from '../utils/smsParser';
import { CATEGORIES } from '../constants';

export const HomeScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { accounts, transactions, totalBalance, loadAll } = useStore();
  const [refreshing, setRefreshing] = React.useState(false);

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  const onRefresh = () => {
    setRefreshing(true);
    loadAll();
    setTimeout(() => setRefreshing(false), 600);
  };

  const { start, end } = getCurrentMonthRange();
  const monthTx = transactions.filter(tx => tx.date >= start && tx.date <= end);
  const monthlyExpense = monthTx.filter(t => t.direction === 'debit').reduce((s, t) => s + t.amount, 0);
  const monthlyIncome = monthTx.filter(t => t.direction === 'credit').reduce((s, t) => s + t.amount, 0);

  const today = new Date().toISOString().split('T')[0];
  const todaySpend = transactions
    .filter(t => t.date === today && t.direction === 'debit')
    .reduce((s, t) => s + t.amount, 0);

  const categoryMap: Record<string, number> = {};
  monthTx.filter(t => t.direction === 'debit').forEach(t => {
    categoryMap[t.category] = (categoryMap[t.category] ?? 0) + t.amount;
  });
  const topCategories = Object.entries(categoryMap).sort(([, a], [, b]) => b - a).slice(0, 4);

  const recentTx = transactions.slice(0, 6);

  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning 🌅' : h < 17 ? 'Good afternoon ☀️' : 'Good evening 🌙';

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.colors.statusBar} backgroundColor={theme.colors.background} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.colors.textMuted }]}>{greeting}</Text>
            <Text style={[styles.appName, { color: theme.colors.text }]}>Paisa Tracker 💰</Text>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('AddTransaction')}
          >
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>

        <BalanceCard totalBalance={totalBalance} monthlyExpense={monthlyExpense} monthlyIncome={monthlyIncome} />

        {todaySpend > 0 && (
          <View style={[styles.todayPill, { backgroundColor: theme.colors.expenseLight }]}>
            <Text style={[styles.todayText, { color: theme.colors.expense }]}>
              📅 Today's spend: {formatAmountShort(todaySpend)}
            </Text>
          </View>
        )}

        {topCategories.length > 0 && (
          <>
            <SectionHeader title="This Month" actionLabel="Full Report" onAction={() => navigation.navigate('Reports')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsScroll}>
              {topCategories.map(([catId, amount]) => {
                const cat = CATEGORIES.find(c => c.id === catId);
                if (!cat) return null;
                return (
                  <View key={catId} style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                    <Text style={styles.statIcon}>{cat.icon}</Text>
                    <Text style={[styles.statAmount, { color: theme.colors.text }]}>{formatAmountShort(amount)}</Text>
                    <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>{cat.name.split('&')[0].trim()}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </>
        )}

        {accounts.length > 0 && (
          <>
            <SectionHeader title="Your Accounts" actionLabel="Manage" onAction={() => navigation.navigate('Profile')} />
            {accounts.map(acc => <AccountCard key={acc.id} account={acc} />)}
          </>
        )}

        <SectionHeader title="Recent Transactions" actionLabel="See All" onAction={() => navigation.navigate('Transactions')} />

        {recentTx.length === 0 ? (
          <EmptyState
            emoji="🧾"
            title="No transactions yet"
            subtitle="Tap + Add or import from SMS to get started"
          />
        ) : (
          recentTx.map(tx => (
            <TransactionCard
              key={tx.id}
              transaction={tx}
              onPress={t => navigation.navigate('TransactionDetail', { transaction: t })}
            />
          ))
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => navigation.navigate('AddTransaction')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 8,
  },
  greeting: { fontSize: 13 },
  appName: { fontSize: 22, fontWeight: '800' },
  addBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  todayPill: { marginHorizontal: 16, marginTop: -4, marginBottom: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  todayText: { fontSize: 13, fontWeight: '600' },
  statsScroll: { paddingHorizontal: 16, gap: 10, paddingBottom: 4 },
  statCard: { padding: 14, borderRadius: 14, borderWidth: 1, alignItems: 'center', width: 90, gap: 4 },
  statIcon: { fontSize: 22 },
  statAmount: { fontSize: 14, fontWeight: '700' },
  statLabel: { fontSize: 11 },
  fab: {
    position: 'absolute', bottom: 100, right: 20, width: 56, height: 56,
    borderRadius: 28, justifyContent: 'center', alignItems: 'center',
    elevation: 8, shadowColor: '#6366f1', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8,
  },
  fabText: { color: '#fff', fontSize: 26, lineHeight: 30 },
});
