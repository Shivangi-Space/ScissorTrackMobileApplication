import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';

type Props = NativeStackScreenProps<RootStackParamList, 'AddDiscount'>;

interface DiscountData {
  type: 'flat' | 'percentage';
  value: number;
}

const AddDiscount: React.FC<Props> = ({ navigation, route }) => {
  const [discountType, setDiscountType] = useState<'flat' | 'percentage'>('flat');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const validateDiscount = () => {
    if (!amount) {
      // setError(discountType === 'flat' ? 'Please enter discount amount' : 'This field is required');
      setError('This field is required');
      return false;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      // setError(discountType === 'flat' ? 'Please enter a valid amount' : 'This field is required');
      setError('Please enter a valid amount');
      return false;
    }

    if (discountType === 'percentage' && numAmount > 100) {
      setError('Percentage cannot be more than 100%');
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    if (validateDiscount()) {
      if (route.params?.onDiscountAdd) {
        route.params.onDiscountAdd({
          type: discountType,
          value: parseFloat(amount),
        });
      }
      navigation.goBack();
    }
  };

  return (
    <Modal
      transparent
      animationType="slide"
      visible={true}
      onRequestClose={() => navigation.goBack()}
      useNativeDriver={true}
          hideModalContentWhileAnimating={true}  // Add this line
          animationInTiming={300}  // Add this line
          animationOutTiming={300}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Add Discount</Text>

          <View style={styles.discountTypes}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                discountType === 'flat' && styles.typeButtonSelected,
              ]}
              onPress={() => {
                setDiscountType('flat');
                setAmount('');
              }}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  discountType === 'flat' && styles.typeButtonTextSelected,
                ]}
              >
                Flat
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                discountType === 'percentage' && styles.typeButtonSelected,
              ]}
              onPress={() => {
                setDiscountType('percentage');
                setAmount('');
              }}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  discountType === 'percentage' && styles.typeButtonTextSelected,
                ]}
              >
                Percentage
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              {discountType === 'flat' ? 'Discount Amount' : 'Discount Percentage'}
            </Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencySymbol}>
                {discountType === 'flat' ? '₹' : ''}
              </Text>
              <TextInput
                style={styles.input}
                placeholder={discountType === 'flat' ? 'Enter amount' : 'Enter percentage'}
                keyboardType="numeric"
                value={amount}
                onChangeText={(text) => {
                  setAmount(text);
                  setError('');
                   // Validate percentage immediately
                   if (discountType === 'percentage') {
                    const numAmount = parseFloat(text);
                    if (!isNaN(numAmount) && numAmount > 100) {
                      setError('Percentage cannot be more than 100%');
                    }
                  }
                }}
                maxLength={discountType === 'percentage' ? 3 : 10}
              />
              {discountType === 'percentage' && (
                <Text style={styles.currencySymbol}>%</Text>
              )}
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[
                styles.addButton,
                // !amount && styles.disabledButton
              ]} onPress={handleSubmit}
              // disabled={!amount}
              >
              <Text style={[
                styles.addButtonText,
                // !amount && styles.disabledButtonText
              ]}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 24,
  },
  discountTypes: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
  },
  typeButtonSelected: {
    backgroundColor: '#6C33A3',
  },
  typeButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  typeButtonTextSelected: {
    color: '#FFFFFF',
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  currencySymbol: {
    fontSize: 16,
    color: '#333',
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#333',
  },
  errorText: {
    fontSize: 12,
    color: '#FF3B30',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginRight: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  addButton: {
    backgroundColor: '#6C33A3',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#D3D3D3',
  },
  disabledButtonText: {
    color: '#808080',
  },
});

export default AddDiscount;