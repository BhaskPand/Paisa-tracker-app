import { create } from 'zustand';
import type { Transaction, Account, Category, Filters } from '../database/schema';
import {
  dbGetTransactions, dbAddTransaction, dbDeleteTransaction,
  dbGetAccounts, dbAddAccount, dbUpdateAccount, dbDeleteAccount,
  dbGetCategories, dbUpdateCategoryBudget, dbGetTotalBalance,
} from '../database/db';

interface AppState {
  // Data
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  totalBalance: number;
  dbReady: boolean;

  // Filters
  filters: Filters;
  setFilters: (filters: Partial<Filters>) => void;
  getFilteredTransactions: () => Transaction[];

  // Actions
  setDbReady: (ready: boolean) => void;
  loadAll: () => void;
  loadTransactions: () => void;
  loadAccounts: () => void;
  loadCategories: () => void;

  // Transaction CRUD
  addTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;

  // Account CRUD
  addAccount: (account: Account) => void;
  updateAccount: (account: Account) => void;
  deleteAccount: (id: string) => void;

  // Category
  updateCategoryBudget: (id: string, budget: number) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  transactions: [],
  accounts: [],
  categories: [],
  totalBalance: 0,
  dbReady: false,

  filters: {
    category: null,
    dateRange: null,
    direction: 'all',
  },

  setFilters: (newFilters) =>
    set(state => ({ filters: { ...state.filters, ...newFilters } })),

  getFilteredTransactions: () => {
    const { transactions, filters } = get();
    return transactions.filter(tx => {
      if (filters.category && tx.category !== filters.category) return false;
      if (filters.direction !== 'all' && tx.direction !== filters.direction) return false;
      if (filters.dateRange) {
        if (tx.date < filters.dateRange.start || tx.date > filters.dateRange.end) return false;
      }
      return true;
    });
  },

  setDbReady: (ready) => set({ dbReady: ready }),

  loadAll: () => {
    try {
      const transactions = dbGetTransactions();
      const accounts = dbGetAccounts();
      const categories = dbGetCategories();
      const totalBalance = dbGetTotalBalance();
      set({ transactions, accounts, categories, totalBalance });
    } catch (e) {
      console.error('Failed to load data:', e);
    }
  },

  loadTransactions: () => {
    try {
      const transactions = dbGetTransactions();
      set({ transactions });
    } catch (e) {
      console.error('Failed to load transactions:', e);
    }
  },

  loadAccounts: () => {
    try {
      const accounts = dbGetAccounts();
      const totalBalance = dbGetTotalBalance();
      set({ accounts, totalBalance });
    } catch (e) {
      console.error('Failed to load accounts:', e);
    }
  },

  loadCategories: () => {
    try {
      const categories = dbGetCategories();
      set({ categories });
    } catch (e) {
      console.error('Failed to load categories:', e);
    }
  },

  // Transaction CRUD
  addTransaction: (tx) => {
    try {
      dbAddTransaction(tx);
      get().loadAll();
    } catch (e) {
      console.error('Failed to add transaction:', e);
    }
  },

  deleteTransaction: (id) => {
    try {
      dbDeleteTransaction(id);
      get().loadAll();
    } catch (e) {
      console.error('Failed to delete transaction:', e);
    }
  },

  // Account CRUD
  addAccount: (account) => {
    try {
      dbAddAccount(account);
      get().loadAll();
    } catch (e) {
      console.error('Failed to add account:', e);
    }
  },

  updateAccount: (account) => {
    try {
      dbUpdateAccount(account);
      get().loadAll();
    } catch (e) {
      console.error('Failed to update account:', e);
    }
  },

  deleteAccount: (id) => {
    try {
      dbDeleteAccount(id);
      get().loadAll();
    } catch (e) {
      console.error('Failed to delete account:', e);
    }
  },

  // Category
  updateCategoryBudget: (id, budget) => {
    try {
      dbUpdateCategoryBudget(id, budget);
      get().loadCategories();
    } catch (e) {
      console.error('Failed to update budget:', e);
    }
  },
}));
