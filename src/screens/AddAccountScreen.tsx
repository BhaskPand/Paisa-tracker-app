import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { generateId } from '../utils/smsParser';
import type { Account } from '../database/schema';

const ACCOUNT_ICONS = ['🏦', '💳', '📱', '🏧', '💰', '🪙', '🏛️', '💵'];
const ACCOUNT_COLORS = ['#2563eb', '#7c3aed', '#059669', '#dc2626', '#d97706', '#0891b2', '#6366f1', '#ec4899'];

export const AddAccountScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { addAccount, updateAccount, deleteAccount } = useStore();

  const editing: Account | undefined = route.params?.account;

  const [name, setName] = useState(editing?.name ?? '');
  const [type, setType] = useState<Account['type']>(editing?.type ?? 'savings');
  const [last4, setLast4] = useState(editing?.last_4_digits ?? '');
  const [balance, setBalance] = useState(editing?.balance?.toString() ?? '');
  const [icon, setIcon] = useState(editing?.icon ?? '🏦');
  const [color, setColor] = useState(editing?.color ?? '#2563eb');

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please enter an account name');
      return;
    }

    const parsedBalance = parseFloat(balance.replace(/,/g, '')) || 0;

    const account: Account = {
      id: editing?.id ?? generateId(),
      name: name.trim(),
      type,
      last_4_digits: last4,
      balance: parsedBalance,
      color,
      icon,
    };

    if (editing) {
      updateAccount(account);
      Alert.alert('✅ Updated!', 'Account updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      addAccount(account);
      Alert.alert('✅ Added!', `${name} account added`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }
  };

  const handleDelete = () => {
    if (!editing) return;
    Alert.alert('Delete Account', `Are you sure you want to delete "${editing.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => {
          deleteAccount(editing.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.colors.statusBar} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.backBtn, { color: theme.colors.primary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.navTitle, { color: theme.colors.text }]}>{editing ? 'Edit Account' : 'Add Account'}</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveBtn, { color: theme.colors.primary }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Preview */}
          <View style={[styles.preview, { backgroundColor: color + '15', borderColor: color }]}>
            <Text style={{ fontSize: 32 }}>{icon}</Text>
            <Text style={[styles.previewName, { color: theme.colors.text }]}>{name || 'Account Name'}</Text>
            <Text style={[styles.previewBalance, { color }]}>
              ₹{(parseFloat(balance.replace(/,/g, '')) || 0).toLocaleString('en-IN')}
            </Text>
          </View>

          {/* Fields */}
          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Account Name</Text>
            <TextInput
              value={name} onChangeText={setName}
              placeholder="e.g. SBI Savings, HDFC Credit Card"
              placeholderTextColor={theme.colors.placeholder}
              style={[styles.input, { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border, color: theme.colors.text }]}
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Account Type</Text>
            <View style={styles.typeRow}>
              {(['savings', 'current', 'wallet', 'credit_card'] as const).map(t => (
                <TouchableOpacity key={t} onPress={() => setType(t)}
                  style={[styles.typeBtn, {
                    backgroundColor: type === t ? theme.colors.primaryMuted : theme.colors.surface,
                    borderColor: type === t ? theme.colors.primary : theme.colors.border,
                  }]}
                >
                  <Text style={[styles.typeLabel, { color: type === t ? theme.colors.primary : theme.colors.textMuted }]}>
                    {t === 'credit_card' ? 'Credit Card' : t.charAt(0).toUpperCase() + t.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Last 4 Digits</Text>
            <TextInput
              value={last4} onChangeText={t => setLast4(t.replace(/\D/g, '').slice(0, 4))}
              placeholder="1234" keyboardType="number-pad" maxLength={4}
              placeholderTextColor={theme.colors.placeholder}
              style={[styles.input, { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border, color: theme.colors.text }]}
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Current Balance (₹)</Text>
            <TextInput
              value={balance} onChangeText={setBalance}
              placeholder="0.00" keyboardType="numeric"
              placeholderTextColor={theme.colors.placeholder}
              style={[styles.input, { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border, color: theme.colors.text }]}
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Icon</Text>
            <View style={styles.iconRow}>
              {ACCOUNT_ICONS.map(ic => (
                <TouchableOpacity key={ic} onPress={() => setIcon(ic)}
                  style={[styles.iconBtn, { backgroundColor: icon === ic ? theme.colors.primaryMuted : theme.colors.surface, borderColor: icon === ic ? theme.colors.primary : theme.colors.border }]}
                >
                  <Text style={{ fontSize: 24 }}>{ic}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: theme.colors.textMuted }]}>Color</Text>
            <View style={styles.iconRow}>
              {ACCOUNT_COLORS.map(c => (
                <TouchableOpacity key={c} onPress={() => setColor(c)}
                  style={[styles.colorBtn, { backgroundColor: c, borderColor: color === c ? theme.colors.text : 'transparent', borderWidth: color === c ? 3 : 0 }]}
                />
              ))}
            </View>
          </View>

          <TouchableOpacity style={[styles.mainSaveBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSave}>
            <Text style={styles.mainSaveBtnText}>{editing ? '✅ Update Account' : '🏦 Add Account'}</Text>
          </TouchableOpacity>

          {editing && (
            <TouchableOpacity style={[styles.deleteBtn, { borderColor: theme.colors.expense }]} onPress={handleDelete}>
              <Text style={[styles.deleteBtnText, { color: theme.colors.expense }]}>🗑️ Delete Account</Text>
            </TouchableOpacity>
          )}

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
  preview: { alignItems: 'center', padding: 24, borderRadius: 20, borderWidth: 1.5, marginBottom: 24, gap: 6 },
  previewName: { fontSize: 18, fontWeight: '700' },
  previewBalance: { fontSize: 28, fontWeight: '900' },
  fieldWrap: { marginBottom: 18 },
  fieldLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  typeLabel: { fontSize: 13, fontWeight: '600' },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  iconBtn: { width: 48, height: 48, borderRadius: 12, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  colorBtn: { width: 36, height: 36, borderRadius: 18 },
  mainSaveBtn: { padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 8 },
  mainSaveBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  deleteBtn: { padding: 14, borderRadius: 14, alignItems: 'center', marginTop: 12, borderWidth: 1.5 },
  deleteBtnText: { fontWeight: '700', fontSize: 15 },
});
