
import { Loan, AmortizationRow, RecalculationType } from '../types';

export const calculateEMI = (principal: number, annualRate: number, tenureMonths: number): number => {
  const monthlyRate = annualRate / (12 * 100);
  if (monthlyRate === 0) return principal / tenureMonths;
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) / (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi * 100) / 100;
};

export const getAmortizationSchedule = (loan: Loan): AmortizationRow[] => {
  const schedule: AmortizationRow[] = [];
  let currentBalance = loan.principalAmount;
  const monthlyRate = loan.interestRate / (12 * 100);
  let currentEmi = loan.emiAmount;
  
  const startDate = new Date(loan.startDate);
  let month = 1;

  while (currentBalance > 0.5 && month < 600) { // Limit to 50 years max
    const date = new Date(startDate);
    date.setMonth(startDate.getMonth() + (month - 1));
    const dateString = date.toISOString().split('T')[0];

    // Find any part payments for this specific month/date
    const partPaymentsForMonth = loan.partPayments.filter(p => {
      const pDate = new Date(p.date);
      return pDate.getMonth() === date.getMonth() && pDate.getFullYear() === date.getFullYear();
    });
    const totalPartPayment = partPaymentsForMonth.reduce((acc, curr) => acc + curr.amount, 0);

    const interest = currentBalance * monthlyRate;
    let principal = currentEmi - interest;
    
    if (principal + totalPartPayment > currentBalance) {
      principal = currentBalance;
    }

    const beginningBalance = currentBalance;
    currentBalance = Math.max(0, currentBalance - principal - totalPartPayment);

    schedule.push({
      month,
      date: dateString,
      beginningBalance,
      emi: principal + interest,
      interest,
      principal,
      partPayment: totalPartPayment,
      endingBalance: currentBalance
    });

    // Handle recalculation if there was a part payment
    if (totalPartPayment > 0) {
      const lastPartPayment = partPaymentsForMonth[partPaymentsForMonth.length - 1];
      if (lastPartPayment.recalculationType === RecalculationType.REDUCE_EMI) {
        const remainingTenure = loan.tenure - month;
        if (remainingTenure > 0) {
           currentEmi = calculateEMI(currentBalance, loan.interestRate, remainingTenure);
        }
      }
      // If REDUCE_TENURE, we keep the same EMI, which naturally exhausts the principal faster
    }

    month++;
  }

  return schedule;
};

// Fixed: Replaced findLast with a manual reverse search to maintain compatibility across ES versions
export const getOutstandingAmount = (loan: Loan): number => {
  const schedule = getAmortizationSchedule(loan);
  const now = new Date();
  
  let lastPaidMonth = null;
  for (let i = schedule.length - 1; i >= 0; i--) {
    if (new Date(schedule[i].date) <= now) {
      lastPaidMonth = schedule[i];
      break;
    }
  }
  
  return lastPaidMonth ? lastPaidMonth.endingBalance : loan.principalAmount;
};

export const getNextEMIDate = (loan: Loan): string => {
  const schedule = getAmortizationSchedule(loan);
  const now = new Date();
  const nextMonth = schedule.find(row => new Date(row.date) > now);
  return nextMonth ? nextMonth.date : 'Loan Closed';
};

export const getSavingsFromPrepayment = (loan: Loan, amount: number, date: string): number => {
  // Calculate original total interest
  const originalSchedule = getAmortizationSchedule(loan);
  const originalInterest = originalSchedule.reduce((acc, curr) => acc + curr.interest, 0);

  // Calculate new total interest with the hypothetical part payment
  const modifiedLoan: Loan = {
    ...loan,
    partPayments: [...loan.partPayments, { id: 'hypothetical', amount, date, recalculationType: RecalculationType.REDUCE_TENURE }]
  };
  const newSchedule = getAmortizationSchedule(modifiedLoan);
  const newInterest = newSchedule.reduce((acc, curr) => acc + curr.interest, 0);

  return originalInterest - newInterest;
};
