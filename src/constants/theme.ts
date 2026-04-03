import { ColorSchemeName } from 'react-native';

export interface ThemeColors {
  background: string;
  card: string;
  surface: string;
  text: string;
  textMuted: string;
  textFaint: string;
  primary: string;
  primaryMuted: string;
  primaryLight: string;
  secondary: string;
  border: string;
  tabBar: string;
  tabBarActive: string;
  tabBarInactive: string;
  statusBar: 'light-content' | 'dark-content';
  income: string;
  incomeLight: string;
  expense: string;
  expenseLight: string;
  placeholder: string;
  inputBg: string;
  chartGrid: string;
}

export interface Theme {
  dark: boolean;
  colors: ThemeColors;
}

const lightColors: ThemeColors = {
  background: '#f8fafc',
  card: '#ffffff',
  surface: '#f1f5f9',
  text: '#0f172a',
  textMuted: '#64748b',
  textFaint: '#94a3b8',
  primary: '#6366f1',
  primaryMuted: '#eef2ff',
  primaryLight: '#4f46e5',
  secondary: '#22c55e',
  border: '#e2e8f0',
  tabBar: '#ffffff',
  tabBarActive: '#6366f1',
  tabBarInactive: '#94a3b8',
  statusBar: 'dark-content',
  income: '#16a34a',
  incomeLight: '#dcfce7',
  expense: '#ef4444',
  expenseLight: '#fef2f2',
  placeholder: '#94a3b8',
  inputBg: '#ffffff',
  chartGrid: '#e2e8f0',
};

const darkColors: ThemeColors = {
  background: '#0f172a',
  card: '#1e293b',
  surface: '#1e293b',
  text: '#f1f5f9',
  textMuted: '#94a3b8',
  textFaint: '#64748b',
  primary: '#818cf8',
  primaryMuted: '#1e1b4b',
  primaryLight: '#a5b4fc',
  secondary: '#4ade80',
  border: '#334155',
  tabBar: '#1e293b',
  tabBarActive: '#818cf8',
  tabBarInactive: '#64748b',
  statusBar: 'light-content',
  income: '#4ade80',
  incomeLight: '#052e16',
  expense: '#f87171',
  expenseLight: '#450a0a',
  placeholder: '#475569',
  inputBg: '#1e293b',
  chartGrid: '#334155',
};

const lightTheme: Theme = { dark: false, colors: lightColors };
const darkTheme: Theme = { dark: true, colors: darkColors };

export const getTheme = (colorScheme: ColorSchemeName): Theme => {
  return colorScheme === 'dark' ? darkTheme : lightTheme;
};
