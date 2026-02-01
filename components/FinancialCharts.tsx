import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { FinancialReport } from '../types';
import { PieChart as PieChartIcon, BarChart3 } from 'lucide-react';

interface FinancialChartsProps {
  data: FinancialReport;
  currencySymbol: string;
}

const FinancialCharts: React.FC<FinancialChartsProps> = ({ data, currencySymbol }) => {
  // 1. Prepare Data for Bar Chart (Overview)
  const overviewData = [
    { name: 'Revenue', amount: data.totalRevenue },
    { name: 'Expenses', amount: data.totalExpense },
    { name: 'Net Income', amount: data.netIncome },
  ];

  // 2. Prepare Data for Pie Chart (Expense Breakdown)
  // Sort by amount desc, take top 5, group rest as "Other"
  const sortedExpenses = [...data.expenseItems].sort((a, b) => b.amount - a.amount);
  const topExpenses = sortedExpenses.slice(0, 5);
  const otherExpenses = sortedExpenses.slice(5);
  
  const pieData = topExpenses.map(item => ({
      name: item.label,
      value: item.amount
  }));

  if (otherExpenses.length > 0) {
      const otherTotal = otherExpenses.reduce((sum, item) => sum + item.amount, 0);
      pieData.push({ name: 'Others', value: otherTotal });
  }

  // Colors
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280'];
  
  // Helper for tick formatting
  const formatTick = (value: number) => {
    // If KRW, use "만" for 10000 units which is common in Korea
    if (currencySymbol === '₩') {
        return `₩${(value / 10000).toLocaleString()}만`;
    }
    // For others, just use simplified notation if very large, or standard locale
    if (value >= 1000000) return `${currencySymbol}${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${currencySymbol}${(value / 1000).toFixed(0)}k`;
    
    return `${currencySymbol}${value.toLocaleString()}`;
  };

  // Custom Tooltip for Bar Chart
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-lg shadow-xl text-sm">
          <p className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{label}</p>
          <p className="font-mono text-blue-600 dark:text-blue-400">
            {currencySymbol}{payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

    // Custom Tooltip for Pie Chart
    const CustomPieTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
          const data = payload[0];
          return (
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-lg shadow-xl text-sm">
              <p className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{data.name}</p>
              <p className="font-mono text-gray-600 dark:text-gray-300">
                {currencySymbol}{data.value.toLocaleString()}
              </p>
            </div>
          );
        }
        return null;
      };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Chart 1: Overview */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
        <div className="flex items-center space-x-2 mb-6">
            <BarChart3 className="text-blue-500" size={20} />
            <h3 className="font-semibold text-gray-900 dark:text-white">Financial Overview</h3>
        </div>
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overviewData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#6B7280', fontSize: 12 }} 
                        dy={10}
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#6B7280', fontSize: 12 }} 
                        tickFormatter={formatTick}
                    />
                    <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                        {overviewData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.name === 'Revenue' ? '#10B981' : entry.name === 'Expenses' ? '#EF4444' : '#3B82F6'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Expense Breakdown */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
        <div className="flex items-center space-x-2 mb-6">
            <PieChartIcon className="text-purple-500" size={20} />
            <h3 className="font-semibold text-gray-900 dark:text-white">Expense Breakdown</h3>
        </div>
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend 
                        layout="vertical" 
                        verticalAlign="middle" 
                        align="right"
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: '12px', color: '#9CA3AF' }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default FinancialCharts;