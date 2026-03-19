export interface Expense {
  expenseId: number;
  title: string;
  category: string;
  amount: number;
  date: string;
}

export interface MonthlySummary {
  month: string;
  total: number;
}

export interface CategorySummary {
  category: string;
  total: number;
}

export interface DashboardSummary {
  totalExpenses: number;
  totalTransactions: number;
  averageExpense: number;
  topCategory: string;
}
