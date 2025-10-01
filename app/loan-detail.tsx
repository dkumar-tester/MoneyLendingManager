import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Share, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLoan } from '../hooks/useLoan';
import { LoanService } from '../services/loanService';
import { Transaction } from '../types/loan';

export default function LoanDetailScreen() {
  const { id } = useLocalSearchParams();
  const { loans, transactions, deleteLoan } = useLoan();
  const insets = useSafeAreaInsets();
  
  const loan = loans.find(l => l.id === id);
  const loanTransactions = transactions
    .filter(t => t.loanId === id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (!loan) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Loan not found</Text>
      </View>
    );
  }

  const totalPaid = loanTransactions
    .filter(t => t.type === 'Payment')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleShare = async () => {
    try {
      const shareText = LoanService.generateShareText(loan, transactions);
      await Share.share({
        message: shareText,
        title: `Loan Details - ${loan.borrowerName}`
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Loan',
      `Are you sure you want to delete the loan for ${loan.borrowerName}? This action can not be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteLoan(loan.id);
            router.back();
          }
        }
      ]
    );
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        <View style={styles.transactionType}>
          <MaterialIcons
            name={item.type === 'Payment' ? 'payment' : 'trending-up'}
            size={20}
            color={item.type === 'Payment' ? '#4CAF50' : '#FF9800'}
          />
          <Text style={[
            styles.transactionTypeText,
            { color: item.type === 'Payment' ? '#4CAF50' : '#FF9800' }
          ]}>
            {item.type}
          </Text>
        </View>
        <Text style={[
          styles.transactionAmount,
          { color: item.type === 'Payment' ? '#4CAF50' : '#FF9800' }
        ]}>
          {item.type === 'Payment' ? '-' : '+'}
          {LoanService.formatCurrency(item.amount)}
        </Text>
      </View>
      <Text style={styles.transactionDate}>
        {new Date(item.date).toLocaleDateString()}
      </Text>
      {item.description && (
        <Text style={styles.transactionDescription}>{item.description}</Text>
      )}
    </View>
  );

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.borrowerInfo}>
          <Text style={styles.borrowerName}>{loan.borrowerName}</Text>
          <View style={[styles.statusBadge, { 
            backgroundColor: loan.status === 'Active' ? '#4CAF50' : '#9E9E9E' 
          }]}>
            <Text style={styles.statusText}>{loan.status}</Text>
          </View>
        </View>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <MaterialIcons name="share" size={20} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
            <MaterialIcons name="delete" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Principal Amount</Text>
          <Text style={styles.principalAmount}>
            {LoanService.formatCurrency(loan.principalAmount)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Interest Rate</Text>
          <Text style={styles.summaryValue}>{loan.interestRate}% monthly</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Paid</Text>
          <Text style={styles.paidAmount}>
            {LoanService.formatCurrency(totalPaid)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Outstanding Balance</Text>
          <Text style={styles.outstandingAmount}>
            {LoanService.formatCurrency(loan.currentBalance)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Start Date</Text>
          <Text style={styles.summaryValue}>
            {new Date(loan.startDate).toLocaleDateString()}
          </Text>
        </View>
      </View>

      {loan.status === 'Active' && (
        <TouchableOpacity
          style={styles.paymentButton}
          onPress={() => router.push(`/add-payment?loanId=${loan.id}`)}
        >
          <MaterialIcons name="payment" size={24} color="white" />
          <Text style={styles.paymentButtonText}>Record Payment</Text>
        </TouchableOpacity>
      )}

      <View style={styles.transactionsSection}>
        <Text style={styles.transactionsTitle}>
          Transaction History ({loanTransactions.length})
        </Text>
        
        {loanTransactions.length > 0 ? (
          <FlatList
            data={loanTransactions}
            renderItem={renderTransaction}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyTransactions}>
            <MaterialIcons name="history" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
  },
  borrowerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  borrowerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 12,
    marginLeft: 8,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
  },
  summaryCard: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  principalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  paidAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  outstandingAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF5722',
  },
  paymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    marginHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  paymentButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  transactionsSection: {
    padding: 16,
  },
  transactionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  transactionCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionType: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionTypeText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  transactionDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  transactionDescription: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  emptyTransactions: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
});