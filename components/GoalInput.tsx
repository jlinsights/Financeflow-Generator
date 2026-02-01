import React from 'react';
import { Target } from 'lucide-react';

interface GoalInputProps {
  budgetLimit: number;
  setBudgetLimit: (val: number) => void;
  savingsTarget: number;
  setSavingsTarget: (val: number) => void;
  currencySymbol: string;
}

const GoalInput: React.FC<GoalInputProps> = ({ 
  budgetLimit, 
  setBudgetLimit, 
  savingsTarget, 
  setSavingsTarget,
  currencySymbol
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm transition-colors">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
        <Target size={16} className="text-blue-500" />
        <span>Financial Goals (Optional)</span>
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Budget Limit Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center space-x-1">
            <span>Expense Budget Limit</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400 dark:text-gray-500">{currencySymbol}</span>
            </div>
            <input
              type="number"
              min="0"
              value={budgetLimit || ''}
              onChange={(e) => setBudgetLimit(Number(e.target.value))}
              placeholder="e.g. 5,000,000"
              className="pl-7 w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 outline-none transition-colors placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Savings Target Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center space-x-1">
            <span>Savings Target (Net Income)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-400 dark:text-gray-500">{currencySymbol}</span>
            </div>
            <input
              type="number"
              min="0"
              value={savingsTarget || ''}
              onChange={(e) => setSavingsTarget(Number(e.target.value))}
              placeholder="e.g. 2,000,000"
              className="pl-7 w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block p-2.5 outline-none transition-colors placeholder:text-gray-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoalInput;