export interface FinancialItem {
  label: string;
  amount: number;
  percentage?: string;
}

export interface BudgetComparisonItem {
  category: string;
  budget: number; // AI estimated or derived
  actual: number;
  variance: number;
  variancePercent: string;
  note: string;
}

export interface NextYearBudgetItem {
  category: string;
  currentAmount: number;
  proposedAmount: number;
  changePercent: string;
  rationale: string;
}

export interface BusinessPlanSection {
  heading: string;
  content: string; // Markdown or HTML supported text
}

export interface PriorYearComparisonItem {
  category: string;
  currentAmount: number;
  priorAmount: number;
  changeAmount: number;
  changePercent: string;
}

export interface FinancialReport {
  year: string;
  title: string;
  totalRevenue: number;
  totalExpense: number;
  netIncome: number;
  revenueItems: FinancialItem[];
  expenseItems: FinancialItem[];
  assets?: {
    current: FinancialItem[];
    nonCurrent: FinancialItem[];
    total: number;
  };
  summaryNote?: string;
  
  // New Optional Sections
  budgetComparison?: {
    items: BudgetComparisonItem[];
    totalBudget: number;
    totalActual: number;
  };
  nextYearBudget?: {
    items: NextYearBudgetItem[];
    totalCurrent: number;
    totalProposed: number;
  };
  businessPlan?: {
    title: string;
    sections: BusinessPlanSection[];
  };
  priorYearComparison?: {
    items: PriorYearComparisonItem[];
    totalCurrent: number;
    totalPrior: number;
  };
}

export interface GeneratedCode {
  full: string;
  part1: string; // Header, Styles, First half
  part2: string; // Second half, Footer
}

export enum ReportType {
  INCOME_STATEMENT = 'INCOME_STATEMENT',
  BALANCE_SHEET = 'BALANCE_SHEET',
  BUDGET_COMPARISON = 'BUDGET_COMPARISON',
  NEXT_YEAR_BUDGET = 'NEXT_YEAR_BUDGET',
  BUSINESS_PLAN = 'BUSINESS_PLAN',
  PRIOR_YEAR_COMPARISON = 'PRIOR_YEAR_COMPARISON'
}

export type OutputLanguage = 'KO' | 'EN';