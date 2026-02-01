import React from 'react';
import { TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface GoalProgressProps {
  totalExpense: number;
  budgetLimit: number;
  netIncome: number;
  savingsTarget: number;
  currencySymbol: string;
}

const ProgressBar: React.FC<{ 
  label: string; 
  current: number; 
  target: number; 
  isExpense?: boolean;
  currencySymbol: string;
}> = ({ label, current, target, isExpense = false, currencySymbol }) => {
  if (!target || target <= 0) return null;

  const percentage = Math.min(Math.max((current / target) * 100, 0), 100);
  
  // Color Logic
  let colorClass = 'bg-blue-600';
  let statusIcon = null;
  let statusText = '';
  
  if (isExpense) {
    // Expense Logic: Lower is better
    if (current > target) {
      colorClass = 'bg-red-500';
      statusIcon = <AlertTriangle size={14} className="text-red-500" />;
      statusText = 'Over Budget';
    } else {
      colorClass = 'bg-green-500';
      statusIcon = <CheckCircle2 size={14} className="text-green-500" />;
      statusText = 'Within Budget';
    }
  } else {
    // Income Logic: Higher is better
    if (current >= target) {
      colorClass = 'bg-green-500';
      statusIcon = <TrendingUp size={14} className="text-green-500" />;
      statusText = 'Target Met';
    } else {
      colorClass = 'bg-blue-500'; // Still working on it
      statusText = `${(100 - percentage).toFixed(0)}% to go`;
    }
  }

  return (
    <div className="mb-4 last:mb-0">
      <div className="flex justify-between items-end mb-1">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <div className="flex items-center space-x-2">
            {statusIcon}
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{statusText}</span>
            <span className="text-sm font-bold text-gray-900 dark:text-white">
                {percentage.toFixed(0)}%
            </span>
        </div>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
        <div 
          className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${colorClass}`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <div className="flex justify-between mt-1 text-xs text-gray-500 dark:text-gray-400 font-mono">
        <span>Current: {currencySymbol}{current.toLocaleString()}</span>
        <span>Goal: {currencySymbol}{target.toLocaleString()}</span>
      </div>
    </div>
  );
};

const GoalProgress: React.FC<GoalProgressProps> = ({ 
  totalExpense, 
  budgetLimit, 
  netIncome, 
  savingsTarget,
  currencySymbol
}) => {
  if ((!budgetLimit || budgetLimit <= 0) && (!savingsTarget || savingsTarget <= 0)) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm mt-8">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Goal Tracker</h3>
      <div className="space-y-6">
        <ProgressBar 
          label="Expense Budget" 
          current={totalExpense} 
          target={budgetLimit} 
          isExpense={true} 
          currencySymbol={currencySymbol}
        />
        <ProgressBar 
          label="Savings Target (Net Income)" 
          current={netIncome} 
          target={savingsTarget} 
          isExpense={false}
          currencySymbol={currencySymbol}
        />
      </div>
    </div>
  );
};

export default GoalProgress;