import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Platform,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { getAllClientList, createClient } from '../../Store/Api';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { responsiveFontSize, responsiveHeight } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

type Props = NativeStackScreenProps<RootStackParamList, 'AddCustomer'>;

interface Customer {
  id: string;
  name: string;
  phone?: string;
}

const AddCustomer: React.FC<Props> = ({ navigation, route }) => {
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [customers, setCustomers] = useState<any[]>([]);
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [org, setOrg]: any = useContext(AuthContext);
  const [customerId, setCustomerId] = useState<string | null>('');
  const [idSalon, setIdSalon] = useState<string | null>('');

  const [client, setClient] = useState({
    customerId: '',
    salonId: '',
    clientName: '',
    clientPhoneNumber: '',
    clientEmail: '',
    clientGender: '',
  });

  const [validationErrors, setValidationErrors] = useState({
    clientName: '',
    clientPhoneNumber: '',
    clientEmail: '',
    selectedCustomer: '',
  });
  const isValidEmail = (email: string) => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    return emailRegex.test(email);
  };
  

  useEffect(() => {
    if (org) {
      setIdSalon(org.salonId);
    }
  }, [org]);

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    if (customerId && idSalon) {
      fetchCustomers();
    }
  }, [customerId, idSalon]);

  useEffect(() => {
    setClient({
      ...client,
      customerId: customerId || '',
      salonId: idSalon || '',
    });
  }, [customerId, idSalon]);

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdFromStorage = await AsyncStorage.getItem('customerId');
      const salonIdFromStorage = await AsyncStorage.getItem('salonId');
      setCustomerId(customerIdFromStorage);
      setIdSalon(salonIdFromStorage);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await getAllClientList(customerId, idSalon, '');
      if (response?.data) {
        const formattedCustomers = response.data.map((customer: any) => ({
          // Capitalize the first letter of each customer name
          label: customer.clientName ? 
            customer.clientName.charAt(0).toUpperCase() + customer.clientName.slice(1) : 
            '',
          value: customer.clientId,
          phone: customer.clientPhoneNumber
        }));
        setCustomers(formattedCustomers);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddNewCustomer = async () => {
    // Reset validation errors
    const errors = {
      clientName: '',
      clientPhoneNumber: '',
      clientEmail: '',
      selectedCustomer: '',
    };
    
    // Validate required fields
    if (!client.clientName) {
      errors.clientName = 'Name is required';
    }
    
    if (!client.clientPhoneNumber) {
      errors.clientPhoneNumber = 'Phone number is required';
    } else if (!/^\d{10}$/.test(client.clientPhoneNumber.replace(/\D/g, ''))) {
      errors.clientPhoneNumber = 'Phone number must be 10 digits';
    }

    if (client.clientEmail && !isValidEmail(client.clientEmail)) {
      errors.clientEmail = 'Invalid email format';
      setValidationErrors(errors);
      return;
    }

    if (errors.clientName || errors.clientPhoneNumber || errors.clientEmail) {
      setValidationErrors(errors);
      return;
    }

    try {
      setIsAdding(true);
      const response = await createClient(client);
      if (response?.data) {
        await fetchCustomers();
        setShowNewCustomerForm(false);
        setClient({
          ...client,
          clientName: '',
          clientPhoneNumber: '',
          clientEmail: '',
          clientGender: '',
        });

        Toast.show({
          text1: 'Customer created successfully',
          type: 'success',
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      Toast.show({
        text1: 'Error creating customer',
        type: 'error',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleSubmit = () => {
    // Reset validation errors
    const errors = {
      clientName: '',
      clientPhoneNumber: '',
      clientEmail: '',
      selectedCustomer: '',
    };
    
    // Validate customer selection
    if (!selectedCustomer && !phone) {
      errors.selectedCustomer = 'Please select a customer or enter a phone number';
      setValidationErrors(errors);
      return;
    }

    if (selectedCustomer || phone) {
      const customer = customers.find(c => c.value === selectedCustomer);
      if (route.params?.onCustomerAdd) {
        route.params.onCustomerAdd({
          id: selectedCustomer,
          name: customer?.label || '',
          phone: phone || customer?.phone || ''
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
                <Text style={styles.headerTitle}>Add Customer</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.formContent}>
            {!showNewCustomerForm ? (
              <>
                <View style={styles.dropdownContainer}>
                  <View style={styles.dropdownWrapper}>
                    <Dropdown
                      style={[styles.dropdown, validationErrors.selectedCustomer ? styles.inputError : null]}
                      placeholderStyle={styles.placeholderStyle}
                      selectedTextStyle={styles.selectedTextStyle}
                      itemTextStyle={{ color: 'grey', fontSize: 16 }}
                      data={customers}
                      maxHeight={300}
                      labelField="label"
                      valueField="value"
                      placeholder="Select customer"
                      value={selectedCustomer}
                      onChange={item => {
                        setSelectedCustomer(item.value);
                        setPhone(item.phone || '');
                        // Clear validation error when customer is selected
                        setValidationErrors({...validationErrors, selectedCustomer: ''});
                      }}

                      //added
                    containerStyle={{
                      borderRadius: 10,
                      backgroundColor: '#FFFFFF',
                      marginTop: 2
                    }}
                    activeColor="#F4F6F8"
                    dropdownPosition="bottom"
                    renderItem={(item, selected) => (
                      <View style={{
                        padding: responsiveHeight(1.5),
                        backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                      }}>
                        <Text style={{
                          color: selected ? '#8A2BE2' : 'black',
                          fontSize: responsiveFontSize(1.5)
                        }}>
                          {item.label}
                        </Text>
                      </View>
                    )}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setShowNewCustomerForm(true)}
                  >
                    <Text style={styles.addButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
                
                {validationErrors.selectedCustomer ? (
                  <Text style={{
                    color: 'red',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 15,
    marginLeft: 4,
                  }}>{validationErrors.selectedCustomer}</Text>
                ) : null}

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[
                      styles.input, 
                      validationErrors.clientPhoneNumber ? styles.inputError : null,
                      selectedCustomer ? styles.disabledInput : null
                    ]}
                    placeholder="Mobile number"
                    placeholderTextColor="grey"
                    keyboardType="phone-pad"
                    value={phone}
                    editable={!selectedCustomer}
                    onChangeText={(text) => {
                      // Only allow numbers
                      const numericValue = text.replace(/[^0-9]/g, '');
                      setPhone(numericValue);
                      
                      if (numericValue.length > 10) {
                        setValidationErrors({
                          ...validationErrors,
                          clientPhoneNumber: 'Mobile number must have only 10 digits'
                        });
                      } else {
                        setValidationErrors({
                          ...validationErrors,
                          clientPhoneNumber: '',
                          selectedCustomer: ''
                        });
                      }
                    }}
                  />
                  {validationErrors.clientPhoneNumber && (
    <Text style={styles.errorText}>{validationErrors.clientPhoneNumber}</Text>
  )}
                </View>
              </>
            ) : (
              <>
                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, validationErrors.clientName ? styles.inputError : null]}
                    placeholder="Enter customer name*"
                    placeholderTextColor="grey"
                    value={client.clientName}
                    // maxLength={30}
                    onChangeText={(text) => {
                      setClient({ ...client, clientName: text });
                      if (text.length > 30) {
                        setValidationErrors({ 
                          ...validationErrors, 
                          clientName: 'Customer name can only have 30 characters' 
                        });
                      } else {
                        setValidationErrors({ 
                          ...validationErrors, 
                          clientName: '' 
                        });
                      }
                    }}
                  />
                  {validationErrors.clientName ? (
                    <Text style={styles.errorText}>{validationErrors.clientName}</Text>
                  ) : null}
                </View>

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, validationErrors.clientPhoneNumber ? styles.inputError : null]}
                    placeholder="Enter mobile number*"
                    placeholderTextColor="grey"
                    keyboardType="phone-pad"
                    value={client.clientPhoneNumber}
                    onChangeText={(text) => {
                      // Only allow numbers
                      const numericValue = text.replace(/[^0-9]/g, '');
                      setClient({ ...client, clientPhoneNumber: numericValue });
                      
                      if (numericValue.length > 10) {
                        setValidationErrors({
                          ...validationErrors,
                          clientPhoneNumber: 'Mobile number must have only 10 digits'
                        });
                      } else {
                        setValidationErrors({
                          ...validationErrors,
                          clientPhoneNumber: ''
                        });
                      }
                    }}
                    // maxLength={10}
                  />
                  {validationErrors.clientPhoneNumber ? (
                    <Text style={styles.errorText}>{validationErrors.clientPhoneNumber}</Text>
                  ) : null}
                </View>

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, validationErrors.clientEmail ? styles.inputError : null]}
                    placeholder="Enter email"
                    placeholderTextColor="grey"
                    keyboardType="email-address"
                    value={client.clientEmail}
                    onChangeText={(text) => {
                      const emailText = text.toLowerCase();
                      setClient({ ...client, clientEmail: emailText });
                      
                      // Validate email format when user types
                      // if (emailText && !isValidEmail(emailText)) {
                      //   setValidationErrors({
                      //     ...validationErrors,
                      //     clientEmail: 'Invalid email format'
                      //   });
                      // } else {
                      //   setValidationErrors({
                      //     ...validationErrors,
                      //     clientEmail: ''
                      //   });
                      // }
                      setValidationErrors({
                        ...validationErrors,
                        clientEmail: ''
                      });
                    }}
                  />
                    {validationErrors.clientEmail ? (
      <Text style={styles.errorText}>{validationErrors.clientEmail}</Text>
    ) : null}
                </View>

                <View style={styles.inputGroup}>
                  <Dropdown
                    style={styles.dropdown}
                    placeholderStyle={styles.placeholderStyle}
                    selectedTextStyle={styles.selectedTextStyle}
                    itemTextStyle={{ color: 'grey', fontSize: 16 }}
                    data={[
                      { label: 'Male', value: 'Male' },
                      { label: 'Female', value: 'Female' },
                      { label: 'Other', value: 'Other' }
                    ]}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Gender"
                    value={client.clientGender}
                    onChange={item => setClient({ ...client, clientGender: item.value })}

                    //added
                  containerStyle={{
                    borderRadius: 10,
                    backgroundColor: '#FFFFFF',
                    // shadowColor: '#000',
                    // shadowOffset: { width: 0, height: 2 },
                    // shadowOpacity: 0.1,
                    // shadowRadius: 4,
                    // elevation: 3,
                    marginTop: 2
                  }}
                  activeColor="#F4F6F8"
                  dropdownPosition="bottom"
                  renderItem={(item, selected) => (
                    <View style={{
                      padding: responsiveHeight(1.5),
                      backgroundColor: selected ? '#F4F6F8' : '#FFFFFF'
                    }}>
                      <Text style={{
                        color: selected ? '#8A2BE2' : 'black',
                        fontSize: responsiveFontSize(1.5)
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                  />
                </View>
              </>
            )}

            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => {
                  if (showNewCustomerForm) {
                    setShowNewCustomerForm(false);
                    setValidationErrors({
                      clientName: '',
                      clientPhoneNumber: '',
                      clientEmail: '',
                      selectedCustomer: '',
                    });
                  } else {
                    navigation.goBack();
                  }
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.submitButton}
                onPress={showNewCustomerForm ? handleAddNewCustomer : handleSubmit}
                disabled={isAdding}
              >
                <LinearGradient
                  colors={['#E194D3', '#273186']}
                  start={{x: 0.65, y: 0.95}}
                  end={{x: 0.41, y: 0.01}}
                  locations={[0, 1]}
                  style={styles.submitButtonGradient}
                >
                  <Text style={styles.submitButtonText}>
                    {showNewCustomerForm ? (isAdding ? 'Adding...' : 'Add') : 'Add'}
                  </Text>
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
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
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
    fontSize: responsiveFontSize(2.2),
    fontWeight: 'bold',
    color: '#fff',
    paddingVertical: 8,
  },
  formContent: {
    padding: 24,
  },
  dropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dropdownWrapper: {
    flex: 1,
    marginRight: 8,
  },
  dropdown: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F5F5F5',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#6C33A3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: 'grey',
    backgroundColor: '#F5F5F5',
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: -1,
    marginLeft: 4,
  },
  placeholderStyle: {
    fontSize: 16,
    color: 'grey',
  },
  selectedTextStyle: {
    fontSize: 16,
    color: 'grey',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 24,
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
  submitButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginLeft: 0,
    padding: 0,
  },
  submitButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    alignItems: 'center',
    borderRadius: 8,
  },
  submitButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disabledInput: {
    backgroundColor: '#E0E0E0',
    color: '#666666',
  },
});

export default AddCustomer;