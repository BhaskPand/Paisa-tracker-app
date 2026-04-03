import React, { useCallback, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { BudgetBar } from '../components/BudgetBar';
import { dbGetCategorySpend } from '../database/db';
import { getCurrentMonthRange } from '../utils/smsParser';

export const BudgetsScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { categories, loadCategories, updateCategoryBudget } = useStore();
  const [budgets, setBudgets] = useState<Record<string, string>>({});

  const { start, end } = getCurrentMonthRange();
  const catSpend = (() => { try { return dbGetCategorySpend(start, end); } catch { return []; } })();

  useFocusEffect(useCallback(() => {
    loadCategories();
    // Init budget inputs from current values
    const initial: Record<string, string> = {};
    categories.forEach(c => {
      if (c.monthly_budget > 0) initial[c.id] = c.monthly_budget.toString();
    });
    setBudgets(initial);
  }, []));

  const handleSave = () => {
    let updated = 0;
    for (const [catId, budgetStr] of Object.entries(budgets)) {
      const budget = parseFloat(budgetStr) || 0;
      updateCategoryBudget(catId, budget);
      if (budget > 0) updated++;
    }
    Alert.alert('✅ Saved!', `${updated} budget(s) updated`, [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const expenseCategories = categories.filter(c => !['salary', 'transfer'].includes(c.id));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.colors.statusBar} />

      <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: theme.colors.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: theme.colors.text }]}>Monthly Budgets</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={[styles.saveBtn, { color: theme.colors.primary }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={[styles.infoCard, { backgroundColor: theme.colors.primaryMuted, borderColor: theme.colors.primary + '44' }]}>
          <Text style={[styles.infoText, { color: theme.colors.textMuted }]}>
            Set monthly spending limits for each category. You'll get a notification when you reach 80% of your budget.
          </Text>
        </View>

        {/* Current Budgets */}
        {categories.filter(c => c.monthly_budget > 0).length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Active Budgets</Text>
            {categories.filter(c => c.monthly_budget > 0).map(cat => {
              const spent = catSpend.find(c => c.category === cat.id)?.total ?? 0;
              return <BudgetBar key={cat.id} categoryName={cat.name} icon={cat.icon_emoji} spent={spent} budget={cat.monthly_budget} color={cat.color_hex} />;
            })}
          </View>
        )}

        {/* Set Budgets */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Set Budget Limits</Text>
          {expenseCategories.map(cat => (
            <View key={cat.id} style={[styles.budgetRow, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <Text style={styles.budgetIcon}>{cat.icon_emoji}</Text>
              <View style={styles.budgetInfo}>
                <Text style={[styles.budgetName, { color: theme.colors.text }]}>{cat.name}</Text>
                <Text style={[styles.budgetSpent, { color: theme.colors.textMuted }]}>
                  Spent: ₹{(catSpend.find(c => c.category === cat.id)?.total ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </Text>
              </View>
              <View style={[styles.budgetInputWrap, { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border }]}>
                <Text style={[styles.budgetCurrency, { color: theme.colors.textMuted }]}>₹</Text>
                <TextInput
                  value={budgets[cat.id] ?? ''}
                  onChangeText={t => setBudgets(prev => ({ ...prev, [cat.id]: t }))}
                  placeholder="0"
                  placeholderTextColor={theme.colors.placeholder}
                  keyboardType="numeric"
                  style={[styles.budgetInput, { color: theme.colors.text }]}
                />
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={[styles.saveMainBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSave}>
          <Text style={styles.saveMainBtnText}>💾 Save All Budgets</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  navHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  backBtn: { fontSize: 16, fontWeight: '600' },
  navTitle: { fontSize: 17, fontWeight: '700' },
  saveBtn: { fontSize: 15, fontWeight: '700' },
  content: { padding: 0 },
  infoCard: { margin: 16, padding: 14, borderRadius: 12, borderWidth: 1 },
  infoText: { fontSize: 13, lineHeight: 20 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '700', paddingHorizontal: 16, marginBottom: 10, marginTop: 8 },
  budgetRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginVertical: 4, padding: 12, borderRadius: 12, borderWidth: 1, gap: 10 },
  budgetIcon: { fontSize: 20 },
  budgetInfo: { flex: 1 },
  budgetName: { fontSize: 14, fontWeight: '600' },
  budgetSpent: { fontSize: 11, marginTop: 2 },
  budgetInputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, width: 100 },
  budgetCurrency: { fontSize: 14, marginRight: 2 },
  budgetInput: { flex: 1, fontSize: 14, fontWeight: '600', paddingVertical: 8 },
  saveMainBtn: { marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: 14, alignItems: 'center' },
  saveMainBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
