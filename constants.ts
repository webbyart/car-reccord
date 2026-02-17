import { format, subMonths, addMonths, startOfDay } from 'date-fns';
import { th } from 'date-fns/locale';
import { Period } from './types';

export const RATES = {
  'รถยนต์': 90,
  'อื่นๆ': 70,
};

export const DEPARTMENTS = [
  'ฝ่ายไอที',
  'ฝ่ายบุคคล',
  'ฝ่ายบัญชี',
  'ฝ่ายขาย',
  'ฝ่ายผลิต',
  'ฝ่ายจัดซื้อ',
  'ฝ่ายคลังสินค้า'
];

export const calculatePeriod = (date: Date): Period => {
  const targetDate = startOfDay(date);
  const day = targetDate.getDate();
  
  let periodStart: Date;
  let periodEnd: Date;

  // Using native Date methods to avoid export issues with date-fns setDate/set in some environments
  // This resolves the error: '"date-fns"' has no exported member named 'setDate'
  if (day >= 16) {
    periodStart = new Date(targetDate);
    periodStart.setDate(16);
    
    const nextMonth = addMonths(targetDate, 1);
    periodEnd = new Date(nextMonth);
    periodEnd.setDate(15);
  } else {
    const prevMonth = subMonths(targetDate, 1);
    periodStart = new Date(prevMonth);
    periodStart.setDate(16);
    
    periodEnd = new Date(targetDate);
    periodEnd.setDate(15);
  }

  return {
    start: periodStart,
    end: periodEnd,
    label: `${format(periodStart, 'dd/MM/yyyy')} - ${format(periodEnd, 'dd/MM/yyyy')}`
  };
};

export const formatThaiDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'd MMM yyyy', { locale: th });
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB' }).format(amount);
};