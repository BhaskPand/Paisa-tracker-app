import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { CATEGORIES } from '../constants';
import { formatAmount } from '../utils/smsParser';
import type { Transaction } from '../database/schema';

export const TransactionDetailScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { deleteTransaction } = useStore();

  const transaction: Transaction = route.params?.transaction;

  if (!transaction) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.text }}>Transaction not found</Text>
      </View>
    );
  }

  const cat = CATEGORIES.find(c => c.id === transaction.category);
  const isCredit = transaction.direction === 'credit';

  const handleDelete = () => {
    Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => {
          deleteTransaction(transaction.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const DetailRow = ({ label, value, color }: { label: string; value: string; color?: string }) => (
    <View style={[styles.detailRow, { borderBottomColor: theme.colors.border }]}>
      <Text style={[styles.detailLabel, { color: theme.colors.textMuted }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: color ?? theme.colors.text }]}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.colors.statusBar} />

      <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: theme.colors.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: theme.colors.text }]}>Transaction</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={[styles.heroIcon, { backgroundColor: (cat?.color ?? '#94a3b8') + '20' }]}>
            <Text style={{ fontSize: 36 }}>{cat?.icon ?? '📦'}</Text>
          </View>
          <Text style={[styles.heroMerchant, { color: theme.colors.text }]}>{transaction.merchant}</Text>
          <Text style={[styles.heroAmount, { color: isCredit ? theme.colors.income : theme.colors.expense }]}>
            {isCredit ? '+' : '-'}{formatAmount(transaction.amount)}
          </Text>
          <View style={[styles.dirBadge, { backgroundColor: isCredit ? theme.colors.incomeLight : theme.colors.expenseLight }]}>
            <Text style={[styles.dirBadgeText, { color: isCredit ? theme.colors.income : theme.colors.expense }]}>
              {isCredit ? '↑ Income' : '↓ Expense'}
            </Text>
          </View>
        </View>

        {/* Details */}
        <View style={[styles.detailsCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <DetailRow label="Date" value={transaction.date} />
          <DetailRow label="Category" value={`${cat?.icon ?? '📦'} ${cat?.name ?? 'Other'}`} />
          {transaction.upi_app && <DetailRow label="UPI App" value={transaction.upi_app.toUpperCase()} />}
          {transaction.upi_ref && <DetailRow label="UPI Reference" value={transaction.upi_ref} />}
          {transaction.notes && <DetailRow label="Notes" value={transaction.notes} />}
          <DetailRow label="Transaction ID" value={transaction.id} />
        </View>

        {/* Raw SMS */}
        {transaction.raw_sms && (
          <View style={[styles.smsCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <Text style={[styles.smsLabel, { color: theme.colors.textMuted }]}>Original SMS</Text>
            <Text style={[styles.smsText, { color: theme.colors.text }]}>{transaction.raw_sms}</Text>
          </View>
        )}

        {/* Delete Button */}
        <TouchableOpacity style={[styles.deleteBtn, { borderColor: theme.colors.expense }]} onPress={handleDelete}>
          <Text style={[styles.deleteBtnText, { color: theme.colors.expense }]}>🗑️ Delete Transaction</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  navHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  backBtn: { fontSize: 16, fontWeight: '600' },
  navTitle: { fontSize: 17, fontWeight: '700' },
  hero: { alignItems: 'center', paddingVertical: 32, gap: 8 },
  heroIcon: { width: 72, height: 72, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  heroMerchant: { fontSize: 22, fontWeight: '800' },
  heroAmount: { fontSize: 36, fontWeight: '900', letterSpacing: -1 },
  dirBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 4 },
  dirBadgeText: { fontSize: 13, fontWeight: '700' },
  detailsCard: { marginHorizontal: 16, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 0.5 },
  detailLabel: { fontSize: 13 },
  detailValue: { fontSize: 14, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  smsCard: { margin: 16, padding: 14, borderRadius: 12, borderWidth: 1 },
  smsLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  smsText: { fontSize: 13, lineHeight: 20 },
  deleteBtn: { marginHorizontal: 16, marginTop: 8, padding: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1.5 },
  deleteBtnText: { fontWeight: '700', fontSize: 15 },
});
