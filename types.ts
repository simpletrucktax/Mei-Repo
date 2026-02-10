
export enum LoanType {
  PERSONAL = 'Personal',
  HOME = 'Home',
  GOLD = 'Gold',
  PLOT = 'Plot'
}

export enum LoanStatus {
  ACTIVE = 'Active',
  CLOSED = 'Closed'
}

export enum RecalculationType {
  REDUCE_EMI = 'Reduce EMI',
  REDUCE_TENURE = 'Reduce Tenure'
}

export interface PartPayment {
  id: string;
  amount: number;
  date: string;
  recalculationType: RecalculationType;
}

export interface Loan {
  id: string;
  name: string;
  type: LoanType;
  principalAmount: number;
  interestRate: number; // Annual %
  tenure: number; // Months
  emiAmount: number;
  startDate: string;
  bankName: string;
  status: LoanStatus;
  partPayments: PartPayment[];
}

export interface AmortizationRow {
  month: number;
  date: string;
  beginningBalance: number;
  emi: number;
  interest: number;
  principal: number;
  partPayment: number;
  endingBalance: number;
}

export interface MonthlySummary {
  monthLabel: string;
  totalEMI: number;
  totalPrincipal: number;
  totalInterest: number;
}
