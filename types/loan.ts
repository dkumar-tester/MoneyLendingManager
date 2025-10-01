export interface Loan {
  id: string;
  borrowerName: string;
  principalAmount: number;
  interestRate: number;
  startDate: string;
  currentBalance: number;
  status: 'Active' | 'Closed';
  lastInterestUpdate: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  loanId: string;
  amount: number;
  date: string;
  type: 'Payment' | 'Interest';
  description?: string;
  createdAt: string;
}

export interface LoanSummary {
  totalLent: number;
  totalOutstanding: number;
  totalInterest: number;
  activeLoans: number;
}

export interface PaymentData {
  amount: number;
  date: string;
  description?: string;
}