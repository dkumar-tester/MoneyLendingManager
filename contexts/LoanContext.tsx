import React, { createContext, ReactNode, useState, useEffect } from 'react';
import { Loan, Transaction, LoanSummary, PaymentData } from '../types/loan';
import { LoanService } from '../services/loanService';

interface LoanContextType {
  loans: Loan[];
  transactions: Transaction[];
  summary: LoanSummary;
  loading: boolean;
  addLoan: (borrowerName: string, amount: number, interestRate: number, startDate: string) => Promise<void>;
  addPayment: (loanId: string, paymentData: PaymentData) => Promise<void>;
  updateLoansWithInterest: () => Promise<void>;
  deleteLoan: (loanId: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

export const LoanContext = createContext<LoanContextType | undefined>(undefined);

export function LoanProvider({ children }: { children: ReactNode }) {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<LoanSummary>({
    totalLent: 0,
    totalOutstanding: 0,
    totalInterest: 0,
    activeLoans: 0
  });
  const [loading, setLoading] = useState(true);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  // Update summary when loans change
  useEffect(() => {
    setSummary(LoanService.calculateSummary(loans));
  }, [loans]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [loadedLoans, loadedTransactions] = await Promise.all([
        LoanService.getLoans(),
        LoanService.getTransactions()
      ]);
      setLoans(loadedLoans);
      setTransactions(loadedTransactions);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addLoan = async (borrowerName: string, amount: number, interestRate: number, startDate: string) => {
    const newLoan: Loan = {
      id: LoanService.generateId(),
      borrowerName,
      principalAmount: amount,
      interestRate,
      startDate,
      currentBalance: amount,
      status: 'Active',
      lastInterestUpdate: startDate,
      createdAt: new Date().toISOString()
    };

    const updatedLoans = [...loans, newLoan];
    setLoans(updatedLoans);
    await LoanService.saveLoans(updatedLoans);
  };

  const addPayment = async (loanId: string, paymentData: PaymentData) => {
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return;

    // Create payment transaction
    const paymentTransaction: Transaction = {
      id: LoanService.generateId(),
      loanId,
      amount: paymentData.amount,
      date: paymentData.date,
      type: 'Payment',
      description: paymentData.description || 'Payment received',
      createdAt: new Date().toISOString()
    };

    // Update loan balance
    const newBalance = loan.currentBalance - paymentData.amount;
    const updatedLoan: Loan = {
      ...loan,
      currentBalance: Math.max(0, newBalance),
      status: newBalance <= 0 ? 'Closed' : 'Active'
    };

    const updatedLoans = loans.map(l => l.id === loanId ? updatedLoan : l);
    const updatedTransactions = [...transactions, paymentTransaction];

    setLoans(updatedLoans);
    setTransactions(updatedTransactions);

    await Promise.all([
      LoanService.saveLoans(updatedLoans),
      LoanService.saveTransactions(updatedTransactions)
    ]);
  };

  const updateLoansWithInterest = async () => {
    const updatedLoans: Loan[] = [];
    const newTransactions: Transaction[] = [];

    for (const loan of loans) {
      if (loan.status === 'Active') {
        const { updatedLoan, interestTransaction } = LoanService.updateLoanWithInterest(loan);
        updatedLoans.push(updatedLoan);
        if (interestTransaction) {
          newTransactions.push(interestTransaction);
        }
      } else {
        updatedLoans.push(loan);
      }
    }

    if (newTransactions.length > 0) {
      const allTransactions = [...transactions, ...newTransactions];
      setLoans(updatedLoans);
      setTransactions(allTransactions);

      await Promise.all([
        LoanService.saveLoans(updatedLoans),
        LoanService.saveTransactions(allTransactions)
      ]);
    }
  };

  const deleteLoan = async (loanId: string) => {
    const updatedLoans = loans.filter(l => l.id !== loanId);
    const updatedTransactions = transactions.filter(t => t.loanId !== loanId);

    setLoans(updatedLoans);
    setTransactions(updatedTransactions);

    await Promise.all([
      LoanService.saveLoans(updatedLoans),
      LoanService.saveTransactions(updatedTransactions)
    ]);
  };

  const refreshData = async () => {
    await loadData();
    await updateLoansWithInterest();
  };

  return (
    <LoanContext.Provider value={{
      loans,
      transactions,
      summary,
      loading,
      addLoan,
      addPayment,
      updateLoansWithInterest,
      deleteLoan,
      refreshData
    }}>
      {children}
    </LoanContext.Provider>
  );
}