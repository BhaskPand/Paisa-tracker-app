import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { SectionHeader } from '../components/SectionHeader';
import { AccountCard } from '../components/AccountCard';
import { BudgetBar } from '../components/BudgetBar';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { exportToCSV } from '../utils/csvExport';
import { getAIAdvice } from '../utils/gemini';
import { dbGetCategorySpend } from '../database/db';
import { getCurrentMonthRange } from '../utils/smsParser';
import { CATEGORIES, STRINGS } from '../constants';

export const ProfileScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { accounts, categories, transactions, loadAll } = useStore();
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFromCache, setAiFromCache] = useState(false);
  const [exporting, setExporting] = useState(false);

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  const { start, end } = getCurrentMonthRange();
  const catSpend = (() => { try { return dbGetCategorySpend(start, end); } catch { return []; } })();
  const budgetedCategories = categories.filter(c => c.monthly_budget > 0);

  const handleGetAIAdvice = async (force = false) => {
    setAiLoading(true);
    try {
      const now = new Date();
      const totalExpense = catSpend.reduce((s, c) => s + c.total, 0);
      const totalIncome = transactions.filter(t => t.direction === 'credit' && t.date >= start && t.date <= end).reduce((s, t) => s + t.amount, 0);
      const catForAI = catSpend.map(c => { const cat = CATEGORIES.find(ca => ca.id === c.category); return { category: c.category, total: c.total, label: cat?.name ?? c.category }; });
      const { advice, fromCache } = await getAIAdvice(catForAI, totalExpense, totalIncome, now.getMonth() + 1, now.getFullYear(), force);
      setAiAdvice(advice);
      setAiFromCache(fromCache);
    } catch (e: any) {
      Alert.alert('AI Advisor', e?.message ?? STRINGS.aiAdvisorError);
    } finally {
      setAiLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportToCSV(transactions);
    } catch {
      Alert.alert('Export Failed', 'Could not export transactions.');
    } finally {
      setExporting(false);
    }
  };

  const MenuItem = ({ icon, label, onPress, color }: { icon: string; label: string; onPress: () => void; color?: string }) => (
    <TouchableOpacity style={[styles.menuItem, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]} onPress={onPress}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text style={[styles.menuLabel, { color: color ?? theme.colors.text }]}>{label}</Text>
      <Text style={[styles.menuChevron, { color: theme.colors.textFaint }]}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.colors.statusBar} backgroundColor={theme.colors.background} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Profile</Text>
        </View>

        <SectionHeader title="My Accounts" actionLabel="+ Add" onAction={() => navigation.navigate('AddAccount')} />
        {accounts.length === 0
          ? <EmptyState emoji="🏦" title="No accounts yet" subtitle="Add your bank accounts to track balance" />
          : accounts.map(acc => <AccountCard key={acc.id} account={acc} onPress={() => navigation.navigate('EditAccount', { account: acc })} />)
        }

        <SectionHeader title="Monthly Budgets" actionLabel="Set Budgets" onAction={() => navigation.navigate('Budgets')} />
        {budgetedCategories.length === 0 ? (
          <View style={[styles.noBudgetCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={styles.noBudgetEmoji}>💡</Text>
            <Text style={[styles.noBudgetText, { color: theme.colors.textMuted }]}>Set monthly budgets and get alerts when you hit 80%</Text>
            <TouchableOpacity style={[styles.setBudgetBtn, { backgroundColor: theme.colors.primary }]} onPress={() => navigation.navigate('Budgets')}>
              <Text style={styles.setBudgetBtnText}>Set Budgets</Text>
            </TouchableOpacity>
          </View>
        ) : (
          budgetedCategories.map(cat => {
            const spent = catSpend.find(c => c.category === cat.id)?.total ?? 0;
            return <BudgetBar key={cat.id} categoryName={cat.name} icon={cat.icon_emoji} spent={spent} budget={cat.monthly_budget} color={cat.color_hex} />;
          })
        )}

        <SectionHeader title="🤖 AI Savings Advisor" />
        <View style={[styles.aiCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          {aiAdvice === '' && !aiLoading && (
            <>
              <Text style={[styles.aiHint, { color: theme.colors.textMuted }]}>Get personalized savings advice powered by Google Gemini AI. Cached weekly, free.</Text>
              <TouchableOpacity style={[styles.aiBtn, { backgroundColor: theme.colors.primary }]} onPress={() => handleGetAIAdvice(false)}>
                <Text style={styles.aiBtnText}>✨ Get AI Advice</Text>
              </TouchableOpacity>
            </>
          )}
          {aiLoading && <LoadingSpinner message="Analyzing your spending..." />}
          {aiAdvice !== '' && !aiLoading && (
            <>
              {aiFromCache && <Text style={[styles.cacheNote, { color: theme.colors.textFaint }]}>{STRINGS.aiAdvisorCached}</Text>}
              <Text style={[styles.aiText, { color: theme.colors.text }]}>{aiAdvice}</Text>
              <TouchableOpacity style={[styles.refreshBtn, { borderColor: theme.colors.primary }]} onPress={() => handleGetAIAdvice(true)}>
                <Text style={[styles.refreshBtnText, { color: theme.colors.primary }]}>🔄 Refresh</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <SectionHeader title="Actions" />
        <MenuItem icon="📥" label="Import from SMS" onPress={() => navigation.navigate('ImportSMS')} />
        <MenuItem icon="📤" label={exporting ? 'Exporting…' : 'Export to CSV'} onPress={handleExport} />

        <SectionHeader title="App" />
        <MenuItem icon="🔒" label="Privacy Policy" onPress={() => navigation.navigate('PrivacyPolicy')} />
        <MenuItem icon="ℹ️" label="About Paisa Tracker" onPress={() => navigation.navigate('About')} />

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingTop: 56, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800' },
  menuItem: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginVertical: 4, padding: 14, borderRadius: 12, borderWidth: 1, gap: 12 },
  menuIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  menuChevron: { fontSize: 22 },
  noBudgetCard: { marginHorizontal: 16, padding: 20, borderRadius: 16, borderWidth: 1, alignItems: 'center', gap: 10 },
  noBudgetEmoji: { fontSize: 32 },
  noBudgetText: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
  setBudgetBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, marginTop: 4 },
  setBudgetBtnText: { color: '#fff', fontWeight: '700' },
  aiCard: { marginHorizontal: 16, padding: 16, borderRadius: 16, borderWidth: 1, minHeight: 120 },
  aiHint: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  aiBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  aiBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  cacheNote: { fontSize: 11, marginBottom: 12, fontStyle: 'italic' },
  aiText: { fontSize: 14, lineHeight: 22 },
  refreshBtn: { marginTop: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, alignItems: 'center' },
  refreshBtnText: { fontWeight: '700', fontSize: 14 },
});
