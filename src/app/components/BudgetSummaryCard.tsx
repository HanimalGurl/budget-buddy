import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { formatCurrency } from '../utils/dateUtils';
import { TrendingUp, TrendingDown, Wallet, CreditCard } from 'lucide-react';

interface BudgetSummaryCardProps {
  title: string;
  amount: number;
  icon: 'income' | 'expense' | 'balance' | 'amex';
  trend?: number;
}

export function BudgetSummaryCard({ title, amount, icon, trend }: BudgetSummaryCardProps) {
  const iconMap = {
    income: TrendingUp,
    expense: TrendingDown,
    balance: Wallet,
    amex: CreditCard
  };

  const Icon = iconMap[icon];

  const colorMap = {
    income: 'text-emerald-600',
    expense: 'text-rose-500',
    balance: 'text-purple-600',
    amex: 'text-pink-600'
  };

  const bgMap = {
    income: 'bg-gradient-to-br from-emerald-50 to-teal-50',
    expense: 'bg-gradient-to-br from-rose-50 to-pink-50',
    balance: 'bg-gradient-to-br from-purple-50 to-indigo-50',
    amex: 'bg-gradient-to-br from-pink-50 to-fuchsia-50'
  };

  return (
    <Card className={`${bgMap[icon]} border-none shadow-sm`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-700">{title}</CardTitle>
        <Icon className={`h-5 w-5 ${colorMap[icon]}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900">{formatCurrency(amount)}</div>
        {trend !== undefined && (
          <p className="text-xs text-gray-600 mt-1">
            {trend > 0 ? '+' : ''}{trend}% from last month
          </p>
        )}
      </CardContent>
    </Card>
  );
}