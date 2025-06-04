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
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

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
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{x: 0.65, y: 0.95}}
            end={{x: 0.41, y: 0.01}}
            locations={[0, 1]}
            style={styles.headerGradient}
          >
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <MaterialIcons name="arrow-back" size={28} color="#fff" />
              </TouchableOpacity>
              <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>Add Discount</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.formContent}>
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
              <TouchableOpacity style={styles.addButtonGradient} onPress={handleSubmit}>
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{x: 0.65, y: 0.95}}
                  end={{x: 0.41, y: 0.01}}
                  locations={[0, 1]}
                  style={styles.gradientButtonBg}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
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
    padding: 0,
    width: '90%',
    maxWidth: 400,
    overflow: 'hidden',
  },
  headerGradient: {
    paddingTop: 24,
    paddingBottom: 24,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginLeft: 16,
    position: 'absolute',
    zIndex: 1,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    paddingVertical: 8,
  },
  formContent: {
    padding: 24,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  // cancelButton: {
  //   paddingVertical: 12,
  //   paddingHorizontal: 24,
  //   marginRight: 12,
  //   backgroundColor: '#fff',
  //   borderWidth: 1,
  //   borderColor: '#E0E0E0',
  //   borderRadius: 8,
  // },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    overflow: 'hidden',
    marginHorizontal: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8, // small gap between buttons
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    alignItems: 'center',
    textAlign: 'center',
  },
  addButtonGradient: {
    borderRadius: 8,
    overflow: 'hidden',
    marginLeft: 0,
    padding: 0,
    flex:1,
  },
  gradientButtonBg: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignItems: 'center',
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