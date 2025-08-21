import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Platform,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface DiscountData {
  type: 'flat' | 'percentage';
  value: number;
}

interface AddDiscountProps {
  visible: boolean;
  onClose: () => void;
  onDiscountAdd: (discount: DiscountData) => void;
}

const AddDiscount: React.FC<AddDiscountProps> = ({ visible, onClose, onDiscountAdd }) => {
  const [discountType, setDiscountType] = useState<'flat' | 'percentage'>('flat');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const validateDiscount = () => {
    if (!amount) {
      setError('This field is required');
      return false;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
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
      onDiscountAdd({
        type: discountType,
        value: parseFloat(amount),
      });
      onClose();
    }
  };

  return (
    <Modal
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <LinearGradient
            colors={['#E194D3', '#273186']}
            start={{ x: 0.65, y: 0.95 }}
            end={{ x: 0.41, y: 0.01 }}
            locations={[0, 1]}
            style={styles.headerGradient}
          >
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>Add Discount</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.formContent}>
            {/* Updated Tabs UI similar to range tabs */}
            <Animated.View style={styles.discountTypeRow}>
              {['Flat', 'Percentage'].map((type) => {
                const typeLower = type.toLowerCase() as 'flat' | 'percentage';
                return (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.discountTypeButton,
                      discountType === typeLower && styles.discountTypeButtonSelected
                    ]}
                    onPress={() => {
                      setDiscountType(typeLower);
                      setAmount('');
                      setError('');
                    }}
                  >
                    <Text style={[
                      styles.discountTypeButtonText,
                      discountType === typeLower && styles.discountTypeButtonTextSelected
                    ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </Animated.View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {discountType === 'flat' ? 'Discount amount *' : 'Discount percentage *'}
              </Text>
              <View style={styles.inputContainer}>
                {discountType === 'flat' && (
                  <Text style={styles.currencySymbol}>₹</Text>
                )}
                <TextInput
                  style={styles.input}
                  placeholder={discountType === 'flat' ? 'Enter amount' : 'Enter percentage'}
                  keyboardType="numeric"
                  placeholderTextColor="#888"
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
                onPress={onClose}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addButtonGradient} onPress={handleSubmit}>
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{ x: 0.65, y: 0.95 }}
                  end={{ x: 0.41, y: 0.01 }}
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
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    padding: 0,
    width: '90%',
    maxHeight: '90%',
    marginTop: Platform.OS === 'ios' ? responsiveHeight(5) : responsiveHeight(10),
    overflow: 'hidden',
  },
  headerGradient: {
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    paddingVertical: responsiveHeight(3),
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  formContent: {
    paddingVertical: responsiveHeight(2),
    paddingHorizontal: responsiveWidth(3.5)
  },
  // Updated styles for the tabs
  discountTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveHeight(3),
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    padding: 4,
  },
  discountTypeButton: {
    flex: 1,
    paddingVertical: responsiveHeight(1.5),
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountTypeButtonSelected: {
    backgroundColor: '#E194D3',
  },
  discountTypeButtonText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  discountTypeButtonTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
    marginBottom: responsiveHeight(1),
  },
  inputContainer: {
    backgroundColor: '#f5f5f5',
    flexDirection: 'row',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    marginBottom: responsiveHeight(1),
    fontSize: responsiveFontSize(1.7),
    marginHorizontal: responsiveWidth(0),
    borderWidth: 0,
    color: '#000',
    fontWeight: '400'
  },
  currencySymbol: {
    marginTop: responsiveHeight(1.8),
    fontSize: responsiveFontSize(2),
    color: '#000',
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: responsiveFontSize(1.8),
    color: '#333',
  },
  errorText: {
    fontSize: responsiveFontSize(1.5),
    color: '#FF3B30',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    overflow: 'hidden',
    marginHorizontal: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: responsiveFontSize(1.9),
    color: '#666',
    alignItems: 'center',
    textAlign: 'center',
  },
  addButtonGradient: {
    borderRadius: 8,
    overflow: 'hidden',
    marginLeft: 0,
    padding: 0,
    flex: 1,
  },
  gradientButtonBg: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignItems: 'center',
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: responsiveFontSize(1.9),
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default AddDiscount;