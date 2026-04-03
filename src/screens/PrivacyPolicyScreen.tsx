import React from 'react';
import { View, Text, ScrollView, StyleSheet, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../hooks/useTheme';

export const PrivacyPolicyScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.colors.statusBar} />

      <View style={[styles.navHeader, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backBtn, { color: theme.colors.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: theme.colors.text }]}>Privacy Policy</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={[styles.lastUpdated, { color: theme.colors.textMuted }]}>
          Last updated: January 2025
        </Text>

        <Text style={[styles.heading, { color: theme.colors.text }]}>Paisa Tracker Privacy Policy</Text>

        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          Paisa Tracker ("we", "our", or "the app") is committed to protecting your privacy.
          This privacy policy explains how we handle your data.
        </Text>

        <Text style={[styles.subheading, { color: theme.colors.text }]}>1. Data Storage</Text>
        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          All your financial data (transactions, accounts, budgets) is stored locally on your
          device using SQLite. We do NOT upload, transmit, or store any of your financial data
          on external servers. Your data stays on your device.
        </Text>

        <Text style={[styles.subheading, { color: theme.colors.text }]}>2. SMS Data</Text>
        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          When you use the SMS import feature, SMS messages are parsed locally on your device.
          The raw SMS text is stored in your local database for reference only. No SMS data is
          sent to any server.
        </Text>

        <Text style={[styles.subheading, { color: theme.colors.text }]}>3. AI Advisor (Optional)</Text>
        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          If you use the AI Savings Advisor feature, aggregated spending category totals
          (not individual transactions) are sent to Google's Gemini API to generate personalized
          advice. No merchant names, account numbers, or personal identifiable information is
          shared. This feature is optional and requires your explicit action.
        </Text>

        <Text style={[styles.subheading, { color: theme.colors.text }]}>4. Permissions</Text>
        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          • Clipboard: Used to paste SMS messages for import{'\n'}
          • Notifications: Used for budget alerts (optional){'\n'}
          • File System: Used for CSV export{'\n'}
          • No internet permission required for core features
        </Text>

        <Text style={[styles.subheading, { color: theme.colors.text }]}>5. Third-Party Services</Text>
        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          The only third-party service used is Google Gemini API for the optional AI advisor.
          We do not use analytics, advertising SDKs, or tracking tools.
        </Text>

        <Text style={[styles.subheading, { color: theme.colors.text }]}>6. Data Deletion</Text>
        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          You can delete any transaction, account, or all data at any time. Uninstalling the
          app will permanently remove all stored data from your device.
        </Text>

        <Text style={[styles.subheading, { color: theme.colors.text }]}>7. Contact</Text>
        <Text style={[styles.paragraph, { color: theme.colors.text }]}>
          For any privacy concerns, reach out to us at: support@paisatracker.app
        </Text>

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
  content: { padding: 20 },
  lastUpdated: { fontSize: 12, marginBottom: 16, fontStyle: 'italic' },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: 16 },
  subheading: { fontSize: 16, fontWeight: '700', marginTop: 20, marginBottom: 8 },
  paragraph: { fontSize: 14, lineHeight: 22, marginBottom: 8 },
});
