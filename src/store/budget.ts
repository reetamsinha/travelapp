import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export const budgetCategories = [
  { id: 'transport', label: 'Transport', icon: 'airplane-outline', color: '#5879A5' },
  { id: 'stay', label: 'Stay', icon: 'bed-outline', color: '#9B79AF' },
  { id: 'food', label: 'Food & drink', icon: 'restaurant-outline', color: '#D8754B' },
  { id: 'activities', label: 'Activities', icon: 'ticket-outline', color: '#C39A43' },
  { id: 'shopping', label: 'Shopping', icon: 'bag-outline', color: '#6E9B78' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline', color: '#87928C' },
] as const;

export type BudgetCategory = (typeof budgetCategories)[number]['id'];
export type ExpenseStatus = 'paid' | 'planned';
export type SplitMode = 'equal' | 'custom';
export type Expense = {
  id: string;
  tripId: string;
  title: string;
  category: BudgetCategory;
  amount: number;
  currency: string;
  baseRate: number;
  date: string;
  status: ExpenseStatus;
  paidBy: string;
  splitWith: string[];
  splitMode: SplitMode;
  splitAmounts: Record<string, number>;
  paymentMethod: string;
  note: string;
  createdAt: string;
};
export type TripBudget = { target: number; currency: string; limits: Partial<Record<BudgetCategory, number>> };
type BudgetState = {
  expenses: Expense[];
  budgets: Record<string, TripBudget>;
  members: Record<string, string[]>;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setBudget: (tripId: string, budget: TripBudget) => void;
  setLimit: (tripId: string, category: BudgetCategory, amount: number) => void;
  setMembers: (tripId: string, members: string[]) => void;
  saveExpense: (expense: Expense) => void;
  removeExpense: (id: string) => void;
};
const storageKey = 'travelmate-budget-v1';
type PersistedData = Pick<BudgetState, 'expenses' | 'budgets' | 'members'>;

export const useBudget = create<BudgetState>()((set, get) => {
  const persist = (data: PersistedData) => {
    void AsyncStorage.setItem(storageKey, JSON.stringify(data)).catch((error: unknown) => console.warn('Could not save budget changes.', error));
  };
  return {
    expenses: [], budgets: {}, members: {}, hydrated: false,
    hydrate: async () => {
      try {
        const saved = await AsyncStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<PersistedData>;
          set({ expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [], budgets: parsed.budgets && typeof parsed.budgets === 'object' ? parsed.budgets : {}, members: parsed.members && typeof parsed.members === 'object' ? parsed.members : {} });
        }
      } catch (error) {
        console.warn('Could not restore budget data.', error);
      } finally {
        set({ hydrated: true });
      }
    },
    setBudget: (tripId, budget) => {
      const budgets = { ...get().budgets, [tripId]: budget };
      set({ budgets }); persist({ budgets, expenses: get().expenses, members: get().members });
    },
    setLimit: (tripId, category, amount) => {
      const current = get().budgets[tripId] ?? { target: 0, currency: 'INR', limits: {} };
      const budgets = { ...get().budgets, [tripId]: { ...current, limits: { ...current.limits, [category]: amount } } };
      set({ budgets }); persist({ budgets, expenses: get().expenses, members: get().members });
    },
    setMembers: (tripId, names) => {
      const members = { ...get().members, [tripId]: names };
      set({ members }); persist({ budgets: get().budgets, expenses: get().expenses, members });
    },
    saveExpense: (expense) => {
      const previous = get().expenses;
      const expenses = previous.some((item) => item.id === expense.id) ? previous.map((item) => item.id === expense.id ? expense : item) : [expense, ...previous];
      set({ expenses }); persist({ budgets: get().budgets, expenses, members: get().members });
    },
    removeExpense: (id) => {
      const expenses = get().expenses.filter((item) => item.id !== id);
      set({ expenses }); persist({ budgets: get().budgets, expenses, members: get().members });
    },
  };
});
