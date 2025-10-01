import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLoan } from '../hooks/useLoan';

export default function AddPaymentScreen() {
  const { loanId } = useLocalSearchParams();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { loans, addPayment } = useLoan();
  const insets = useSafeAreaInsets();
  
  const loan = loans.find(l => l.id === loanId);

  if (!loan) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Loan not found</Text>
      </View>
    );
  }

  const handleSubmit = async () => {
    const paymentAmount = parseFloat(amount);
    if (!paymentAmount || paymentAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid payment amount');
      return;
    }
    
    if (paymentAmount > loan.currentBalance) {
      Alert.alert(
        'Payment Exceeds Balance',
        `Payment amount (₹${paymentAmount.toLocaleString()}) exceeds outstanding balance (₹${loan.currentBalance.toLocaleString()}). Do you want to proceed?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Proceed', onPress: processPayment }
        ]
      );
      return;
    }

    processPayment();
  };

  const processPayment = async () => {
    setLoading(true);
    try {
      await addPayment(loan.id, {
        amount: parseFloat(amount),
        date,
        description: description.trim() || undefined
      });
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to record payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.loanInfo}>
        <Text style={styles.borrowerName}>{loan.borrowerName}</Text>
        <Text style={styles.outstandingBalance}>
          Outstanding: ₹{loan.currentBalance.toLocaleString()}
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Payment Amount *</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="currency-rupee" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              placeholder="Enter payment amount"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Payment Date</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="date-range" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description (Optional)</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="note" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={description}
              onChangeText={setDescription}
              placeholder="Payment note or description"
              multiline
            />
          </View>
        </View>

        {amount && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>Payment Summary</Text>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Payment Amount:</Text>
              <Text style={styles.previewValue}>₹{parseFloat(amount || '0').toLocaleString()}</Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Remaining Balance:</Text>
              <Text style={styles.previewValue}>
                ₹{Math.max(0, loan.currentBalance - parseFloat(amount || '0')).toLocaleString()}
              </Text>
            </View>
            {(loan.currentBalance - parseFloat(amount || '0')) <= 0 && (
              <View style={styles.paidOffNotice}>
                <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.paidOffText}>This payment will close the loan!</Text>
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <Text style={styles.submitButtonText}>Recording Payment...</Text>
          ) : (
            <>
              <MaterialIcons name="payment" size={24} color="white" />
              <Text style={styles.submitButtonText}>Record Payment</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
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
  loanInfo: {
    backgroundColor: '#2196F3',
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  borrowerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  outstandingBalance: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#333',
  },
  previewCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  previewLabel: {
    fontSize: 14,
    color: '#666',
  },
  previewValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  paidOffNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  paidOffText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 8,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
});