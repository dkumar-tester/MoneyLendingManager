import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Loan } from '../../types/loan';
import { LoanService } from '../../services/loanService';

interface LoanCardProps {
  loan: Loan;
  onPress: () => void;
}

export default function LoanCard({ loan, onPress }: LoanCardProps) {
  const statusColor = loan.status === 'Active' ? '#4CAF50' : '#9E9E9E';
  const interestEarned = loan.currentBalance - loan.principalAmount;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.nameContainer}>
          <MaterialIcons name="person" size={20} color="#2196F3" />
          <Text style={styles.borrowerName}>{loan.borrowerName}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.statusText}>{loan.status}</Text>
        </View>
      </View>

      <View style={styles.amountRow}>
        <View style={styles.amountItem}>
          <Text style={styles.amountLabel}>Principal</Text>
          <Text style={styles.principalAmount}>
            {LoanService.formatCurrency(loan.principalAmount)}
          </Text>
        </View>
        <View style={styles.amountItem}>
          <Text style={styles.amountLabel}>Outstanding</Text>
          <Text style={styles.outstandingAmount}>
            {LoanService.formatCurrency(loan.currentBalance)}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.detailItem}>
          <MaterialIcons name="trending-up" size={16} color="#FF9800" />
          <Text style={styles.detailText}>{loan.interestRate}% monthly</Text>
        </View>
        <View style={styles.detailItem}>
          <MaterialIcons name="date-range" size={16} color="#9E9E9E" />
          <Text style={styles.detailText}>
            {new Date(loan.startDate).toLocaleDateString()}
          </Text>
        </View>
        {interestEarned > 0 && (
          <View style={styles.detailItem}>
            <MaterialIcons name="account-balance-wallet" size={16} color="#4CAF50" />
            <Text style={[styles.detailText, { color: '#4CAF50' }]}>
              +{LoanService.formatCurrency(interestEarned)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  borrowerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  amountItem: {
    flex: 1,
  },
  amountLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  principalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  outstandingAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF5722',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
});