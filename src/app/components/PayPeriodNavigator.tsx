import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { formatPayPeriod, getCurrentPayPeriod } from '../utils/dateUtils';

interface PayPeriodNavigatorProps {
  currentPeriod: string;
  onPeriodChange: (period: string) => void;
}

export function PayPeriodNavigator({ currentPeriod, onPeriodChange }: PayPeriodNavigatorProps) {
  const handlePrevious = () => {
    const [year, month] = currentPeriod.split('-').map(Number);
    const prevMonth = new Date(year, month - 2, 15);
    const newPeriod = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, '0')}`;
    onPeriodChange(newPeriod);
  };

  const handleNext = () => {
    const [year, month] = currentPeriod.split('-').map(Number);
    const nextMonth = new Date(year, month, 15);
    const newPeriod = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}`;
    onPeriodChange(newPeriod);
  };

  const handleCurrent = () => {
    onPeriodChange(getCurrentPayPeriod());
  };

  return (
    <div className="flex items-center gap-2 bg-gradient-to-r from-pink-50 to-purple-50 p-3 rounded-xl border border-pink-200/50 shadow-sm">
      <Button
        variant="ghost"
        size="sm"
        onClick={handlePrevious}
        className="h-8 px-2 hover:bg-pink-100"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      
      <div className="flex items-center gap-2 px-3">
        <Calendar className="h-4 w-4 text-pink-600" />
        <span className="text-sm font-medium text-gray-700">
          {formatPayPeriod(currentPeriod)}
        </span>
      </div>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={handleNext}
        className="h-8 px-2 hover:bg-pink-100"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
      
      <Button
        variant="outline"
        size="sm"
        onClick={handleCurrent}
        className="h-8 ml-2 text-xs border-pink-300 hover:bg-pink-50"
      >
        Current Period
      </Button>
    </div>
  );
}
