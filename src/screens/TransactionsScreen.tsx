import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, TextInput, StatusBar,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { TransactionCard } from '../components/TransactionCard';
import { CategoryFilter } from '../components/CategoryPill';
import { EmptyState } from '../components/EmptyState';

export const TransactionsScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { filters, setFilters, getFilteredTransactions, loadTransactions } = useStore();
  const [search, setSearch] = useState('');
  const [dirFilter, setDirFilter] = useState<'all' | 'debit' | 'credit'>('all');

  useFocusEffect(useCallback(() => { loadTransactions(); }, []));

  const filtered = getFilteredTransactions().filter(tx => {
    const matchSearch = search === '' || tx.merchant.toLowerCase().includes(search.toLowerCase());
    const matchDir = dirFilter === 'all' || tx.direction === dirFilter;
    return matchSearch && matchDir;
  });

  const totalShown = filtered.reduce((s, t) => t.direction === 'debit' ? s - t.amount : s + t.amount, 0);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.colors.statusBar} backgroundColor={theme.colors.background} />

      <View style={styles.topBar}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Transactions</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ImportSMS')}>
          <Text style={[styles.importBtn, { color: theme.colors.primary }]}>📥 Import SMS</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.searchBox, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search merchants..."
          placeholderTextColor={theme.colors.placeholder}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: theme.colors.textMuted, fontSize: 16 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.dirRow}>
        {(['all', 'debit', 'credit'] as const).map(d => (
          <TouchableOpacity
            key={d}
            onPress={() => setDirFilter(d)}
            style={[
              styles.dirBtn,
              { backgroundColor: dirFilter === d ? theme.colors.primary : theme.colors.surface, borderColor: dirFilter === d ? theme.colors.primary : theme.colors.border },
            ]}
          >
            <Text style={[styles.dirLabel, { color: dirFilter === d ? '#fff' : theme.colors.textMuted }]}>
              {d === 'all' ? 'All' : d === 'debit' ? '↓ Expense' : '↑ Income'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <CategoryFilter selected={filters.category} onSelect={id => setFilters({ category: id })} />

      {filtered.length > 0 && (
        <View style={[styles.summaryBar, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.summaryText, { color: theme.colors.textMuted }]}>{filtered.length} transactions</Text>
          <Text style={[styles.summaryAmount, { color: totalShown >= 0 ? theme.colors.income : theme.colors.expense }]}>
            {totalShown >= 0 ? '+' : ''}₹{Math.abs(totalShown).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TransactionCard transaction={item} onPress={tx => navigation.navigate('TransactionDetail', { transaction: tx })} />
        )}
        ListEmptyComponent={<EmptyState emoji="🔍" title="No transactions found" subtitle="Try adjusting your filters" />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100, flexGrow: 1 }}
      />

      <TouchableOpacity style={[styles.fab, { backgroundColor: theme.colors.primary }]} onPress={() => navigation.navigate('AddTransaction')}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 56, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800' },
  importBtn: { fontSize: 14, fontWeight: '600' },
  searchBox: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 10, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: 15 },
  dirRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 4 },
  dirBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  dirLabel: { fontSize: 13, fontWeight: '600' },
  summaryBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginVertical: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  summaryText: { fontSize: 13 },
  summaryAmount: { fontSize: 14, fontWeight: '700' },
  fab: { position: 'absolute', bottom: 100, right: 20, width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#6366f1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8 },
  fabText: { color: '#fff', fontSize: 26, lineHeight: 30 },
});
