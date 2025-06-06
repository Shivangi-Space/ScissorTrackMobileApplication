import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Platform,
  Image,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { getAllClientList, createClient, getAllServiceList } from '../../Store/Api';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { responsiveFontSize, responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import Icon from 'react-native-vector-icons/Ionicons';

type Props = NativeStackScreenProps<RootStackParamList, 'AddCustomer'>;

interface Customer {
  id: string;
  name: string;
  phone?: string;
}

interface Service {
  serviceId: string;
  serviceName: string;
  serviceAmount: number;
  avgProcessingTime: string;
}

interface ValidationErrors {
  clientName: string;
  clientPhoneNumber: string;
  clientEmail: string;
  selectedCustomer: string;
  clientGender: string;
  services?: string;
}

interface ClientFormData {
  customerId: string;
  salonId: string;
  clientName: string;
  clientPhoneNumber: string;
  clientDateofBirth: string;
  clientEmail: string;
  clientGender: string;
  services: Service[];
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

  const [client, setClient] = useState<ClientFormData>({
    customerId: '',
    salonId: '',
    clientName: '',
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
    services: []
  });

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({
    clientName: '',
    clientPhoneNumber: '',
    clientEmail: '',
    selectedCustomer: '',
    clientGender: '',
    services: ''
  });

  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date());
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [serviceList, setServiceList] = useState<Service[]>([]);

  // Add callback ref to store the onCustomerAdd function
  const onCustomerAddRef = React.useRef<((customer: Customer) => void) | null>(null);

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

  useEffect(() => {
    // Store the callback in a ref when component mounts
    if (route.params?.onCustomerAdd) {
      onCustomerAddRef.current = route.params.onCustomerAdd;
    }
  }, [route.params]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        if (customerId && idSalon) {
          const response = await getAllServiceList(customerId, idSalon);
          if (response && response.data) {
            // Transform the data for dropdown
            const formattedServices = response.data.map((service: any) => ({
              serviceId: service.serviceId,
              serviceName: service.serviceName,
              serviceAmount: service.serviceAmount,
              avgProcessingTime: service.avgProcessingTime,
              label: service.serviceName,
              value: service.serviceId
            }));
            setServiceList(formattedServices);
          }
        }
      } catch (error) {
        console.error('Error fetching services:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to fetch services',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
      }
    };

    fetchServices();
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
      if (response?.data && Array.isArray(response.data)) {
        const formattedCustomers = response.data.map((customer: any) => ({
          label: customer.clientName ? 
            customer.clientName.charAt(0).toUpperCase() + customer.clientName.slice(1) : 
            '',
          value: customer.clientId,
          phone: customer.clientPhoneNumber
        }));
        setCustomers(formattedCustomers);
      } else {
        console.warn('Invalid response format from getAllClientList:', response);
        setCustomers([]);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      setCustomers([]);
    }
  };

  const handleAddNewCustomer = async () => {
    // Reset validation errors
    const errors: ValidationErrors = {
      clientName: '',
      clientPhoneNumber: '',
      clientEmail: '',
      selectedCustomer: '',
      clientGender: '',
      services: ''
    };
    
    // Validate required fields
    if (!client.clientName) {
      errors.clientName = 'This field is required';
    }
    
    if (!client.clientPhoneNumber) {
      errors.clientPhoneNumber = 'This field is required';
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
          clientDateofBirth: '',
        });

        Toast.show({
          text1: 'Customer created successfully',
          type: 'success',
           position: 'bottom',
        visibilityTime: 3000,
        autoHide: true, 
        });
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      Toast.show({
        text1: 'Error creating customer',
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleSubmit = () => {
    // Reset validation errors
    const errors: ValidationErrors = {
      clientName: '',
      clientPhoneNumber: '',
      clientEmail: '',
      selectedCustomer: '',
      clientGender: '',
      services: ''
    };
    
    // Validate customer selection
    if (!selectedCustomer) {
      errors.selectedCustomer = 'This field is required';
      setValidationErrors(errors);
      return;
    }

    // If customer is selected, use their phone number
    const customer = customers.find(c => c.value === selectedCustomer);
    if (onCustomerAddRef.current && customer) {
      onCustomerAddRef.current({
        id: selectedCustomer,
        name: customer.label || '',
        phone: customer.phone || ''
      });
    }
    navigation.goBack();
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
                        setValidationErrors({...validationErrors, selectedCustomer: ''});
                      }}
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
                    {validationErrors.selectedCustomer ? (
                      <Text style={[styles.errorText, { marginTop: 4 }]}>{validationErrors.selectedCustomer}</Text>
                    ) : null}
                  </View>
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setShowNewCustomerForm(true)}
                  >
                    <Text style={styles.addButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.inputGroup}>
                  <TextInput
                    style={[
                      styles.input,
                      !selectedCustomer ? styles.disabledInput : null
                    ]}
                    placeholder="Mobile number"
                    placeholderTextColor="grey"
                    keyboardType="phone-pad"
                    value={phone}
                    editable={false}
                  />
                </View>

                <View style={styles.buttonContainer}>
                  <TouchableOpacity 
                    style={styles.cancelButton} 
                    onPress={() => navigation.goBack()}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.submitButton}
                    onPress={handleSubmit}
                  >
                    <LinearGradient
                      colors={['#E194D3', '#273186']}
                      start={{x: 0.65, y: 0.95}}
                      end={{x: 0.41, y: 0.01}}
                      locations={[0, 1]}
                      style={styles.submitButtonGradient}
                    >
                      <Text style={styles.submitButtonText}>Add</Text>
                    </LinearGradient>
                  </TouchableOpacity>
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
                    onChangeText={(text) => {
                      // Only allow alphabetic characters and spaces
                      const filteredText = text.replace(/[^A-Za-z\s]/g, '');
                      // Capitalize first letter
                      const capitalizedText = filteredText.charAt(0).toUpperCase() + filteredText.slice(1);
                      
                      setClient({ ...client, clientName: capitalizedText });
                      
                      if (capitalizedText.length > 30) {
                        setValidationErrors({ 
                          ...validationErrors, 
                          clientName: 'Customer name can only have 30 characters' 
                        });
                      } else if (!/^[A-Za-z\s]*$/.test(capitalizedText)) {
                        setValidationErrors({ 
                          ...validationErrors, 
                          clientName: 'Only alphabet characters are allowed' 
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
                    style={[styles.input, validationErrors.clientEmail ? styles.inputError : null]}
                    placeholder="Email"
                    placeholderTextColor="grey"
                    keyboardType="email-address"
                    value={client.clientEmail}
                    onChangeText={(text) => {
                      const emailText = text.toLowerCase();
                      setClient({ ...client, clientEmail: emailText });
                      setValidationErrors({ ...validationErrors, clientEmail: '' });
                    }}
                  />
                  {validationErrors.clientEmail ? (
                    <Text style={styles.errorText}>{validationErrors.clientEmail}</Text>
                  ) : null}
                </View>

                <View style={styles.inputGroup}>
                  <TextInput
                    style={[styles.input, validationErrors.clientPhoneNumber ? styles.inputError : null]}
                    placeholder="Mobile number*"
                    placeholderTextColor="grey"
                    keyboardType="numeric"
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
                  />
                  {validationErrors.clientPhoneNumber ? (
                    <Text style={styles.errorText}>{validationErrors.clientPhoneNumber}</Text>
                  ) : null}
                </View>

                <TouchableOpacity
                  onPress={() => setOpen(true)}
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    height: 48,
                    marginBottom: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                  <Text style={{ 
                    color: client.clientDateofBirth ? '#222' : '#888',
                    fontSize: 16
                  }}>
                    {client.clientDateofBirth
                      ? moment(client.clientDateofBirth, 'YYYY-MM-DD').format('DD/MM/YYYY')
                      : 'Date of birth'}
                  </Text>
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={{ width: 20, height: 20, opacity: 0.5 }}
                  />
                </TouchableOpacity>

                {open && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, selectedDate) => {
                      const { type } = event;
                      setOpen(false);
                      if (type === "set" && selectedDate) {
                        setDate(selectedDate);
                        const formattedDate = selectedDate.toISOString().split('T')[0];
                        setClient({ ...client, clientDateofBirth: formattedDate });
                      }
                    }}
                    maximumDate={new Date()}
                  />
                )}

                <View style={styles.inputGroup}>
                  <Dropdown
                    style={[styles.input, validationErrors.clientGender ? styles.inputError : null]}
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
                    placeholder="Select gender"
                    value={client.clientGender}
                    onChange={item => {
                      setClient({ ...client, clientGender: item.value });
                      setValidationErrors({ ...validationErrors, clientGender: '' });
                    }}
                    containerStyle={{
                      borderRadius: 10,
                      backgroundColor: '#FFFFFF',
                      marginTop: 2
                    }}
                    activeColor="#F4F6F8"
                    dropdownPosition="bottom"
                    renderItem={(item, selected) => (
                      <View style={{
                        padding: 16,
                        backgroundColor: selected ? '#F4F6F8' : '#FFFFFF',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}>
                        <Text style={{
                          color: selected ? '#8A2BE2' : '#222',
                          fontSize: 16
                        }}>
                          {item.label}
                        </Text>
                        {selected && (
                          <Icon name="check" size={20} color="#8A2BE2" />
                        )}
                      </View>
                    )}
                  />
                  {validationErrors.clientGender ? (
                    <Text style={styles.errorText}>{validationErrors.clientGender}</Text>
                  ) : null}
                </View>

                <View style={styles.inputGroup}>
                  <Dropdown
                    style={[styles.input, validationErrors.services ? styles.inputError : null]}
                    placeholderStyle={[
                      styles.placeholderStyle,
                      { color: selectedServices.length > 0 ? '#222' : '#888' }
                    ]}
                    selectedTextStyle={styles.selectedTextStyle}
                    data={serviceList.length > 0 ? serviceList : [{ label: "No services found", value: "no-services", disabled: true }]}
                    maxHeight={200}
                    labelField="label"
                    valueField="value"
                    placeholder={selectedServices.length > 0 
                      ? selectedServices.map(s => s.serviceName).join(', ') 
                      : "Select services"}
                    value={selectedServices.map(s => s.serviceId)}
                    onChange={(item: any) => {
                      if (item.value === "no-services") return;

                      const isSelected = selectedServices.some(s => s.serviceId === item.value);
                      
                      if (isSelected) {
                        // Remove service
                        const newServices = selectedServices.filter(s => s.serviceId !== item.value);
                        setSelectedServices(newServices);
                        setClient(prev => ({
                          ...prev,
                          services: newServices
                        }));
                      } else {
                        // Add service
                        const newService = {
                          serviceId: item.value,
                          serviceName: item.label,
                          serviceAmount: item.serviceAmount,
                          avgProcessingTime: item.avgProcessingTime
                        };
                        const newServices = [...selectedServices, newService];
                        setSelectedServices(newServices);
                        setClient(prev => ({
                          ...prev,
                          services: newServices
                        }));
                      }
                    }}
                    renderItem={(item: any) => {
                      const isSelected = selectedServices.some(s => s.serviceId === item.value);
                      return (
                        <View style={{
                          padding: 16,
                          backgroundColor: isSelected ? '#F4F6F8' : '#FFFFFF',
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}>
                          <Text style={{
                            color: isSelected ? '#8A2BE2' : '#222',
                            fontSize: 16
                          }}>
                            {item.label}
                          </Text>
                          {isSelected && (
                            <Icon name="check" size={20} color="#8A2BE2" />
                          )}
                        </View>
                      );
                    }}
                  />
                  {selectedServices.length > 0 && (
                    <View style={{ 
                      flexDirection: 'row', 
                      flexWrap: 'wrap', 
                      marginTop: 8,
                      gap: 8
                    }}>
                      {selectedServices.map((service) => (
                        <View key={service.serviceId} style={{
                          backgroundColor: '#F4F6F8',
                          paddingHorizontal: 12,
                          paddingVertical: 4,
                          borderRadius: 8,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 4
                        }}>
                          <Text style={{ 
                            color: '#8A2BE2', 
                            fontSize: 14 
                          }}>
                            {service.serviceName}
                          </Text>
                          <TouchableOpacity
                            onPress={() => {
                              const newServices = selectedServices.filter(s => s.serviceId !== service.serviceId);
                              setSelectedServices(newServices);
                              setClient(prev => ({
                                ...prev,
                                services: newServices
                              }));
                            }}
                          >
                            <Icon name="close" size={16} color="#8A2BE2" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                <View style={styles.buttonContainer}>
                  <TouchableOpacity 
                    style={styles.cancelButton} 
                    onPress={() => {
                      setShowNewCustomerForm(false);
                      setValidationErrors({
                        clientName: '',
                        clientPhoneNumber: '',
                        clientEmail: '',
                        selectedCustomer: '',
                        clientGender: '',
                        services: ''
                      });
                      setClient({
                        customerId: '',
                        salonId: '',
                        clientName: '',
                        clientPhoneNumber: '',
                        clientDateofBirth: '',
                        clientEmail: '',
                        clientGender: '',
                        services: []
                      });
                      setSelectedServices([]);
                      setDate(new Date());
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.submitButton}
                    onPress={handleAddNewCustomer}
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
                        {isAdding ? 'Adding...' : 'Add'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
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
  submitButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginLeft: 0,
    padding: 0,
    flex:1,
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
    opacity: 0.7,
  },
});

export default AddCustomer;