import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { CATEGORIES } from '../constants';
import { generateId } from '../utils/smsParser';

export const AddTransactionScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { accounts, addTransaction } = useStore();

  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState('other');
  const [direction, setDirection] = useState<'debit' | 'credit'>('debit');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');

  const handleSave = () => {
    const parsedAmount = parseFloat(amount.replace(/,/g, ''));
    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }
    if (!merchant.trim()) {
      Alert.alert('Missing Merchant', 'Please enter a merchant or description');
      return;
    }
    if (!accountId) {
      Alert.alert('No Account', 'Please add an account in Profile first');
      return;
    }

    addTransaction({
      id: generateId(),
      amount: parsedAmount,
      date,
      merchant: merchant.trim(),
      category,
      account_id: accountId,
      upi_app: null,
      direction,
      raw_sms: null,
      upi_ref: null,
      notes: notes.trim() || null,
    });

    Alert.alert('✅ Added!', `${direction === 'credit' ? 'Income' : 'Expense'} of ₹${parsedAmount.toLocaleString('en-IN')} added`, [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const InputField = ({ label, value, onChangeText, placeholder, keyboardType, multiline }: any) => (
    <View style={styles.fieldWrap}>
      <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.placeholder}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.fieldInput, {
          backgroundColor: theme.colors.inputBg,
          borderColor: theme.colors.border,
          color: theme.colors.text,
          minHeight: multiline ? 80 : 48,
        }]}
      />
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.colors.statusBar} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Header */}
        <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backBtn, { color: theme.colors.primary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: theme.colors.text }]}>Add Transaction</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: theme.colors.primary }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Direction Toggle */}
          <View style={styles.dirRow}>
            {(['debit', 'credit'] as const).map(d => (
              <TouchableOpacity
                key={d}
                onPress={() => setDirection(d)}
                style={[styles.dirBtn, {
                  backgroundColor: direction === d
                    ? (d === 'debit' ? theme.colors.expenseLight : theme.colors.incomeLight)
                    : theme.colors.surface,
                  borderColor: direction === d
                    ? (d === 'debit' ? theme.colors.expense : theme.colors.income)
                    : theme.colors.border,
                }]}
              >
                <Text style={[styles.dirLabel, {
                  color: direction === d
                    ? (d === 'debit' ? theme.colors.expense : theme.colors.income)
                    : theme.colors.textMuted,
                }]}>
                  {d === 'debit' ? '↓ Expense' : '↑ Income'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <InputField label="Amount (₹)" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="numeric" />
          <InputField label="Merchant / Description" value={merchant} onChangeText={setMerchant} placeholder="e.g. Swiggy, Amazon, Salary" />
          <InputField label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="2025-01-15" />

          {/* Category Selection */}
          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catGrid}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[styles.catBtn, {
                    backgroundColor: category === cat.id ? cat.color + '20' : theme.colors.surface,
                    borderColor: category === cat.id ? cat.color : theme.colors.border,
                  }]}
                >
                  <Text style={styles.catIcon}>{cat.icon}</Text>
                  <Text style={[styles.catName, { color: category === cat.id ? cat.color : theme.colors.textMuted }]} numberOfLines={1}>
                    {cat.name.split('&')[0].trim()}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Account Selection */}
          {accounts.length > 0 && (
            <View style={styles.fieldWrap}>
              <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Account</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catGrid}>
                {accounts.map(acc => (
                  <TouchableOpacity
                    key={acc.id}
                    onPress={() => setAccountId(acc.id)}
                    style={[styles.catBtn, {
                      backgroundColor: accountId === acc.id ? theme.colors.primaryMuted : theme.colors.surface,
                      borderColor: accountId === acc.id ? theme.colors.primary : theme.colors.border,
                    }]}
                  >
                    <Text style={styles.catIcon}>{acc.icon}</Text>
                    <Text style={[styles.catName, { color: accountId === acc.id ? theme.colors.primary : theme.colors.textMuted }]} numberOfLines={1}>
                      {acc.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <InputField label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="Add a note..." multiline />

          <TouchableOpacity style={[styles.mainSaveBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSave}>
            <Text style={styles.mainSaveBtnText}>
              {direction === 'debit' ? '💸 Add Expense' : '💰 Add Income'}
            </Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  navHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  backBtn: { fontSize: 15, fontWeight: '600' },
  navTitle: { fontSize: 17, fontWeight: '700' },
  saveBtn: { fontSize: 15, fontWeight: '700' },
  content: { padding: 16 },
  dirRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  dirBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, alignItems: 'center' },
  dirLabel: { fontSize: 15, fontWeight: '700' },
  fieldWrap: { marginBottom: 18 },
  fieldLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  fieldInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  catGrid: { gap: 8, paddingVertical: 4 },
  catBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderWidth: 1, alignItems: 'center', gap: 4, minWidth: 72 },
  catIcon: { fontSize: 20 },
  catName: { fontSize: 11, fontWeight: '600' },
  mainSaveBtn: { padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 8 },
  mainSaveBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
