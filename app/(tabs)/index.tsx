import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLoan } from '../../hooks/useLoan';
import { LoanService } from '../../services/loanService';
import SummaryCard from '../../components/ui/SummaryCard';

export default function Dashboard() {
  const { summary, loading, refreshData, loans } = useLoan();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    refreshData();
  }, []);

  const recentLoans = loans
    .filter(loan => loan.status === 'Active')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <ScrollView 
      style={[styles.container, { paddingTop: insets.top }]}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refreshData} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Loan Tracker</Text>
        <Text style={styles.subtitleText}>Manage your loans efficiently</Text>
      </View>

      <View style={styles.summaryContainer}>
        <SummaryCard
          title="Total Lent"
          value={LoanService.formatCurrency(summary.totalLent)}
          icon="trending-up"
          color="#2196F3"
        />
        <SummaryCard
          title="Outstanding Amount"
          value={LoanService.formatCurrency(summary.totalOutstanding)}
          icon="account-balance-wallet"
          color="#FF5722"
        />
        <SummaryCard
          title="Interest Earned"
          value={LoanService.formatCurrency(summary.totalInterest)}
          icon="monetization-on"
          color="#4CAF50"
        />
        <SummaryCard
          title="Active Loans"
          value={summary.activeLoans.toString()}
          icon="people"
          color="#FF9800"
        />
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/add-loan')}
          >
            <MaterialIcons name="add-circle" size={32} color="#2196F3" />
            <Text style={styles.actionText}>Add Loan</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/loans')}
          >
            <MaterialIcons name="list" size={32} color="#4CAF50" />
            <Text style={styles.actionText}>View Loans</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/reports')}
          >
            <MaterialIcons name="assessment" size={32} color="#FF9800" />
            <Text style={styles.actionText}>Reports</Text>
          </TouchableOpacity>
        </View>
      </View>

      {recentLoans.length > 0 && (
        <View style={styles.recentLoans}>
          <Text style={styles.sectionTitle}>Recent Active Loans</Text>
          {recentLoans.map((loan) => (
            <TouchableOpacity
              key={loan.id}
              style={styles.recentLoanCard}
              onPress={() => router.push(`/loan-detail?id=${loan.id}`)}
            >
              <View style={styles.recentLoanHeader}>
                <Text style={styles.recentLoanName}>{loan.borrowerName}</Text>
                <Text style={styles.recentLoanAmount}>
                  {LoanService.formatCurrency(loan.currentBalance)}
                </Text>
              </View>
              <Text style={styles.recentLoanDate}>
                Started: {new Date(loan.startDate).toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitleText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  summaryContainer: {
    padding: 16,
  },
  quickActions: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  recentLoans: {
    padding: 16,
  },
  recentLoanCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recentLoanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recentLoanName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  recentLoanAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF5722',
  },
  recentLoanDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});