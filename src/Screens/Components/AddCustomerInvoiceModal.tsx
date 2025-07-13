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
import AddCustomerModal from './AddCustomerModal';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  gender?: string;
}

interface AddCustomerModalProps {
  onClose: () => void;
  onCustomerAdd: (customer: Customer) => void;
  salonId: string;
  customerId: string;
}

  const AddCustomerInvoiceModal: React.FC<AddCustomerModalProps> = ({
    onClose,
    onCustomerAdd,
    salonId,
    // customerId
  }) => {
    const [selectedCustomer, setSelectedCustomer] = useState<string>('');
    const [phone, setPhone] = useState<string>('');
    const [customers, setCustomers] = useState<any[]>([]);
    const [isCustomersLoading, setIsCustomersLoading] = useState(false);
    const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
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
    const [showAddCustomerForm, setShowAddCustomerForm] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    // Add callback ref to store the onCustomerAdd function
    const onCustomerAddRef = React.useRef<((customer: Customer) => void) | null>(null);

    const isValidEmail = (email: string) => {
      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
      return emailRegex.test(email);
    };

    const [searchQuery, setSearchQuery] = useState('');
    
    const filteredCustomers = React.useMemo(() => {
      if (!searchQuery) {
        return customers;
      }
      
      const query = searchQuery.toLowerCase();
      return customers.filter(customer => {
        const nameMatch = customer.label?.toLowerCase().includes(query);
        const phoneMatch = customer.phone?.toString().includes(query);
        return nameMatch || phoneMatch;
      });
    }, [customers, searchQuery]);
    useEffect(() => {
      console.log('Current customers data:', customers);
      console.log('Current search query:', searchQuery);
      console.log('Filtered results:', filteredCustomers);
    }, [customers, searchQuery, filteredCustomers]);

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

    // const fetchCustomers = async () => {
    //   try {
    //     const response = await getAllClientList(customerId, idSalon, '');
    //     if (response?.data && Array.isArray(response.data)) {
    //       const formattedCustomers = response.data.map((customer: any) => ({
    //         label: customer.clientName ?
    //           customer.clientName.charAt(0).toUpperCase() + customer.clientName.slice(1) :
    //           'Unnamed Customer',
    //         value: customer.clientId,
    //         phone: customer.clientPhoneNumber,
    //         email: customer.clientEmail || '',
    //         gender: customer.clientGender || ''
    //       }));
    //       setCustomers(formattedCustomers);
    //     } else {
    //       console.warn('Invalid response format from getAllClientList:', response);
    //       setCustomers([]);
    //     }
    //   } catch (error) {
    //     console.error('Error fetching customers:', error);
    //     Toast.show({
    //       type: 'error',
    //       text1: 'Error',
    //       text2: 'Failed to fetch customers',
    //       position: 'bottom',
    //       visibilityTime: 3000,
    //     });
    //     setCustomers([]);
    //   }
    // };

    //   const handleAddNewCustomer = async (formData: any) => {
    //   try {
    //     setIsAdding(true);

    //     const currentDate = new Date();
    //     const day = String(currentDate.getDate()).padStart(2, '0');
    //     const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    //     const year = currentDate.getFullYear();
    //     const formattedCreationDate = `${day}/${month}/${year}`;

    //     const payload = {
    //       ...formData,
    //       customerId: customerId || '',
    //       salonId: idSalon || '',
    //       clientStatus: 'active',
    //       dateCreated: formattedCreationDate,
    //     };

    //     const response = await createClient(payload);

    //     if (response?.data) {
    //       // 1. Create the new customer object for the dropdown
    //       const newCustomer = {
    //         label: formData.clientName,
    //         value: response.data.clientId,
    //         phone: formData.clientPhoneNumber,
    //         email: formData.clientEmail || '',
    //         gender: formData.clientGender || ''
    //       };

    //       // 2. Update the customers list immediately
    //       setCustomers(prev => [...prev, newCustomer]);

    //       // 3. Auto-select the newly created customer
    //       setSelectedCustomer(response.data.clientId);
    //       setPhone(formData.clientPhoneNumber);

    //       // 4. Clear any validation errors
    //       setValidationErrors(prev => ({
    //         ...prev,
    //         selectedCustomer: ''
    //       }));

    //       // 5. Close the add customer modal
    //       setShowAddCustomerForm(false);

    //       // 6. Optionally call the onCustomerAdd callback if needed
    //       if (onCustomerAdd) {
    //         onCustomerAdd({
    //           id: response.data.clientId,
    //           name: formData.clientName,
    //           phone: formData.clientPhoneNumber,
    //           email: formData.clientEmail || '',
    //           gender: formData.clientGender || ''
    //         });
    //       }

    //       Toast.show({
    //         text1: 'Customer created successfully',
    //         type: 'success',
    //         position: 'bottom',
    //         visibilityTime: 3000,
    //         autoHide: true,
    //       });
    //     }
    //   } catch (error) {
    //     console.error('Error creating customer:', error);
    //     Toast.show({
    //       text1: 'Error creating customer',
    //       type: 'error',
    //       position: 'bottom',
    //       visibilityTime: 3000,
    //       autoHide: true,
    //     });
    //   } finally {
    //     setIsAdding(false);
    //   }
    // };
    const fetchCustomers = async () => {
      try {
        setIsCustomersLoading(true);

        const response = await getAllClientList(customerId, idSalon, '');
        console.log('API Response:', response); // Debug log

        if (response?.data) {
          // Ensure data is an array before mapping
          const customersData = Array.isArray(response.data)
            ? response.data
            : [response.data]; // Handle case where single object is returned

          const formattedCustomers = customersData.map((customer: any) => ({
            label: customer.clientName || 'Unnamed Customer',
            value: customer.clientId,
            phone: customer.clientPhoneNumber,
            email: customer.clientEmail || '',
            gender: customer.clientGender || ''
          }));

          setCustomers(formattedCustomers);
        } else {
          console.warn('Invalid response format from getAllClientList:', response);
          setCustomers([]);
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Invalid customer data format',
            position: 'bottom',
            visibilityTime: 3000,
          });
        }
      } catch (error) {
        console.error('Error fetching customers:', error);
        setCustomers([]);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to fetch customers',
          position: 'bottom',
          visibilityTime: 3000,
        });
      } finally {
        setIsCustomersLoading(false);
      }
    };

    const handleAddNewCustomer = async (formData: any) => {
      try {
        setIsAdding(true);

        const currentDate = new Date();
        const day = String(currentDate.getDate()).padStart(2, '0');
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const year = currentDate.getFullYear();
        const formattedCreationDate = `${day}/${month}/${year}`;

        const payload = {
          ...formData,
          customerId: customerId || '',
          salonId: idSalon || '',
          clientStatus: 'active',
          dateCreated: formattedCreationDate,
        };

        const response = await createClient(payload);

        if (response?.data) {
          // Force a refresh of the customer list
          setRefreshKey(prev => prev + 1);

          // Auto-select the new customer
          setSelectedCustomer(response.data.clientId);
          setPhone(formData.clientPhoneNumber);

          // Close the add customer modal
          setShowAddCustomerForm(false);

          // Call the callback if needed
          if (onCustomerAdd) {
            onCustomerAdd({
              id: response.data.clientId,
              name: formData.clientName,
              phone: formData.clientPhoneNumber,
              email: formData.clientEmail || '',
              gender: formData.clientGender || ''
            });
          }

          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Customer added successfully',
            position: 'bottom',
            visibilityTime: 3000,
          });
        }
      } catch (error) {
        console.error('Error creating customer:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to add customer',
          position: 'bottom',
          visibilityTime: 3000,
        });
      } finally {
        setIsAdding(false);
      }
    };
    useEffect(() => {
      console.log('Customers list updated:', customers);
    }, [customers]);

    // const handleSubmit = () => {
    //   // Reset validation errors
    //   const errors: ValidationErrors = {
    //     clientName: '',
    //     clientPhoneNumber: '',
    //     clientEmail: '',
    //     selectedCustomer: '',
    //     clientGender: '',
    //     services: ''
    //   };

    //   // Validate customer selection
    //   if (!selectedCustomer) {
    //     errors.selectedCustomer = 'This field is required';
    //     setValidationErrors(errors);
    //     return;
    //   }

    //   // If customer is selected, use their phone number (including any edits)
    //   const customer = customers.find(c => c.value === selectedCustomer);
    //   if (onCustomerAdd && customer) {
    //     onCustomerAdd({
    //       id: selectedCustomer,
    //       name: customer.label || '',
    //       phone: phone || customer.phone || '', // Use the edited phone number
    //       email: customer.email || '',
    //       gender: customer.gender || ''
    //     });
    //   }
    //   onClose();
    // };
    const handleSubmit = () => {
      const customer = customers.find(c => c.value === selectedCustomer);
      if (customer) {
        onCustomerAdd({
          id: selectedCustomer,
          name: customer.label || '',
          phone: phone || customer.phone || '',
          email: customer.email || '',
          gender: customer.gender || ''
        });
        onClose();
      }
    };
  
    return (
      <Modal
        transparent
        animationType="slide"
        visible={true}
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
                {/* <TouchableOpacity
                  onPress={onClose}
                  style={styles.backButton}
                >
                  <MaterialIcons name="arrow-back" size={28} color="#fff" />
                </TouchableOpacity> */}
                <View style={styles.headerContent}>
                  <Text style={styles.headerTitle}>Select Customer</Text>
                </View>
              </View>
            </LinearGradient>

            <View style={styles.formContent}>
              <Text style={{
                color: '#666',
                fontSize: responsiveFontSize(1.6),
                fontWeight: '500',
                // marginTop: responsiveHeight(1),
                marginBottom: responsiveHeight(1),
              }}>Customer name</Text>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}>
                {customers.length === 0 ? (
                  <View style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    width: '83%',
                    justifyContent: 'center',
                    marginBottom: responsiveHeight(1)
                  }}>
                    <Text style={{
                      color: '#888',
                      fontSize: responsiveFontSize(1.7),
                    }}>
                      No customers found
                    </Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', width: '83%' }}>
                    <View style={{ flex: 1 }}>
                      <Dropdown
                        style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          marginBottom: responsiveHeight(1),
                        }}
                        itemTextStyle={{
                          color: '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5),
                        }}
                        placeholderStyle={{
                          color: '#888',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5),
                        }}
                        selectedTextStyle={{
                          color: '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5),
                        }}
                        containerStyle={{
                          borderRadius: responsiveWidth(2),
                          marginHorizontal: responsiveWidth(0.5),
                          marginVertical: responsiveHeight(0.5),
                        }}
                        data={filteredCustomers}
                        maxHeight={180}
                        labelField="label"
                        valueField="value"
                        value={selectedCustomer}
                        placeholder="Select customer"
                        search
                        searchPlaceholder="Search by name or number"
                        // onChangeText={setSearchQuery}
                        renderInputSearch={() => (
                          <TextInput
                            style={{
                              height: responsiveHeight(5),
                              fontSize: responsiveFontSize(1.7),
                              paddingHorizontal: responsiveWidth(4),
                              marginHorizontal: responsiveWidth(1),
                              marginTop: responsiveHeight(0.5),
                              color: '#000',
                              backgroundColor: '#f5f5f5',
                              borderRadius: responsiveWidth(2),
                              marginBottom: responsiveHeight(1),
                            }}
                            placeholder="Search by name or number"
                            placeholderTextColor="#888"
                            value={searchQuery}
                            onChangeText={text => setSearchQuery(text)} // ✅ Triggers external filtering
                          />
                        )}
                        flatListProps={{
                          extraData: refreshKey,
                          initialNumToRender: 20,
                          removeClippedSubviews: false
                        }}
                        onChange={item => {
                          setSelectedCustomer(item.value);
                          setPhone(item.phone || '');
                          setValidationErrors({ ...validationErrors, selectedCustomer: '' });
                        }}
                        activeColor="#E194D3"
                        renderItem={(item, selected) => (
                          <View style={{
                            paddingVertical: responsiveHeight(1),
                            paddingHorizontal: responsiveWidth(3),
                            borderRadius: responsiveWidth(2),
                            backgroundColor: selected ? '#E194D3' : 'transparent',
                          }}>
                            <Text style={{
                              color: item.disabled ? '#888' : (selected ? '#fff' : '#000'),
                              fontSize: responsiveFontSize(1.7),
                              paddingVertical: responsiveHeight(0.5),
                              paddingLeft: responsiveWidth(2),
                            }}>
                              {item.label}
                            </Text>
                            {item.phone && (
                              <Text style={{
                                color: selected ? '#eee' : '#666',
                                fontSize: responsiveFontSize(1.4),
                                paddingLeft: responsiveWidth(2),
                              }}>
                                {item.phone}
                              </Text>
                            )}
                          </View>
                        )}
                      />
                    </View>
                  </View>
                )}

                {/* ➕ Add button - Always visible */}
                <TouchableOpacity
                  onPress={() => setShowAddCustomerForm(true)}
                  style={{
                    marginLeft: responsiveWidth(2),
                    marginTop: responsiveHeight(-1),
                    borderRadius: responsiveWidth(2),
                    width: responsiveHeight(6),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <LinearGradient
                    colors={['#E194D3', '#273186']}
                    start={{ x: 0.65, y: 0.95 }}
                    end={{ x: 0.41, y: 0.01 }}
                    locations={[0, 1]}
                    style={{
                      height: responsiveHeight(5),
                      width: responsiveHeight(5),
                      borderRadius: responsiveHeight(3),
                      justifyContent: 'center',
                      alignItems: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                  // marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Mobile number</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter mobile number"
                  placeholderTextColor="grey"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={(text) => {
                    // Only allow numbers and limit to 10 digits
                    const cleanedText = text.replace(/[^0-9]/g, '').slice(0, 10);
                    setPhone(cleanedText);
                  }}
                />
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={onClose}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.submitButton}
                  onPress={handleSubmit}
                >
                  <LinearGradient
                    colors={['#E194D3', '#273186']}
                    start={{ x: 0.65, y: 0.95 }}
                    end={{ x: 0.41, y: 0.01 }}
                    locations={[0, 1]}
                    style={styles.submitButtonGradient}
                  >
                    <Text style={styles.submitButtonText}>Add</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Separate modal for adding new customer */}
        <AddCustomerModal
          visible={showAddCustomerForm}
          onClose={() => setShowAddCustomerForm(false)}
          onSubmit={handleAddNewCustomer}
          customerId={customerId}
          salonId={idSalon}
        />
      </Modal>
    );
  }

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    padding: 0,
    width: '90%',
    maxWidth: 400,
    overflow: 'hidden',
    marginHorizontal: responsiveWidth(3.5),
  },
  headerGradient: {
    borderTopLeftRadius: responsiveWidth(5),
    borderTopRightRadius: responsiveWidth(5),
    paddingVertical: responsiveHeight(3),
    alignItems: 'center',
    justifyContent: 'center',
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
    color: '#fff',
    fontSize: responsiveFontSize(2.5),
    fontWeight: '700',
  },
  formContent: {
    paddingHorizontal: responsiveWidth(3.5),
    paddingTop: responsiveHeight(3)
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
  emptyDropdown: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    justifyContent: 'center',
    width: '100%',
  },
  emptyDropdownText: {
    color: '#888',
    fontSize: 16,
  },
  dropdown: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F5F5F5',
  },
  addButtonGradient: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    borderRadius: responsiveHeight(3),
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
    marginTop: responsiveHeight(1)
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(3),
    paddingHorizontal: responsiveWidth(4),
    height: responsiveHeight(6),
    marginBottom: responsiveHeight(0),
    fontSize: responsiveFontSize(1.7),
    borderWidth: 0,
    color: '#000',
    fontWeight: '400'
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
    width: '100%', backgroundColor: '#fff',
    marginBottom: responsiveHeight(1),
    paddingTop: 14,
    marginHorizontal: responsiveWidth(0.5),
    gap: responsiveWidth(4),
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E8E7E7',
    flex: 1,
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#888282',
    fontWeight: '700',
    fontSize: responsiveFontSize(2)
  },
  submitButton: {
    flex: 1,
    height: responsiveHeight(6),
    borderRadius: 10,
    overflow: 'hidden',
  },
  submitButtonGradient: {
    borderRadius: responsiveWidth(2),
    height: responsiveHeight(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: responsiveFontSize(2),
    color: '#FFFFFF',
    fontWeight: '700',
  },
  disabledInput: {
    backgroundColor: '#E0E0E0',
    color: '#666666',
    opacity: 0.7,
  },
});
export default AddCustomerInvoiceModal;