import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import type { Transaction } from '../database/schema';

export const exportToCSV = async (transactions: Transaction[]): Promise<void> => {
  if (transactions.length === 0) {
    throw new Error('No transactions to export');
  }

  // CSV Header
  const header = 'Date,Merchant,Amount,Type,Category,UPI App,UPI Ref,Account ID,Notes';

  // CSV Rows
  const rows = transactions.map(tx => {
    const escapeCsv = (val: string | null | undefined): string => {
      if (!val) return '';
      // Escape quotes and wrap in quotes if contains comma
      const escaped = val.replace(/"/g, '""');
      return escaped.includes(',') ? `"${escaped}"` : escaped;
    };

    return [
      tx.date,
      escapeCsv(tx.merchant),
      tx.direction === 'credit' ? tx.amount : -tx.amount,
      tx.direction === 'credit' ? 'Income' : 'Expense',
      tx.category,
      escapeCsv(tx.upi_app),
      escapeCsv(tx.upi_ref),
      tx.account_id,
      escapeCsv(tx.notes),
    ].join(',');
  });

  const csvContent = [header, ...rows].join('\n');

  // Generate filename with date
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const filename = `paisa-tracker-${dateStr}.csv`;
  const filePath = `${FileSystem.documentDirectory}${filename}`;

  // Write file
  await FileSystem.writeAsStringAsync(filePath, csvContent, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  // Share file
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(filePath, {
      mimeType: 'text/csv',
      dialogTitle: 'Export Transactions',
      UTI: 'public.comma-separated-values-text',
    });
  } else {
    throw new Error('Sharing is not available on this device');
  }
};
