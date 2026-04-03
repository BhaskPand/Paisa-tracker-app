import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  ScrollView, Alert, StatusBar, Platform, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { parseSMS, autoCategory, generateId } from '../utils/smsParser';
import { formatAmount } from '../utils/smsParser';
import { SAMPLE_SMS, STRINGS, CATEGORIES } from '../constants';
import type { ParsedSMS } from '../database/schema';

interface PreviewItem extends ParsedSMS {
  tempId: string;
  selectedAccountId: string;
  selectedCategory: string;
  selected: boolean;
}

export const ImportSMSScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();
  const { accounts, addTransaction } = useStore();

  const [smsText, setSmsText] = useState('');
  const [previews, setPreviews] = useState<PreviewItem[]>([]);
  const [importing, setImporting] = useState(false);
  const [mode, setMode] = useState<'paste' | 'reading'>('paste');

  const handlePasteFromClipboard = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (text) setSmsText(text);
      else Alert.alert('Clipboard empty', 'Copy an SMS message first, then tap this button');
    } catch {
      Alert.alert('Error', 'Could not read clipboard');
    }
  };

  const handleParse = () => {
    if (!smsText.trim()) {
      Alert.alert('Empty', 'Please paste or type an SMS message first');
      return;
    }
    // Support multiple SMS — split by double newline or common separators
    const messages = smsText.split(/\n{2,}|---+/).map(s => s.trim()).filter(Boolean);
    const parsed: PreviewItem[] = [];

    for (const msg of messages) {
      const result = parseSMS(msg);
      if (result) {
        const category = autoCategory(result.merchant ?? '', result.direction);
        // Match account by last 4 digits
        const matchedAccount = result.last4Digits
          ? accounts.find(a => a.last_4_digits === result.last4Digits)
          : null;

        parsed.push({
          ...result,
          tempId: generateId(),
          selectedAccountId: matchedAccount?.id ?? accounts[0]?.id ?? '',
          selectedCategory: category,
          selected: true,
        });
      }
    }

    if (parsed.length === 0) {
      Alert.alert('Not detected', 'No valid UPI/bank transaction found. Make sure you paste the full SMS text.');
    } else {
      setPreviews(parsed);
    }
  };

  const handleTryExample = () => {
    setSmsText(SAMPLE_SMS[Math.floor(Math.random() * SAMPLE_SMS.length)]);
  };

  const toggleSelect = (tempId: string) => {
    setPreviews(prev => prev.map(p => p.tempId === tempId ? { ...p, selected: !p.selected } : p));
  };

  const handleImport = async () => {
    const selected = previews.filter(p => p.selected);
    if (selected.length === 0) {
      Alert.alert('None selected', 'Select at least one transaction to import');
      return;
    }
    if (!accounts.length) {
      Alert.alert('No Account', 'Please add an account in Profile first');
      return;
    }

    setImporting(true);
    try {
      for (const item of selected) {
        addTransaction({
          id: generateId(),
          amount: item.amount,
          date: item.date.toISOString().split('T')[0],
          merchant: item.merchant ?? (item.direction === 'credit' ? 'Credit Received' : 'UPI Payment'),
          category: item.selectedCategory,
          account_id: item.selectedAccountId,
          upi_app: item.upiApp,
          direction: item.direction,
          raw_sms: item.rawSms,
          upi_ref: item.upiRef,
          notes: null,
        });
      }
      Alert.alert('✅ Imported!', `${selected.length} transaction(s) added successfully`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Import failed. Please try again.');
    } finally {
      setImporting(false);
    }
  };

  const cat = (id: string) => CATEGORIES.find(c => c.id === id);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.colors.statusBar} />

      {/* Header */}
      <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: theme.colors.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: theme.colors.text }]}>Import from SMS</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Info Card */}
        <View style={[styles.infoCard, { backgroundColor: theme.colors.primaryMuted, borderColor: theme.colors.primary + '44' }]}>
          <Text style={[styles.infoTitle, { color: theme.colors.primaryLight }]}>
            {Platform.OS === 'android' ? '📱 Android Auto-Import' : '📋 iPhone Manual Import'}
          </Text>
          <Text style={[styles.infoText, { color: theme.colors.textMuted }]}>
            {Platform.OS === 'android'
              ? 'Paste SMS messages from your banking/UPI apps. The parser understands GPay, PhonePe, Paytm, and all major bank formats.'
              : 'On iPhone, open your SMS app, long press a transaction message → Copy → come back here and tap Paste.'}
          </Text>
        </View>

        {/* Input Area */}
        <View style={styles.section}>
          <View style={styles.inputHeader}>
            <Text style={[styles.inputLabel, { color: theme.colors.textMuted }]}>Paste SMS Here</Text>
            <View style={styles.inputActions}>
              <TouchableOpacity
                style={[styles.smallBtn, { borderColor: theme.colors.border }]}
                onPress={handlePasteFromClipboard}
              >
                <Text style={[styles.smallBtnText, { color: theme.colors.primary }]}>📋 Paste</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallBtn, { borderColor: theme.colors.border }]}
                onPress={handleTryExample}
              >
                <Text style={[styles.smallBtnText, { color: theme.colors.textMuted }]}>Try example</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TextInput
            style={[styles.smsInput, { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border, color: theme.colors.text }]}
            placeholder={'Paste your UPI/bank SMS here...\n\nYou can paste multiple messages separated by blank lines.'}
            placeholderTextColor={theme.colors.placeholder}
            value={smsText}
            onChangeText={(t) => { setSmsText(t); setPreviews([]); }}
            multiline
            textAlignVertical="top"
          />
          <TouchableOpacity
            style={[styles.parseBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handleParse}
          >
            <Text style={styles.parseBtnText}>🔍 Parse SMS</Text>
          </TouchableOpacity>
        </View>

        {/* Preview Results */}
        {previews.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.previewHeader, { color: theme.colors.text }]}>
              Found {previews.length} transaction{previews.length > 1 ? 's' : ''} — Tap to deselect
            </Text>
            {previews.map(item => {
              const catInfo = cat(item.selectedCategory);
              const account = accounts.find(a => a.id === item.selectedAccountId);
              return (
                <TouchableOpacity
                  key={item.tempId}
                  style={[styles.previewCard, {
                    backgroundColor: item.selected ? theme.colors.card : theme.colors.surface,
                    borderColor: item.selected ? theme.colors.primary : theme.colors.border,
                    opacity: item.selected ? 1 : 0.5,
                  }]}
                  onPress={() => toggleSelect(item.tempId)}
                >
                  <View style={styles.previewRow}>
                    <Text style={styles.previewIcon}>{catInfo?.icon ?? '📦'}</Text>
                    <View style={styles.previewInfo}>
                      <Text style={[styles.previewMerchant, { color: theme.colors.text }]}>{item.merchant}</Text>
                      <Text style={[styles.previewMeta, { color: theme.colors.textMuted }]}>
                        {catInfo?.name} • {item.upiApp.toUpperCase()} • {item.date.toLocaleDateString('en-IN')}
                      </Text>
                      {account && (
                        <Text style={[styles.previewAccount, { color: theme.colors.textFaint }]}>
                          {account.name} (••{item.last4Digits ?? '??'})
                        </Text>
                      )}
                    </View>
                    <Text style={[styles.previewAmount, { color: item.direction === 'credit' ? theme.colors.income : theme.colors.expense }]}>
                      {item.direction === 'credit' ? '+' : '-'}{formatAmount(item.amount)}
                    </Text>
                  </View>
                  {item.selected && (
                    <View style={[styles.selectedBadge, { backgroundColor: theme.colors.primary }]}>
                      <Text style={styles.selectedBadgeText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[styles.importBtn, { backgroundColor: importing ? theme.colors.textFaint : theme.colors.secondary }]}
              onPress={handleImport}
              disabled={importing}
            >
              <Text style={styles.importBtnText}>
                {importing ? 'Importing...' : `✅ Import ${previews.filter(p => p.selected).length} Transaction(s)`}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Supported formats */}
        <View style={[styles.formatsCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.formatsTitle, { color: theme.colors.text }]}>Supported SMS Formats</Text>
          {[
            '✅ Google Pay — "Rs.500 debited from A/c XX1234..."',
            '✅ PhonePe — "INR 500 debited from A/c XX1234. UPI Ref..."',
            '✅ Paytm — "Your Paytm wallet is debited with INR 500..."',
            '✅ Bank SMS — "Your A/c XX1234 is debited with INR 500..."',
            '✅ HDFC, SBI, ICICI, Axis, Kotak formats',
          ].map(f => (
            <Text key={f} style={[styles.formatLine, { color: theme.colors.textMuted }]}>{f}</Text>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  navHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  backBtn: { fontSize: 16, fontWeight: '600' },
  navTitle: { fontSize: 17, fontWeight: '700' },
  infoCard: { margin: 16, padding: 14, borderRadius: 12, borderWidth: 1 },
  infoTitle: { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  infoText: { fontSize: 13, lineHeight: 20 },
  section: { paddingHorizontal: 16, marginBottom: 16 },
  inputHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  inputLabel: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  inputActions: { flexDirection: 'row', gap: 8 },
  smallBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1 },
  smallBtnText: { fontSize: 12, fontWeight: '600' },
  smsInput: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 14, minHeight: 140, lineHeight: 22 },
  parseBtn: { marginTop: 10, padding: 14, borderRadius: 12, alignItems: 'center' },
  parseBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  previewHeader: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  previewCard: { borderRadius: 12, borderWidth: 1.5, padding: 14, marginBottom: 10, position: 'relative' },
  previewRow: { flexDirection: 'row', alignItems: 'center' },
  previewIcon: { fontSize: 24, marginRight: 12 },
  previewInfo: { flex: 1 },
  previewMerchant: { fontSize: 15, fontWeight: '700' },
  previewMeta: { fontSize: 12, marginTop: 2 },
  previewAccount: { fontSize: 11, marginTop: 2 },
  previewAmount: { fontSize: 16, fontWeight: '800' },
  selectedBadge: { position: 'absolute', top: 10, right: 10, width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  selectedBadgeText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  importBtn: { marginTop: 12, padding: 16, borderRadius: 14, alignItems: 'center' },
  importBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  formatsCard: { margin: 16, padding: 16, borderRadius: 12, borderWidth: 1 },
  formatsTitle: { fontSize: 14, fontWeight: '700', marginBottom: 12 },
  formatLine: { fontSize: 12, lineHeight: 22 },
});
