import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, StatusBar, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { VictoryBar, VictoryChart, VictoryTheme, VictoryAxis, VictoryLine } from 'victory-native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { SectionHeader } from '../components/SectionHeader';
import { EmptyState } from '../components/EmptyState';
import { formatAmountShort, getCurrentMonthRange } from '../utils/smsParser';
import { CATEGORIES } from '../constants';
import { dbGetLast6MonthsSummary, dbGetCategorySpend } from '../database/db';

const { width } = Dimensions.get('window');
const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export const ReportsScreen: React.FC = () => {
  const theme = useTheme();
  const { loadAll } = useStore();
  const [categoryData, setCategoryData] = useState<{ x: string; y: number; color: string }[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ x: string; y: number }[]>([]);
  const [totalMonthExpense, setTotalMonthExpense] = useState(0);

  useFocusEffect(useCallback(() => {
    loadAll();
    const { start, end } = getCurrentMonthRange();
    try {
      const catSpend = dbGetCategorySpend(start, end);
      const catChartData = catSpend.filter(c => c.total > 0).slice(0, 6).map(c => {
        const cat = CATEGORIES.find(ca => ca.id === c.category);
        return { x: cat?.icon ?? '📦', y: Math.round(c.total), color: cat?.color ?? '#94a3b8' };
      });
      setCategoryData(catChartData);
      setTotalMonthExpense(catSpend.reduce((s, c) => s + c.total, 0));

      const last6 = dbGetLast6MonthsSummary();
      setMonthlyData(last6.map(row => ({ x: MONTH_LABELS[parseInt(row.month) - 1], y: Math.round(row.total) })));
    } catch (e) { console.error(e); }
  }, []));

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={theme.colors.statusBar} backgroundColor={theme.colors.background} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Reports</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
            {new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: theme.colors.expenseLight }]}>
            <Text style={[styles.summaryLabel, { color: theme.colors.expense }]}>Total Spent</Text>
            <Text style={[styles.summaryValue, { color: theme.colors.expense }]}>{formatAmountShort(totalMonthExpense)}</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1 }]}>
            <Text style={[styles.summaryLabel, { color: theme.colors.textMuted }]}>Daily Average</Text>
            <Text style={[styles.summaryValue, { color: theme.colors.text }]}>
              {formatAmountShort(totalMonthExpense / (new Date().getDate() || 1))}
            </Text>
          </View>
        </View>

        {categoryData.length === 0 ? (
          <EmptyState emoji="📊" title="No data yet" subtitle="Add transactions to see your spending charts" />
        ) : (
          <>
            <SectionHeader title="Spending by Category" />
            <View style={[styles.chartCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
              <VictoryChart width={width - 48} height={220} theme={VictoryTheme.material} domainPadding={{ x: 20 }} padding={{ top: 20, bottom: 40, left: 56, right: 20 }}>
                <VictoryAxis style={{ tickLabels: { fill: theme.colors.textMuted, fontSize: 11 }, grid: { stroke: theme.colors.chartGrid, strokeWidth: 0.5 }, axis: { stroke: theme.colors.border } }} />
                <VictoryAxis dependentAxis tickFormat={v => formatAmountShort(v)} style={{ tickLabels: { fill: theme.colors.textMuted, fontSize: 10 }, grid: { stroke: theme.colors.chartGrid, strokeWidth: 0.5 }, axis: { stroke: theme.colors.border } }} />
                <VictoryBar data={categoryData} style={{ data: { fill: ({ datum }: any) => datum.color } }} cornerRadius={{ top: 4 }} animate={{ duration: 500 }} />
              </VictoryChart>
            </View>

            <SectionHeader title="Category Breakdown" />
            {categoryData.map((cat, i) => {
              const pct = totalMonthExpense > 0 ? (cat.y / totalMonthExpense) * 100 : 0;
              const catInfo = CATEGORIES.find(c => c.icon === cat.x);
              return (
                <View key={i} style={[styles.catRow, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                  <Text style={styles.catIcon}>{cat.x}</Text>
                  <View style={styles.catInfo}>
                    <View style={styles.catLabelRow}>
                      <Text style={[styles.catName, { color: theme.colors.text }]}>{catInfo?.name ?? 'Other'}</Text>
                      <Text style={[styles.catAmount, { color: theme.colors.text }]}>₹{cat.y.toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={[styles.catTrack, { backgroundColor: theme.colors.border }]}>
                      <View style={[styles.catFill, { width: `${pct}%` as any, backgroundColor: cat.color }]} />
                    </View>
                    <Text style={[styles.catPct, { color: theme.colors.textFaint }]}>{pct.toFixed(1)}% of total</Text>
                  </View>
                </View>
              );
            })}

            {monthlyData.length > 1 && (
              <>
                <SectionHeader title="6-Month Trend" />
                <View style={[styles.chartCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                  <VictoryChart width={width - 48} height={200} theme={VictoryTheme.material} padding={{ top: 20, bottom: 40, left: 56, right: 20 }}>
                    <VictoryAxis style={{ tickLabels: { fill: theme.colors.textMuted, fontSize: 11 }, axis: { stroke: theme.colors.border }, grid: { stroke: 'transparent' } }} />
                    <VictoryAxis dependentAxis tickFormat={v => formatAmountShort(v)} style={{ tickLabels: { fill: theme.colors.textMuted, fontSize: 10 }, grid: { stroke: theme.colors.chartGrid, strokeWidth: 0.5 }, axis: { stroke: theme.colors.border } }} />
                    <VictoryLine data={monthlyData} style={{ data: { stroke: theme.colors.primary, strokeWidth: 2.5 } }} animate={{ duration: 500 }} />
                  </VictoryChart>
                </View>
              </>
            )}
          </>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: { paddingHorizontal: 16, paddingTop: 56, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 2 },
  summaryRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginTop: 12 },
  summaryCard: { flex: 1, padding: 16, borderRadius: 14 },
  summaryLabel: { fontSize: 12, marginBottom: 4 },
  summaryValue: { fontSize: 22, fontWeight: '800' },
  chartCard: { marginHorizontal: 16, borderRadius: 16, borderWidth: 1, padding: 8, marginBottom: 8 },
  catRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginVertical: 4, padding: 12, borderRadius: 12, borderWidth: 1, gap: 10 },
  catIcon: { fontSize: 22, width: 32, textAlign: 'center' },
  catInfo: { flex: 1 },
  catLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName: { fontSize: 14, fontWeight: '600' },
  catAmount: { fontSize: 14, fontWeight: '700' },
  catTrack: { height: 6, borderRadius: 999, overflow: 'hidden', marginBottom: 4 },
  catFill: { height: '100%', borderRadius: 999 },
  catPct: { fontSize: 11 },
});
