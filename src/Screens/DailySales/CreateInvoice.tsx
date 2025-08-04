import React, { useState, useContext, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Image,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../Navigation/AuthStack';
import { responsiveHeight, responsiveFontSize } from 'react-native-responsive-dimensions';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import { AuthContext } from '../Context/authContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';
import AddCustomerModal from '../Components/AddCustomerModal';
import AddProductModal from '../Components/AddInventoryInvoiceModal';
import AddServiceModal from '../Components/AddServiceInvoiceModal';
import AddServiceFormModal from '../Components/AddServiceModal';
import AppMainHeader from '../../@ui/app-header/AppMainHeader';
import { Dropdown } from 'react-native-element-dropdown';
import { createClient, createService, getAllClientList, getAllProducts, getAllServiceList } from '../../Store/Api';
import AddInventoryModal from '../Components/AddInventoryModal';
import AddDiscount from '../Components/AddDiscountModal';

type Props = NativeStackScreenProps<RootStackParamList, 'InvoicePreview'>;


interface CreateInvoiceProps {
  navigation: any;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  gender?: string;
}

interface Service {
  id: string;
  name: string;
  amount: number;
  count: number;
  employeeId?: string;
  employeeName?: string;
  employeeCommission?: number;
}

interface Product {
  id: string;
  name: string;
  amount: number;
  count: number;
  employeeId?: string;
  employeeName?: string;
  employeeCommission?: number;
}

const CreateInvoice: React.FC<CreateInvoiceProps> = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [discount, setDiscount] = useState<{ type: 'flat' | 'percentage'; value: number } | null>(null);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'Online'>('Cash');
  const [customerId, setCustomerId] = useState<string>('');
  const [salonId, setSalonId] = useState<string>('');
  const [org, setOrg]: any = useContext(AuthContext);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);

  // Customer states
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [customers, setCustomers] = useState<any[]>([]);
  const [isCustomersLoading, setIsCustomersLoading] = useState(false);
  const [showAddCustomerForm, setShowAddCustomerForm] = useState(false);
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
  const [prefilledModalData, setPrefilledModalData] = useState({
    clientName: '',
    clientPhoneNumber: ''
  });

  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Service states
  const [allServices, setAllServices] = useState<any[]>([]);
  const [isServicesLoading, setIsServicesLoading] = useState(false);
  const [serviceSearchQuery, setServiceSearchQuery] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [showAddServiceForm, setShowAddServiceForm] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [prefilledServiceData, setPrefilledServiceData] = useState({
    serviceName: '',
    serviceAmount: ''
  });
  const [showAddServiceFormModal, setShowAddServiceFormModal] = useState(false);
  const [serviceModalData, setServiceModalData] = useState<Service>({
    id: '',
    name: '',
    amount: 0,
    count: 1,
    employeeId: '',
    employeeName: '',
    employeeCommission: 0
  });

  // Product states
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [searchProductQuery, setSearchProductQuery] = useState(''); // Add this line
  const [showAddInventoryModal, setShowAddInventoryModal] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);

  const [productModalData, setProductModalData] = useState<Product>({
    id: '',
    name: '',
    amount: 0,
    count: 1,
    employeeId: '',
    employeeName: '',
    employeeCommission: 0
  });

  const [showAddDiscountModal, setShowAddDiscountModal] = useState(false);

  const filteredCustomers = React.useMemo(() => {
    if (!searchQuery) {
      return customers;
    }

    const filtered = customers.filter(customer =>
      customer.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (customer.phone && customer.phone.includes(searchQuery))
    );

    // If no matches found and search query exists, add "Add this" option
    if (filtered.length === 0 && searchQuery.trim()) {
      return [{
        label: `Add "${searchQuery}"`,
        value: 'add_new_customer',
        isAddNew: true,
        searchTerm: searchQuery.trim()
      }];
    }

    return filtered;
  }, [customers, searchQuery]);

  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    resetForm();
  }, []);

  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);

  useEffect(() => {
    if (org) {
      setSalonId(org.salonId);
    }
  }, [org]);

  useEffect(() => {
    console.log('Customer state changed:', customer);
  }, [customer]);

  const capitalizeFirstLetter = (string: string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  const getSalonIdFromLocalStorage = async () => {
    try {
      const customerIdFromStorage = await AsyncStorage.getItem('customerId');
      const salonIdFromStorage = await AsyncStorage.getItem('salonId');
      setCustomerId(customerIdFromStorage || '');
      setSalonId(salonIdFromStorage || '');
    } catch (err) {
      console.log(err);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setSelectedDate(selectedDate);
    }
  };

  const handleAddCustomer = () => {
    setShowAddCustomerModal(true);
  };

  // const fetchCustomers = async () => {
  //   try {
  //     setIsCustomersLoading(true);
  //     const response = await getAllClientList(customerId, salonId, '');

  //     if (response?.data && Array.isArray(response.data) && response.data.length > 0) {
  //       const formattedCustomers = response.data.map((customer: any) => {
  //         const customerName = customer.clientName?.trim();
  //         const phoneNumber = customer.clientPhoneNumber;

  //         return {
  //           label: customerName || phoneNumber || 'Unknown',
  //           value: customer.clientId,
  //           phone: phoneNumber,
  //           email: customer.clientEmail || '',
  //           gender: customer.clientGender || '',
  //           hasName: !!customerName
  //         };
  //       });

  //       setCustomers(formattedCustomers);
  //     } else {
  //       // Explicitly set empty array when no customers found
  //       setCustomers([]);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching customers:', error);
  //     setCustomers([]);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: 'Failed to fetch customers',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //     });
  //   } finally {
  //     setIsCustomersLoading(false);
  //   }
  // };

  const fetchCustomers = async () => {
    try {
      setIsCustomersLoading(true);
      const response = await getAllClientList(customerId, salonId, '');

      if (response?.data && Array.isArray(response.data) && response.data.length > 0) {
        const formattedCustomers = response.data.map((customer: any) => {
          const customerName = customer.clientName?.trim();
          const phoneNumber = customer.clientPhoneNumber;

          // Skip customers with no name and no phone number
          if (!customerName && !phoneNumber) {
            return null;
          }

          return {
            label: customerName || phoneNumber,
            value: customer.clientId,
            phone: phoneNumber,
            email: customer.clientEmail || '',
            gender: customer.clientGender || '',
            hasName: !!customerName
          };
        }).filter(Boolean); // Remove null entries

        setCustomers(formattedCustomers);
      } else {
        // Explicitly set empty array when no customers found
        setCustomers([]);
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

  useEffect(() => {
    if (customerId && salonId) {
      fetchCustomers();
    }
  }, [customerId, salonId]);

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
        salonId: salonId || '',
        clientStatus: 'active',
        dateCreated: formattedCreationDate,
      };

      const response = await createClient(payload);

      if (response?.data) {
        await fetchCustomers();

        setSelectedCustomer(response.data.clientId);
        setPhone(formData.clientPhoneNumber);

        // For display, use phone as name if no name provided
        const displayName = formData.clientName?.trim()
          ? formData.clientName.trim()
          : formData.clientPhoneNumber;

        setCustomer({
          id: response.data.clientId,
          name: displayName,
          phone: formData.clientPhoneNumber,
          email: formData.clientEmail || '',
          gender: formData.clientGender || '',
          hasName: !!formData.clientName?.trim()
        });

        setShowAddCustomerForm(false);
        setPrefilledModalData({
          clientName: '',
          clientPhoneNumber: ''
        });
        setSearchQuery('');
        setRefreshKey(prev => prev + 1);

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

  const handleCustomerSelection = (item) => {
    if (item.isAddNew) {
      const searchTerm = item.searchTerm;
      const isPhoneNumber = /^\d+$/.test(searchTerm);

      if (isPhoneNumber) {
        setPrefilledModalData({
          clientName: '',
          clientPhoneNumber: searchTerm
        });
      } else {
        setPrefilledModalData({
          clientName: searchTerm,
          clientPhoneNumber: ''
        });
      }

      setSearchQuery('');
      setShowAddCustomerForm(true);
    } else {
      setSelectedCustomer(item.value);

      const selectedCustomerData = customers.find(customer => customer.value === item.value);

      if (selectedCustomerData) {
        // For display in customer card, use phone as name if no name exists
        const displayName = selectedCustomerData.hasName
          ? selectedCustomerData.label
          : selectedCustomerData.phone;

        setCustomer({
          id: selectedCustomerData.value,
          name: displayName,
          phone: selectedCustomerData.phone || '',
          email: selectedCustomerData.email || '',
          gender: selectedCustomerData.gender || '',
          hasName: selectedCustomerData.hasName
        });
      }

      setValidationErrors({ ...validationErrors, selectedCustomer: '' });
    }
  };

  const handleRemoveCustomer = () => {
    setCustomer(null);
    setSelectedCustomer(''); // Clear the dropdown selection
  };

  const renderCustomerItem = (item, selected) => {
    if (item.isAddNew) {
      return (
        <View style={{
          paddingVertical: responsiveHeight(1.2),
          paddingHorizontal: responsiveWidth(3),
          borderRadius: responsiveWidth(2),
          backgroundColor: '#E194D3',
          // borderWidth: 1,
          // borderColor: '#4CAF50',
          marginVertical: responsiveHeight(0.2),
        }}>
          <Text style={{
            color: '#fff',
            fontSize: responsiveFontSize(1.7),
            fontWeight: '600',
            paddingLeft: responsiveWidth(2),
          }}>
            {item.label}
          </Text>
          <Text style={{
            color: '#fff',
            fontSize: responsiveFontSize(1.4),
            paddingLeft: responsiveWidth(2),
            marginTop: responsiveHeight(0.2),
          }}>
            Tap to add new customer
          </Text>
        </View>
      );
    }

    // Normal customer item
    return (
      <View style={{
        paddingVertical: responsiveHeight(1),
        paddingHorizontal: responsiveWidth(3),
        borderRadius: responsiveWidth(2),
        backgroundColor: selected ? '#E194D3' : 'transparent',
      }}>
        <Text style={{
          color: item.disabled ? '#888' : (selected ? '#fff' : '#000'),
          fontSize: responsiveFontSize(1.6),
          paddingVertical: responsiveHeight(0.5),
          paddingLeft: responsiveWidth(2),
        }}>
          {item.label}
        </Text>
        {/* Only show phone as subtitle if customer has a name */}
        {item.hasName && item.phone && (
          <Text style={{
            color: selected ? '#eee' : '#666',
            fontSize: responsiveFontSize(1.4),
            paddingLeft: responsiveWidth(2),
          }}>
            {item.phone}
          </Text>
        )}
      </View>
    );
  };

  // Add this filtered services computation
  // const filteredServices = React.useMemo(() => {
  //   if (!serviceSearchQuery) {
  //     return allServices;
  //   }

  //   const filtered = allServices.filter(service =>
  //     (service.label && service.label.toLowerCase().includes(serviceSearchQuery.toLowerCase())) ||
  //     (service.amount && service.amount.toString().includes(serviceSearchQuery))
  //   );

  //   // If no matches found and search query exists, add "Add this" option
  //   if (filtered.length === 0 && serviceSearchQuery.trim()) {
  //     return [{
  //       label: `Add "${serviceSearchQuery}"`,
  //       value: 'add_new_service',
  //       isAddNew: true,
  //       searchTerm: serviceSearchQuery.trim(),
  //       amount: null
  //     }];
  //   }

  //   return filtered;
  // }, [allServices, serviceSearchQuery]);

  const filteredServices = React.useMemo(() => {
    if (!serviceSearchQuery) {
      return allServices;
    }

    const filtered = allServices.filter(service =>
      (service.label && service.label.toLowerCase().includes(serviceSearchQuery.toLowerCase())) ||
      (service.amount && service.amount.toString().includes(serviceSearchQuery))
    );

    // If no matches found and search query exists, add "Add this" option
    if (filtered.length === 0 && serviceSearchQuery.trim()) {
      return [{
        label: `Add "${serviceSearchQuery}"`,
        value: 'add_new_service',
        isAddNew: true,
        searchTerm: serviceSearchQuery.trim(),
        amount: null
      }];
    }

    return filtered;
  }, [allServices, serviceSearchQuery]);

  const fetchServices = async () => {
    try {
      setIsServicesLoading(true);

      // Replace 'getAllServicesList' with your actual API function
      const response = await getAllServiceList(customerId, salonId);
      console.log('Services API Response:', response);

      if (response?.data) {
        const servicesData = Array.isArray(response.data)
          ? response.data
          : [response.data];

        // Log raw services data from API
        console.log('Raw Services Data from API:', servicesData);

        const formattedServices = servicesData.map((service: any) => {
          const serviceName = service.serviceName?.trim();
          const currentServiceAmount = service.currentServiceAmount || 0; // Use currentServiceAmount

          console.log(`Service: ${serviceName}, Current Amount: ${currentServiceAmount}`);

          return {
            label: serviceName || 'Unknown Service',
            value: service.serviceId || '',
            amount: currentServiceAmount, // Use currentServiceAmount instead of serviceAmount
            employeeId: service.employeeId || '',
            employeeName: service.employeeName || '',
            employeeCommission: service.employeeCommission || 0,
            hasName: !!serviceName
          };
        });

        console.log('Formatted Services for Dropdown:', formattedServices);
        setAllServices(formattedServices);
      } else {
        console.warn('Invalid response format from getAllServicesList:', response);
        setAllServices([]);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Invalid services data format',
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      setAllServices([]);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to fetch services',
        position: 'bottom',
        visibilityTime: 3000,
      });
    } finally {
      setIsServicesLoading(false);
    }
  };
  // Add this useEffect to fetch services when customerId and salonId are available
  useEffect(() => {
    if (customerId && salonId) {
      fetchServices();
    }
  }, [customerId, salonId]);

  // const handleServiceSelection = (item) => {
  //   if (item && item.isAddNew) {
  //     // Handle adding new service
  //     const searchTerm = item.searchTerm || '';
  //     const isAmount = /^\d+$/.test(searchTerm);

  //     if (isAmount) {
  //       setPrefilledServiceData({
  //         serviceName: '',
  //         serviceAmount: searchTerm
  //       });
  //     } else {
  //       setPrefilledServiceData({
  //         serviceName: searchTerm,
  //         serviceAmount: ''
  //       });
  //     }

  //     setServiceSearchQuery('');
  //     setShowAddServiceFormModal(true); // Open the AddServiceFormModal
  //   } else if (item && item.value) {
  //     // Existing service selection logic...
  //     const selectedServiceData = allServices.find(service => service.value === item.value);

  //     if (selectedServiceData) {
  //       setServiceModalData({
  //         id: selectedServiceData.value,
  //         name: selectedServiceData.label,
  //         amount: selectedServiceData.amount || 0,
  //         count: 1,
  //         employeeId: selectedServiceData.employeeId || '',
  //         employeeName: selectedServiceData.employeeName || '',
  //         employeeCommission: selectedServiceData.employeeCommission || 0
  //       });

  //       setShowAddServiceModal(true);
  //     }

  //     setSelectedServiceId('');
  //     setServiceSearchQuery('');
  //   }
  // };

  const handleServiceSelection = (item) => {
    if (item && item.isAddNew) {
      // Handle adding new service
      const searchTerm = item.searchTerm || '';

      // Prefill the service name in the modal
      setServiceModalData({
        id: '',
        name: searchTerm, // Prefill with search term
        amount: 0,
        count: 1,
        employeeId: '',
        employeeName: '',
        employeeCommission: 0
      });

      setShowAddServiceFormModal(true); // Open the AddServiceFormModal
      setServiceSearchQuery(''); // Clear search query
    } else if (item && item.value) {
      // Existing service selection logic...
      const selectedServiceData = allServices.find(service => service.value === item.value);

      if (selectedServiceData) {
        setServiceModalData({
          id: selectedServiceData.value,
          name: selectedServiceData.label,
          amount: selectedServiceData.amount || 0,
          count: 1,
          employeeId: selectedServiceData.employeeId || '',
          employeeName: selectedServiceData.employeeName || '',
          employeeCommission: selectedServiceData.employeeCommission || 0
        });

        setShowAddServiceModal(true);
      }

      setSelectedServiceId('');
      setServiceSearchQuery('');
    }
  };

  // const handleNewServiceAdded = async (newService: any) => {
  //   try {
  //     // Close the add service form modal
  //     setShowAddServiceFormModal(false);

  //     // Refresh the services list
  //     await fetchServices();

  //     // Auto-add the newly created service to the services array
  //     const newServiceItem = {
  //       id: newService.serviceId,
  //       name: newService.serviceName,
  //       amount: newService.currentServiceAmount || 0,
  //       count: 1,
  //       employeeId: newService.serviceProviderEmployees?.[0]?.employeeId || '',
  //       employeeName: newService.serviceProviderEmployees?.[0]?.employeeName || '',
  //       employeeCommission: newService.defaultServiceCommission
  //         ? parseFloat(newService.defaultServiceCommission)
  //         : 0,
  //     };

  //     setServices(prevServices => [...prevServices, newServiceItem]);

  //     // Show success message
  //     Toast.show({
  //       type: 'success',
  //       text1: 'Success',
  //       text2: 'Service added successfully',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //     });
  //   } catch (error) {
  //     console.error('Error handling new service:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: 'Failed to add service',
  //       position: 'bottom',
  //       visibilityTime: 3000,
  //     });
  //   }
  // };

  // Add this function to handle new service creation

  const handleNewServiceAdded = async (newService: any) => {
    try {
      // Refresh the services list
      await fetchServices();

      // Set the service data for AddServiceModal
      const defaultEmployee = newService.serviceProviderEmployees?.[0];

      setServiceModalData({
        id: newService.serviceId,
        name: newService.serviceName,
        amount: newService.currentServiceAmount || 0,
        count: 1,
        employeeId: defaultEmployee?.employeeId || '',
        employeeName: defaultEmployee?.employeeName || '',
        employeeCommission: newService.defaultServiceCommission
          ? parseFloat(newService.defaultServiceCommission)
          : 0,
      });

      // Open the AddServiceModal
      // setShowAddServiceModal(true);

    } catch (error) {
      console.error('Error handling new service:', error);
    }
  };

  const handleAddNewService = async (formData: any) => {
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
        salonId: salonId || '',
        serviceStatus: 'active',
        dateCreated: formattedCreationDate,
      };

      // Replace 'createService' with your actual API function
      const response = await createService(payload);

      if (response?.data) {
        await fetchServices();

        // Add the new service to the services list
        const newService = {
          id: response.data.serviceId,
          name: formData.serviceName,
          amount: formData.serviceAmount,
          count: 1,
          employeeId: formData.employeeId || '',
          employeeName: formData.employeeName || '',
          employeeCommission: formData.employeeCommission || 0
        };

        setServices(prevServices => [...prevServices, newService]);

        setShowAddServiceForm(false);
        setPrefilledServiceData({
          serviceName: '',
          serviceAmount: ''
        });
        setServiceSearchQuery('');
        setRefreshKey(prev => prev + 1);

        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Service added successfully',
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Error creating service:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to add service',
        position: 'bottom',
        visibilityTime: 3000,
      });
    } finally {
      setIsAdding(false);
    }
  };

  // const renderServiceItem = (item, selected) => {
  //   if (item.isAddNew) {
  //     return (
  //       <View style={{
  //         paddingVertical: responsiveHeight(1.2),
  //         paddingHorizontal: responsiveWidth(3),
  //         borderRadius: responsiveWidth(2),
  //         backgroundColor: '#E194D3',
  //         marginVertical: responsiveHeight(0.2),
  //       }}>
  //         <Text style={{
  //           color: '#fff',
  //           fontSize: responsiveFontSize(1.7),
  //           fontWeight: '600',
  //           paddingLeft: responsiveWidth(2),
  //         }}>
  //           {item.label || ''}
  //         </Text>
  //         <Text style={{
  //           color: '#fff',
  //           fontSize: responsiveFontSize(1.4),
  //           paddingLeft: responsiveWidth(2),
  //           marginTop: responsiveHeight(0.2),
  //         }}>
  //           Tap to add new service
  //         </Text>
  //       </View>
  //     );
  //   }

  //   // Normal service item - log when rendering
  //   console.log('Rendering service item:', {
  //     serviceName: item.label,
  //     currentAmount: item.amount,
  //     serviceId: item.value
  //   });

  //   return (
  //     <View style={{
  //       paddingVertical: responsiveHeight(1),
  //       paddingHorizontal: responsiveWidth(3),
  //       borderRadius: responsiveWidth(2),
  //       backgroundColor: selected ? '#E194D3' : 'transparent',
  //     }}>
  //       <Text style={{
  //         color: item.disabled ? '#888' : (selected ? '#fff' : '#000'),
  //         fontSize: responsiveFontSize(1.6),
  //         paddingVertical: responsiveHeight(0.5),
  //         paddingLeft: responsiveWidth(2),
  //       }}>
  //         {capitalizeFirstLetter(item.label || 'Unknown Service')}
  //       </Text>
  //       {/* Show currentServiceAmount as subtitle */}
  //       {item.amount !== undefined && (
  //         <Text style={{
  //           color: selected ? '#eee' : '#666',
  //           fontSize: responsiveFontSize(1.4),
  //           paddingLeft: responsiveWidth(2),
  //         }}>
  //           ₹{item.amount || 0} {/* This will now show currentServiceAmount */}
  //         </Text>
  //       )}
  //     </View>
  //   );
  // };

  const renderServiceItem = (item, selected) => {
    if (item.isAddNew) {
      return (
        <View style={{
          paddingVertical: responsiveHeight(1.2),
          paddingHorizontal: responsiveWidth(3),
          borderRadius: responsiveWidth(2),
          backgroundColor: '#E194D3',
          marginVertical: responsiveHeight(0.2),
        }}>
          <Text style={{
            color: '#fff',
            fontSize: responsiveFontSize(1.7),
            fontWeight: '600',
            paddingLeft: responsiveWidth(2),
          }}>
            {item.label || ''}
          </Text>
          <Text style={{
            color: '#fff',
            fontSize: responsiveFontSize(1.4),
            paddingLeft: responsiveWidth(2),
            marginTop: responsiveHeight(0.2),
          }}>
            Tap to add new service
          </Text>
        </View>
      );
    }

    // Normal service item
    return (
      <View style={{
        paddingVertical: responsiveHeight(1),
        paddingHorizontal: responsiveWidth(3),
        borderRadius: responsiveWidth(2),
        backgroundColor: selected ? '#E194D3' : 'transparent',
      }}>
        <Text style={{
          color: item.disabled ? '#888' : (selected ? '#fff' : '#000'),
          fontSize: responsiveFontSize(1.6),
          paddingVertical: responsiveHeight(0.5),
          paddingLeft: responsiveWidth(2),
        }}>
          {capitalizeFirstLetter(item.label || 'Unknown Service')}
        </Text>
        {item.amount !== undefined && (
          <Text style={{
            color: selected ? '#eee' : '#666',
            fontSize: responsiveFontSize(1.4),
            paddingLeft: responsiveWidth(2),
          }}>
            ₹{item.amount || 0}
          </Text>
        )}
      </View>
    );
  };

  const handleCustomerAdded = (newCustomer: Customer) => {
    setCustomer({
      id: newCustomer.id,
      name: newCustomer.name,
      phone: newCustomer.phone || '', // This will now include any edits
      email: newCustomer.email || '',
      gender: newCustomer.gender || ''
    });
    setShowAddCustomerModal(false);
  };

  const fetchProducts = async () => {
    try {
      setIsProductsLoading(true);
      const response = await getAllProducts(customerId, salonId, "all");

      if (response?.data) {
        const productsData = Array.isArray(response.data)
          ? response.data
          : [response.data];

        const formattedProducts = productsData.map((product: any) => {
          const productName = product.productName?.trim();
          const productPrice = product.price || 0;

          return {
            label: productName || 'Unknown Product',
            value: product.productId || '',
            amount: productPrice,
            brand: product.brand || '',
            employeeId: product.employeeId || '',
            employeeName: product.employeeName || '',
            employeeCommission: product.employeeCommission || 0,
            hasName: !!productName
          };
        });

        setAllProducts(formattedProducts);
      } else {
        setAllProducts([]);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Invalid products data format',
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setAllProducts([]);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to fetch products',
        position: 'bottom',
        visibilityTime: 3000,
      });
    } finally {
      setIsProductsLoading(false);
    }
  };

  const filteredProducts = React.useMemo(() => {
    if (!searchProductQuery) {
      return allProducts;
    }

    const filtered = allProducts.filter(product =>
      product.label.toLowerCase().includes(searchProductQuery.toLowerCase()) ||
      (product.amount && product.amount.toString().includes(searchProductQuery))
    );

    // If no matches found and search query exists, add "Add this" option
    if (filtered.length === 0 && searchProductQuery.trim()) {
      return [{
        label: `Add "${searchProductQuery}"`,
        value: 'add_new_product',
        isAddNew: true,
        searchTerm: searchProductQuery.trim(),
        amount: null
      }];
    }

    return filtered;
  }, [allProducts, searchProductQuery]);

  useEffect(() => {
    if (customerId && salonId) {
      fetchProducts();
    }
  }, [customerId, salonId]);

  const renderProductItem = (item, selected) => {
    if (item.isAddNew) {
      return (
        <View style={{
          paddingVertical: responsiveHeight(1.2),
          paddingHorizontal: responsiveWidth(3),
          borderRadius: responsiveWidth(2),
          backgroundColor: '#E194D3',
          marginVertical: responsiveHeight(0.2),
        }}>
          <Text style={{
            color: '#fff',
            fontSize: responsiveFontSize(1.7),
            fontWeight: '600',
            paddingLeft: responsiveWidth(2),
          }}>
            {item.label || ''}
          </Text>
          <Text style={{
            color: '#fff',
            fontSize: responsiveFontSize(1.4),
            paddingLeft: responsiveWidth(2),
            marginTop: responsiveHeight(0.2),
          }}>
            Tap to add new product
          </Text>
        </View>
      );
    }

    // Normal product item
    return (
      <View style={{
        paddingVertical: responsiveHeight(1),
        paddingHorizontal: responsiveWidth(3),
        borderRadius: responsiveWidth(2),
        backgroundColor: selected ? '#E194D3' : 'transparent',
      }}>
        <Text style={{
          color: item.disabled ? '#888' : (selected ? '#fff' : '#000'),
          fontSize: responsiveFontSize(1.6),
          paddingVertical: responsiveHeight(0.5),
          paddingLeft: responsiveWidth(2),
        }}>
          {capitalizeFirstLetter(item.label || 'Unknown Product')}
        </Text>
        {item.amount !== undefined && (
          <Text style={{
            color: selected ? '#eee' : '#666',
            fontSize: responsiveFontSize(1.4),
            paddingLeft: responsiveWidth(2),
          }}>
            ₹{item.amount || 0}
          </Text>
        )}
      </View>
    );
  };

  // const handleProductSelection = (item) => {
  //   if (item && item.isAddNew) {
  //     // Handle adding new product - directly open AddInventoryModal
  //     setShowAddProductModal(false); // Ensure AddProductModal is closed
  //     setShowAddInventoryModal(true); // Open AddInventoryModal directly
  //     setSearchProductQuery(''); // Clear search query
  //   } else if (item && item.value) {
  //     // Existing product selection logic
  //     const selectedProductData = allProducts.find(product => product.value === item.value);

  //     if (selectedProductData) {
  //       setProductModalData({
  //         id: selectedProductData.value,
  //         name: selectedProductData.label,
  //         amount: selectedProductData.amount || 0,
  //         count: 1,
  //         employeeId: selectedProductData.employeeId || '',
  //         employeeName: selectedProductData.employeeName || '',
  //         employeeCommission: selectedProductData.employeeCommission || 0
  //       });

  //       setShowAddProductModal(true); // Open AddProductModal with prefilled data
  //     }

  //     setSelectedProductId('');
  //     setSearchProductQuery('');
  //   }
  // };

  const handleProductSelection = (item) => {
    if (item && item.isAddNew) {
      // Handle adding new product - directly open AddInventoryModal
      setShowAddProductModal(false); // Ensure AddProductModal is closed
      setShowAddInventoryModal(true); // Open AddInventoryModal directly
      setSearchProductQuery(''); // Clear search query
    } else if (item && item.value) {
      // Existing product selection logic
      const selectedProductData = allProducts.find(product => product.value === item.value);

      if (selectedProductData) {
        // Set the product modal data with all necessary fields
        setProductModalData({
          id: selectedProductData.value,
          name: selectedProductData.label,
          brand: selectedProductData.brand || '', // Add brand if available
          amount: selectedProductData.amount || 0,
          count: 1,
          employeeId: selectedProductData.employeeId || '',
          employeeName: selectedProductData.employeeName || '',
          employeeCommission: selectedProductData.employeeCommission || 0
        });

        setShowAddProductModal(true); // Open AddProductModal with prefilled data
      }

      setSelectedProductId('');
      setSearchProductQuery('');
    }
  };

  const handleNewProductAdded = async (newProduct: any) => {
    try {
      // Refresh the products list
      await fetchProducts();

      // Close the inventory modal
      setShowAddInventoryModal(false);

      // Show success message
      Toast.show({
        type: 'success',
        text1: 'Product added successfully',
        position: 'bottom',
      });
    } catch (error) {
      console.error('Error handling new product:', error);
    }
  };

  const handleAddProduct = () => {
    setShowAddInventoryModal(true);
    setShowAddProductModal(true);
  };

  const handleProductAdd = (newProduct: Product) => {
    setProducts(prevProducts => [...prevProducts, newProduct]);
    setShowAddProductModal(false);
  };

  // const handleAddDiscount = () => {
  //   navigation.navigate('AddDiscount', {
  //     onDiscountAdd: (newDiscount: { type: 'flat' | 'percentage'; value: number }) => {
  //       setDiscount(newDiscount);
  //     },
  //   });
  // };
  const handleAddDiscount = () => {
    setShowAddDiscountModal(true);
  };

  const handlePaymentModeChange = (mode: 'Cash' | 'Online') => {
    setPaymentMode(mode);
  };

  const handleRemoveService = (serviceId: string) => {
    setServices(services.filter(service => service.id !== serviceId));
  };

  const handleRemoveProduct = (productId: string) => {
    setProducts(products.filter(product => product.id !== productId));
  };

  const handleRemoveDiscount = () => {
    setDiscount(null);
  };

  const calculateTotal = () => {
    const serviceSubtotal = services.reduce((sum, service) => sum + (service.amount * service.count), 0);
    const productSubtotal = products.reduce((sum, product) => sum + (product.amount * product.count), 0);
    const subtotal = serviceSubtotal + productSubtotal;
    const discountAmount = discount?.type === 'flat'
      ? discount.value
      : discount?.type === 'percentage'
        ? (subtotal * discount.value) / 100
        : 0;
    return subtotal - discountAmount;
  };

  // Format number in Indian currency format (with commas)
  const formatIndianCurrency = (num: number) => {
    return num.toLocaleString('en-IN');
  };

  const isFormValid = () => {
    return services.length > 0 && calculateTotal() >= 0;
  };

  const resetForm = () => {
    setSelectedDate(new Date());
    setCustomer(null);
    setServices([]);
    setProducts([]);
    setDiscount(null);
    setPaymentMode('Cash');
  };


  const handleCreateInvoice = () => {
    try {
      if (!selectedDate) {
        Toast.show({
          type: 'error',
          text1: 'Invoice date is required',
          text2: 'Please select a date before generating the invoice.',
          position: 'bottom'
        });
        return;
      }

      const invoiceDate = selectedDate; // date selected by user
      const dateCreated = new Date();   // current timestamp for invoice creation

      // Log raw input arrays to debug employee data structure
      console.log('Raw services array:', services);
      console.log('Raw products array:', products);

      // Calculate totals
      const serviceSubtotal = services.reduce((sum, service) => sum + (service.amount * service.count), 0);
      const productSubtotal = products.reduce((sum, product) => sum + (product.amount * product.count), 0);
      const subtotal = serviceSubtotal + productSubtotal;

      // Calculate discounts
      let discountAmount = 0;
      let serviceDiscountAmount = 0;
      let productDiscountAmount = 0;

      if (discount) {
        if (discount.type === 'flat') {
          const serviceRatio = serviceSubtotal / subtotal;
          const productRatio = productSubtotal / subtotal;

          serviceDiscountAmount = discount.value * serviceRatio;
          productDiscountAmount = discount.value * productRatio;
          discountAmount = discount.value;
        } else if (discount.type === 'percentage') {
          serviceDiscountAmount = (serviceSubtotal * discount.value) / 100;
          productDiscountAmount = (productSubtotal * discount.value) / 100;
          discountAmount = serviceDiscountAmount + productDiscountAmount;
        }
      }

      const finalTotal = subtotal - discountAmount;

      // Helper: extract employee info directly from service/product item
      function extractEmployeesFromItem(item: any) {
        // If employeeName exists, create an array with one employee object
        if (item.employeeId && item.employeeName) {
          return [{
            employeeId: item.employeeId,  // using name as ID since no ID provided
            employeeName: item.employeeName,
            employeeCommission: item.employeeCommission ? `${item.employeeCommission}%` : '0%'
          }];
        }
        return [];
      }

      // Prepare services payload
      const servicesPayload = services.map(service => {
        const serviceTotal = service.amount * service.count;
        const serviceDiscount = discount?.type === 'flat'
          ? (serviceTotal / subtotal) * discount.value
          : discount?.type === 'percentage'
            ? (serviceTotal * discount.value) / 100
            : 0;

        return {
          serviceId: service.id,
          serviceName: service.name,
          serviceAmount: service.amount,
          count: service.count,
          employee: extractEmployeesFromItem(service),
          amount: service.amount,
          discountedAmount: serviceTotal - serviceDiscount,
          serviceDiscount
        };
      });

      // Prepare products payload
      const productsPayload = products.map(product => {
        const productTotal = product.amount * product.count;
        const productDiscount = discount?.type === 'flat'
          ? (productTotal / subtotal) * discount.value
          : discount?.type === 'percentage'
            ? (productTotal * discount.value) / 100
            : 0;

        return {
          productId: product.id,
          productName: product.name,
          productAmount: product.amount,
          count: product.count,
          employee: extractEmployeesFromItem(product),
          amount: product.amount,
          totalAmount: productTotal,
          purchasingAmount: product.amount,
          productDiscount
        };
      });

      // Log extracted employee IDs and names
      const serviceEmployees = servicesPayload.flatMap(s => s.employee.map(emp => emp.employeeId));
      const productEmployees = productsPayload.flatMap(p => p.employee.map(emp => emp.employeeId));
      const allEmployees = [...new Set([...serviceEmployees, ...productEmployees])];

      console.log('Employees in services:', serviceEmployees);
      console.log('Employees in products:', productEmployees);
      console.log('All unique employees:', allEmployees);

      const invoiceData = {
        customerId,
        salonId,
        clientId: customer?.id || '',
        invoiceDate,
        dateCreated,
        clientName: customer?.name || '',
        clientPhoneNumber: customer?.phone || '',
        clientDOB: '',
        clientEmail: customer?.email || '',
        services: servicesPayload,
        products: productsPayload,
        discountType: discount?.type || 'none',
        discount: Number(discount?.value || 0),
        paymentMethod: paymentMode.toLowerCase(),
        total: finalTotal,
        totalBeforeDiscount: subtotal,
        totalDiscount: discountAmount,
        afterDiscountServiceAmount: serviceSubtotal - serviceDiscountAmount,
        afterDiscountProductAmount: productSubtotal - productDiscountAmount
      };

      console.log('Invoice Date (user selected):', invoiceDate);
      console.log('Date Created (timestamp):', dateCreated);
      console.log('Invoice Data:', JSON.stringify(invoiceData, null, 2));
      console.log(
        'Employees in services payload:',
        JSON.stringify(
          servicesPayload.map(s => ({
            serviceName: s.serviceName,
            employees: s.employee
          })),
          null,
          2
        )
      );


      navigation.navigate('InvoicePreview', {
        invoice: invoiceData,
        mode: 'create',
        onInvoiceCreated: resetForm,
        invoiceDate,
        dateCreated
      });

    } catch (error) {
      console.error('Error creating invoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Error creating invoice',
        text2: error instanceof Error ? error.message : 'Unknown error occurred',
        position: 'bottom'
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      {showAddInventoryModal && (
        <View style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 10, // Ensure it appears above everything except the modal
        }} />
      )}


      <AppMainHeader
        title='Create Invoice'
        leftButtonType='back'
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView style={styles.content}
          // keyboardShouldPersistTaps="handled"
          keyboardShouldPersistTaps="always"
          contentContainerStyle={{ flexGrow: 1 }}
          scrollEnabled={!dropdownVisible}
        >
          {/* Invoice Date */}
          <View style={styles.dateSection}>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              {selectedDate ? (
                <View style={styles.selectedDateContainer}>
                  <Text style={styles.dateText}>
                    {selectedDate.toLocaleDateString()}
                  </Text>
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={{
                      width: 16,
                      height: 16,
                      marginRight: responsiveWidth(1),
                      alignSelf: 'center',
                    }}
                  />
                </View>
              ) : (
                <View style={styles.placeholderContainer}>
                  <Text style={styles.placeholderText}>Invoice date *</Text>
                  {/* <MaterialIcons name="calendar-today" size={20} color="#6C33A3" /> */}
                  <Image
                    source={require('../../assets/Icons/inputfieldCalendar.png')}
                    style={{
                      width: 16,
                      height: 16,
                      marginRight: responsiveWidth(1),
                      alignSelf: 'center',
                    }}
                  />
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Customer Section */}
          {/* <View style={{ position: 'relative', zIndex: 20 }}>
          <View style={styles.section}>
            <View>
              <Text style={{
                color: '#000',
                fontSize: responsiveFontSize(1.8),
                fontWeight: '500',
                marginBottom: responsiveHeight(1),
              }}>Customer</Text>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1, zIndex: 10 }}>
                  {customers.length === 0 ? (
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      justifyContent: 'center',
                      marginBottom: responsiveHeight(1)
                    }}>
                      <Text style={{
                        color: '#888',
                        fontSize: responsiveFontSize(1.7),
                      }}>
                        No customer found
                      </Text>
                    </View>
                  ) : (
                    <>
                      <View style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        flexDirection: 'row',
                        alignItems: 'center',
                        position: 'relative',
                      }}>
                        <MaterialIcons name="search" size={20} color="#888" style={{ marginRight: 5 }} />
                        <TextInput
                          style={{
                            flex: 1,
                            height: '100%',
                            fontSize: responsiveFontSize(1.7),
                            color: '#000',
                          }}
                          placeholder="Search or select customer"
                          placeholderTextColor="#888"
                          value={searchQuery}
                          onChangeText={setSearchQuery}
                          onFocus={() => setDropdownVisible(true)}
                        />
                        <TouchableOpacity
                          onPress={() => setDropdownVisible(!dropdownVisible)}
                        >
                          <MaterialIcons
                            name={dropdownVisible ? 'arrow-drop-up' : 'arrow-drop-down'}
                            size={24}
                            color="#888"
                          />
                        </TouchableOpacity>
                      </View>

                     {dropdownVisible && (
                        <View style={{
                          position: 'absolute',
                          top: responsiveHeight(7),
                          left: 0,
                          width: '100%',
                          backgroundColor: '#fff',
                          borderRadius: responsiveWidth(2),
                          maxHeight: responsiveHeight(20),
                          borderWidth: 1,
                          borderColor: '#eee',
                          elevation: 3,
                          zIndex: 100,
                        }}>
                          <FlatList
                            data={filteredCustomers}
                            keyExtractor={(item) => item.value}
                            showsVerticalScrollIndicator={true}
                            renderItem={({ item }) => (
                              <TouchableOpacity
                                style={{
                                  paddingVertical: responsiveHeight(1.5),
                                  paddingHorizontal: responsiveWidth(3),
                                  borderBottomWidth: 1,
                                  borderBottomColor: '#f5f5f5',
                                }}
                                onPress={() => {
                                  handleCustomerSelection(item);
                                  setDropdownVisible(false);
                                }}
                              >
                                {renderCustomerItem(item, selectedCustomer === item.value)}
                              </TouchableOpacity>
                            )}
                          />
                        </View>
                      )}
                    </>
                  )}
                </View>

                <TouchableOpacity
                  onPress={() => {
                    setShowAddCustomerForm(true);
                    setDropdownVisible(false);
                  }}
                  style={{
                    marginLeft: responsiveWidth(2),
                    borderRadius: responsiveWidth(2),
                    width: responsiveHeight(5.5),
                    height: responsiveHeight(5.5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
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
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {customer && (
              <View style={styles.customerCard}>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{customer.name}</Text>
                  {customer.hasName && customer.phone && customer.name !== customer.phone && (
                    <Text style={styles.customerPhone}>{customer.phone}</Text>
                  )}
                </View>
                <TouchableOpacity onPress={() => {
                  handleRemoveCustomer();
                  setSearchQuery('');
                }}>
                  <MaterialIcons name="close" size={20} color="#000" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View> */}

          {/* Customer Section - Modified */}
          {/* <View style={{ position: 'relative', zIndex: 20 }}>
          <View style={styles.section}>
            <View>
              <Text style={{
                color: '#000',
                fontSize: responsiveFontSize(1.8),
                fontWeight: '500',
                marginBottom: responsiveHeight(1),
              }}>Customer</Text>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1, zIndex: 10 }}>
                  {customers.length === 0 ? (
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      justifyContent: 'center',
                      marginBottom: responsiveHeight(1)
                    }}>
                      <Text style={{
                        color: '#888',
                        fontSize: responsiveFontSize(1.7),
                      }}>
                        No customer found
                      </Text>
                    </View>
                  ) : (
                    <>
                      <View style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        flexDirection: 'row',
                        alignItems: 'center',
                        position: 'relative',
                      }}>
                        <MaterialIcons name="search" size={20} color="#888" style={{ marginRight: 5 }} />
                        <TextInput
                          style={{
                            flex: 1,
                            height: '100%',
                            fontSize: responsiveFontSize(1.7),
                            color: '#000',
                          }}
                          placeholder="Search or select customer"
                          placeholderTextColor="#888"
                          value={searchQuery}
                          onChangeText={setSearchQuery}
                          onFocus={() => setDropdownVisible(true)}
                        />
                        <TouchableOpacity
                          onPress={() => setDropdownVisible(!dropdownVisible)}
                        >
                          <MaterialIcons
                            name={dropdownVisible ? 'arrow-drop-up' : 'arrow-drop-down'}
                            size={24}
                            color="#888"
                          />
                        </TouchableOpacity>
                      </View>

                      {dropdownVisible && (
                        <View style={{
                          position: 'absolute',
                          top: responsiveHeight(7),
                          left: 0,
                          right: 0,
                          backgroundColor: '#fff',
                          borderRadius: responsiveWidth(2),
                          height: responsiveHeight(25),
                          borderWidth: 1,
                          borderColor: '#eee',
                          elevation: 10,
                          zIndex: 9999,
                          overflow: 'hidden', // Important  
                          maxHeight: responsiveHeight(25),
                        }}>
                          <View style={{
                            flex: 1,
                            paddingVertical: 5,
                          }}>
                            {filteredCustomers.map((item, index) => (
                              <TouchableOpacity
                                key={`customer-${item.value || index}`}
                                style={{
                                  paddingVertical: responsiveHeight(1.5),
                                  paddingHorizontal: responsiveWidth(3),
                                  borderBottomWidth: index !== 5 ? 1 : 0,
                                  borderBottomColor: '#f5f5f5',
                                }}
                                onPress={() => {
                                  handleCustomerSelection(item);
                                  setDropdownVisible(false);
                                }}
                              >
                                {renderCustomerItem(item, selectedCustomer === item.value)}
                              </TouchableOpacity>
                            ))}

                            {filteredCustomers.length > 6 && (
                              <TouchableOpacity
                                style={{
                                  paddingVertical: responsiveHeight(1),
                                  paddingHorizontal: responsiveWidth(3),
                                  backgroundColor: '#f8f8f8',
                                  alignItems: 'center',
                                }}
                                onPress={() => {
                                  // Show more items or open modal
                                  console.log('Show more items');
                                }}
                              >
                                <Text style={{
                                  color: '#666',
                                  fontSize: responsiveFontSize(1.5),
                                }}>
                                  +{filteredCustomers.length - 6} more items
                                </Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        </View>
                      )}
                    </>
                  )}
                </View>

                <TouchableOpacity
                  onPress={() => {
                    setShowAddCustomerForm(true);
                    setDropdownVisible(false);
                  }}
                  style={{
                    marginLeft: responsiveWidth(2),
                    borderRadius: responsiveWidth(2),
                    width: responsiveHeight(5.5),
                    height: responsiveHeight(5.5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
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
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {customer && (
              <View style={styles.customerCard}>
                <View style={styles.customerInfo}>
                  <Text style={styles.customerName}>{customer.name}</Text>
                  {customer.hasName && customer.phone && customer.name !== customer.phone && (
                    <Text style={styles.customerPhone}>{customer.phone}</Text>
                  )}
                </View>
                <TouchableOpacity onPress={() => {
                  handleRemoveCustomer();
                  setSearchQuery('');
                }}>
                  <MaterialIcons name="close" size={20} color="#000" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View> */}

          {/* Customer Section - Fixed Scroll */}
          <View style={{ position: 'relative', zIndex: 1000 }}>
            <View style={styles.section}>
              <View>
                <Text style={{
                  color: '#000',
                  fontSize: responsiveFontSize(1.8),
                  fontWeight: '500',
                  marginBottom: responsiveHeight(1),
                }}>Customer</Text>

                <View style={{
                  position: 'relative',
                  zIndex: 1000
                }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ flex: 1, zIndex: 10 }}>
                      {customers.length === 0 ? (
                        <View style={{
                          backgroundColor: '#f5f5f5',
                          borderRadius: responsiveWidth(3),
                          paddingHorizontal: responsiveWidth(4),
                          height: responsiveHeight(6),
                          justifyContent: 'center',
                          marginBottom: responsiveHeight(1)
                        }}>
                          <Text style={{
                            color: '#888',
                            fontSize: responsiveFontSize(1.7),
                          }}>
                            No customer found
                          </Text>
                        </View>
                      ) : (
                        <>
                          <View style={{
                            backgroundColor: '#f5f5f5',
                            borderRadius: responsiveWidth(3),
                            paddingHorizontal: responsiveWidth(4),
                            height: responsiveHeight(6),
                            marginBottom: responsiveHeight(1),
                            flexDirection: 'row',
                            alignItems: 'center',
                            position: 'relative',
                            zIndex: 10
                          }}>
                            <MaterialIcons name="search" size={20} color="#888" style={{ marginRight: 5 }} />
                            <TextInput
                              style={{
                                flex: 1,
                                height: '100%',
                                fontSize: responsiveFontSize(1.7),
                                color: '#000',
                              }}
                              placeholder="Search or select customer"
                              placeholderTextColor="#888"
                              value={searchQuery}
                              onChangeText={setSearchQuery}
                              onFocus={() => setDropdownVisible(true)}
                            />
                            <TouchableOpacity
                              onPress={() => setDropdownVisible(!dropdownVisible)}
                            >
                              <MaterialIcons
                                name={dropdownVisible ? 'arrow-drop-up' : 'arrow-drop-down'}
                                size={24}
                                color="#888"
                              />
                            </TouchableOpacity>
                          </View>

                          {dropdownVisible && (
                            <View
                              style={{
                                position: 'absolute',
                                top: responsiveHeight(6.5), // same as your input height
                                left: 0,
                                right: 0,
                                backgroundColor: '#fff',
                                borderRadius: responsiveWidth(2),
                                borderWidth: 1,
                                borderColor: '#eee',
                                elevation: 10,
                                zIndex: 1000,
                                maxHeight: responsiveHeight(30),
                              }}
                            >
                              <FlatList
                                data={filteredCustomers}
                                keyExtractor={(item, index) => item.value || index.toString()}
                                renderItem={({ item }) => (
                                  <TouchableOpacity
                                    onPress={() => {
                                      handleCustomerSelection(item);
                                      setDropdownVisible(false);
                                    }}
                                  >
                                    {renderCustomerItem(item, selectedCustomer === item.value)}
                                  </TouchableOpacity>
                                )}
                                keyboardShouldPersistTaps="always"
                                nestedScrollEnabled={true}
                                style={{ maxHeight: responsiveHeight(20) }}
                                contentContainerStyle={{ paddingVertical: responsiveHeight(1) }}
                                ListEmptyComponent={() => (
                                  <View style={styles.dropdownItem}>
                                    <Text style={{ color: '#888', fontSize: responsiveFontSize(1.7) }}>
                                      No customers found
                                    </Text>
                                  </View>
                                )}
                              />
                            </View>
                          )}

                        </>
                      )}
                    </View>

                    <TouchableOpacity
                      onPress={() => {
                        setShowAddCustomerForm(true);
                        setDropdownVisible(false);
                      }}
                      style={{
                        marginLeft: responsiveWidth(2),
                        borderRadius: responsiveWidth(2),
                        width: responsiveHeight(5.5),
                        height: responsiveHeight(5.5),
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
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
                        }}
                      >
                        <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {customer && (
                <View style={styles.customerCard}>
                  <View style={styles.customerInfo}>
                    <Text style={styles.customerName}>{customer.name}</Text>
                    {customer.hasName && customer.phone && customer.name !== customer.phone && (
                      <Text style={styles.customerPhone}>{customer.phone}</Text>
                    )}
                  </View>
                  <TouchableOpacity onPress={() => {
                    handleRemoveCustomer();
                    setSearchQuery('');
                  }}>
                    <MaterialIcons name="close" size={20} color="#000" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>


          {/* Services Section */}
          {/* <View style={styles.section}>
            <View>
              <Text style={{
                color: '#000',
                fontSize: responsiveFontSize(1.8),
                fontWeight: '500',
                marginBottom: responsiveHeight(1),
              }}>Services*</Text>

              <View style={{
                flexDirection: 'row', alignItems: 'center'
              }}>
                {allServices.length === 0 ? (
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
                      {isServicesLoading ? 'Loading services...' : 'No services found'}
                    </Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', width: '83%' }}>
                    <View style={{ flex: 1, zIndex: 9 }}>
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
                        data={filteredServices}
                        maxHeight={180}
                        labelField="label"
                        valueField="value"
                        value={selectedServiceId}
                        placeholder="Select service"
                        search
                        searchPlaceholder="Search by name or amount"
                        onFocus={() => {
                          // Log dropdown list when opened
                          console.log('Service Dropdown Opened - Available Services:');
                          console.log('Filtered Services List:', filteredServices);
                          filteredServices.forEach((service, index) => {
                            console.log(`${index + 1}. ${service.label} - ₹${service.amount} (ID: ${service.value})`);
                          });
                        }}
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
                            placeholder="Search by name or amount"
                            placeholderTextColor="#888"
                            value={serviceSearchQuery}
                            onChangeText={text => setServiceSearchQuery(text)}
                          />
                        )}
                        flatListProps={{
                          extraData: refreshKey,
                          initialNumToRender: 20,
                          removeClippedSubviews: false
                        }}
                        // onChange={handleServiceSelection}
                        onChange={(item) => handleServiceSelection(item)}
                        activeColor="#E194D3"
                        renderItem={renderServiceItem}
                      />
                    </View>
                  </View>
                )}

                <TouchableOpacity
                  onPress={() => {
                    console.log("Add Service button pressed");
                    setShowAddServiceFormModal(true);
                  }}
                  style={{
                    marginLeft: responsiveWidth(2),
                    borderRadius: responsiveWidth(2),
                    width: responsiveHeight(5.5),
                    height: responsiveHeight(5.5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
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
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>

              </View>
            </View>

            {services.map((service) => (
              <View key={service.id} style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceHeader}>
                    <Text style={styles.serviceName}>
                      {service.name} ×{service.count}
                    </Text>
                    <Text style={styles.serviceEmployee}>{service.employeeName}</Text>
                  </View>
                </View>
                <View style={styles.servicePriceContainer}>
                  <Text style={styles.servicePrice}>₹ {service.amount}</Text>
                  <Text style={styles.serviceCommission}>{service.employeeCommission}%</Text>
                </View>
                <View style={styles.serviceCommissionContainer}>
                  <TouchableOpacity onPress={() => handleRemoveService(service.id)}>
                    <MaterialIcons name="close" size={20} color="#000" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View> */}

          {/* Services Section */}
          <View style={[styles.section, { zIndex: 100 }]}>
            <View>
              <Text style={{
                color: '#000',
                fontSize: responsiveFontSize(1.8),
                fontWeight: '500',
                marginBottom: responsiveHeight(1),
              }}>Services*</Text>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {allServices.length === 0 ? (
                  <View style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    marginBottom: responsiveHeight(1),
                    width: '83%'
                  }}>
                    <Text style={{
                      color: '#888',
                      fontSize: responsiveFontSize(1.7),
                    }}>
                      {isServicesLoading ? 'Loading services...' : 'No services found'}
                    </Text>
                  </View>
                ) : (
                  <View style={{ flex: 1, zIndex: 100 }}>
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      marginBottom: responsiveHeight(1),
                      flexDirection: 'row',
                      alignItems: 'center',
                      position: 'relative',
                    }}>
                      <MaterialIcons name="search" size={20} color="#888" style={{ marginRight: 5 }} />
                      <TextInput
                        style={{
                          flex: 1,
                          height: '100%',
                          fontSize: responsiveFontSize(1.7),
                          color: '#000',
                        }}
                        placeholder="Search or select service"
                        placeholderTextColor="#888"
                        value={serviceSearchQuery}
                        onChangeText={setServiceSearchQuery}
                        onFocus={() => setShowDropdown(true)}
                      />
                      <TouchableOpacity
                        onPress={() => {
                          fetchServices(),
                            setShowDropdown(!showDropdown)
                        }}
                      >
                        <MaterialIcons
                          name={showDropdown ? 'arrow-drop-up' : 'arrow-drop-down'}
                          size={24}
                          color="#888"
                        />
                      </TouchableOpacity>
                    </View>

                    {showDropdown && (
                      <View style={{
                        position: 'absolute',
                        top: responsiveHeight(6.5),
                        left: 0,
                        right: 0,
                        backgroundColor: '#fff',
                        borderRadius: responsiveWidth(2),
                        borderWidth: 1,
                        borderColor: '#eee',
                        elevation: 10,
                        zIndex: 1000,
                        maxHeight: responsiveHeight(30),
                      }}>
                        <FlatList
                          data={filteredServices}
                          keyExtractor={(item, index) => item.value || index.toString()}
                          renderItem={({ item }) => (
                            <TouchableOpacity
                              onPress={() => {
                                handleServiceSelection(item);
                                setShowDropdown(false);
                              }}
                            >
                              {renderServiceItem(item, selectedServiceId === item.value)}
                            </TouchableOpacity>
                          )}
                          keyboardShouldPersistTaps="always"
                          nestedScrollEnabled={true}
                          style={{ maxHeight: responsiveHeight(20) }}
                          contentContainerStyle={{ paddingVertical: responsiveHeight(1) }}
                          ListEmptyComponent={() => (
                            <View style={styles.dropdownItem}>
                              <Text style={{ color: '#888', fontSize: responsiveFontSize(1.7) }}>
                                No services found
                              </Text>
                            </View>
                          )}
                        />
                      </View>
                    )}
                  </View>
                )}

                <TouchableOpacity
                  onPress={() => {
                    console.log("Add Service button pressed");
                    setShowAddServiceFormModal(true);
                  }}
                  style={{
                    marginLeft: responsiveWidth(2),
                    borderRadius: responsiveWidth(2),
                    width: responsiveHeight(5.5),
                    height: responsiveHeight(5.5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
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
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {/* Display selected services */}
            {services.map((service) => (
              <View key={service.id} style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceHeader}>
                    <Text style={styles.serviceName}>
                      {capitalizeFirstLetter(service.name)} ×{service.count}
                    </Text>
                    <Text style={styles.serviceEmployee}>{capitalizeFirstLetter(service.employeeName)}</Text>
                  </View>
                </View>
                <View style={styles.servicePriceContainer}>
                  <Text style={styles.servicePrice}>₹ {service.amount}</Text>
                  <Text style={styles.serviceCommission}>{service.employeeCommission}%</Text>
                </View>
                <View style={styles.serviceCommissionContainer}>
                  <TouchableOpacity onPress={() => handleRemoveService(service.id)}>
                    <MaterialIcons name="close" size={20} color="#000" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          {/* Products Section */}
          {/* <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>Products</Text>
              <TouchableOpacity onPress={() => setShowAddProductModal(true)}>
                <Text style={styles.addLink}>+ Add Product</Text>
              </TouchableOpacity>
            </View>

            {products.map((product) => (
              <View key={product.id} style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceHeader}>
                    <Text style={styles.serviceName}>
                      {product.name} ×{product.count}
                    </Text>
                    <Text style={styles.serviceEmployee}>{product.employeeName}</Text>
                  </View>
                </View>
                <View style={styles.servicePriceContainer}>
                  <Text style={styles.servicePrice}>₹ {product.amount}</Text>
                </View>
                <View style={styles.serviceCommissionContainer}>
                  <TouchableOpacity onPress={() => handleRemoveProduct(product.id)}>
                    <MaterialIcons name="close" size={20} color="#000" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View> */}

          {/* Products Section */}
          <View style={[styles.section, { zIndex: 10 }]}>
            <View>
              <Text style={{
                color: '#000',
                fontSize: responsiveFontSize(1.8),
                fontWeight: '500',
                marginBottom: responsiveHeight(1),
              }}>Products</Text>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: responsiveWidth(3) }}>
                <View style={{ flex: 1, zIndex: 10 }}>
                  {allProducts.length === 0 ? (
                    <View style={{
                      backgroundColor: '#f5f5f5',
                      borderRadius: responsiveWidth(3),
                      paddingHorizontal: responsiveWidth(4),
                      height: responsiveHeight(6),
                      justifyContent: 'center',
                      marginBottom: responsiveHeight(1)
                    }}>
                      <Text style={{
                        color: '#888',
                        fontSize: responsiveFontSize(1.7),
                      }}>
                        No products found
                      </Text>
                    </View>
                  ) : (
                    <>
                      <View style={{
                        backgroundColor: '#f5f5f5',
                        borderRadius: responsiveWidth(3),
                        paddingHorizontal: responsiveWidth(4),
                        height: responsiveHeight(6),
                        marginBottom: responsiveHeight(1),
                        flexDirection: 'row',
                        alignItems: 'center',
                        position: 'relative',
                      }}>
                        <MaterialIcons name="search" size={20} color="#888" style={{ marginRight: 5 }} />
                        <TextInput
                          style={{
                            flex: 1,
                            height: '100%',
                            fontSize: responsiveFontSize(1.7),
                            color: '#000',
                          }}
                          placeholder="Search or select product"
                          placeholderTextColor="#888"
                          value={searchProductQuery}
                          onChangeText={setSearchProductQuery}
                          onFocus={() => allProducts.length > 0 && setShowProductDropdown(true)}
                        />
                        {allProducts.length > 0 && (
                          <TouchableOpacity
                            onPress={() => setShowProductDropdown(!showProductDropdown)}
                          >
                            <MaterialIcons
                              name={showProductDropdown ? 'arrow-drop-up' : 'arrow-drop-down'}
                              size={24}
                              color="#888"
                            />
                          </TouchableOpacity>
                        )}
                      </View>

                      {showProductDropdown && allProducts.length > 0 && (
                        <View style={{
                          position: 'absolute',
                          top: responsiveHeight(6.5),
                          left: 0,
                          right: 0,
                          backgroundColor: '#fff',
                          borderRadius: responsiveWidth(2),
                          borderWidth: 1,
                          borderColor: '#eee',
                          elevation: 10,
                          zIndex: 1000,
                          maxHeight: responsiveHeight(30),
                        }}>
                          <FlatList
                            data={filteredProducts}
                            keyExtractor={(item, index) => item.value || index.toString()}
                            renderItem={({ item }) => (
                              <TouchableOpacity
                                onPress={() => {
                                  handleProductSelection(item);
                                  setShowProductDropdown(false);
                                }}
                              >
                                <View style={{
                                  paddingVertical: responsiveHeight(1),
                                  paddingHorizontal: responsiveWidth(3),
                                  borderRadius: responsiveWidth(2),
                                  backgroundColor: selectedProductId === item.value ? '#E194D3' : 'transparent',
                                }}>
                                  <Text style={{
                                    color: selectedProductId === item.value ? '#fff' : '#000',
                                    fontSize: responsiveFontSize(1.6),
                                  }}>
                                    {capitalizeFirstLetter(item.label || 'Unknown Product')}
                                  </Text>
                                  {item.amount !== undefined && (
                                    <Text style={{
                                      color: selectedProductId === item.value ? '#eee' : '#666',
                                      fontSize: responsiveFontSize(1.4),
                                    }}>
                                      ₹{item.amount || 0}
                                    </Text>
                                  )}
                                </View>
                              </TouchableOpacity>
                            )}
                          />
                        </View>
                      )}
                    </>
                  )}
                </View>

                <TouchableOpacity
                  // onPress={() => {
                  //   if (allProducts.length === 0) {
                  //     setShowAddInventoryModal(true);
                  //   } else {
                  //     setShowAddProductModal(true);
                  //   }
                  // }}
                  // style={{
                  //   marginLeft: responsiveWidth(2),
                  //   borderRadius: responsiveWidth(2),
                  //   width: responsiveHeight(5.5),
                  //   height: responsiveHeight(5.5),
                  //   justifyContent: 'center',
                  //   alignItems: 'center',
                  // }}
                  onPress={() => {
                    // Always open AddInventoryModal when "+" is clicked
                    setShowAddInventoryModal(true);
                  }}
                >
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
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: responsiveFontSize(2.5), fontWeight: 'bold' }}>+</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>

            {/* Display selected products */}
            {products.map((product) => (
              <View key={product.id} style={styles.serviceCard}>
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceHeader}>
                    <Text style={styles.serviceName}>
                      {capitalizeFirstLetter(product.name)} ×{product.count}
                    </Text>
                    {product.employeeName && (
                      <Text style={styles.serviceEmployee}>{capitalizeFirstLetter(product.employeeName)}</Text>
                    )}
                  </View>
                </View>
                <View style={styles.servicePriceContainer}>
                  <Text style={styles.servicePrice}>₹ {product.amount}</Text>
                  {product.employeeCommission && (
                    <Text style={styles.serviceCommission}>{product.employeeCommission}%</Text>
                  )}
                </View>
                <View style={styles.serviceCommissionContainer}>
                  <TouchableOpacity onPress={() => handleRemoveProduct(product.id)}>
                    <MaterialIcons name="close" size={20} color="#000" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>

          {/* Discount Section */}
          {/* Discount Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>Discount</Text>
              <TouchableOpacity onPress={handleAddDiscount}>
                <Text style={styles.addLink}>+ Add Discount</Text>
              </TouchableOpacity>
            </View>
            {discount && (
              <View style={styles.discountCard}>
                <Text style={styles.discountType}>
                  {discount.type === 'flat' ? 'Flat Discount' : 'Percentage Discount'}
                </Text>
                <View style={styles.discountInfo}>
                  <Text style={styles.discountAmount}>
                    {discount.type === 'flat' ? `₹${discount.value}` : `${discount.value}%`}
                  </Text>
                  <TouchableOpacity onPress={handleRemoveDiscount}>
                    <MaterialIcons name="close" size={20} color="#000" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Payment Mode */}
          <View style={styles.section}>
            <View style={styles.paymentModeContainer}>
              <Text style={styles.label}>Payment mode</Text>
              <View style={styles.paymentOptions}>
                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMode === 'Cash' && styles.paymentOptionSelected
                  ]}
                  onPress={() => handlePaymentModeChange('Cash')}
                >
                  <Text style={[
                    styles.paymentOptionText,
                    paymentMode === 'Cash' && styles.paymentOptionTextSelected
                  ]}>Cash</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMode === 'Online' && styles.paymentOptionSelected
                  ]}
                  onPress={() => handlePaymentModeChange('Online')}
                >
                  <Text style={[
                    styles.paymentOptionText,
                    paymentMode === 'Online' && styles.paymentOptionTextSelected
                  ]}>Online</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>

      </KeyboardAvoidingView>

      {/* Total Amount */}
      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>Total Amount</Text>
        <Text style={[
          styles.totalAmount,
          calculateTotal() < 0 && { color: 'red' }
        ]}>
          {calculateTotal() < 0 ? '- ₹ ' : '₹ '}
          {formatIndianCurrency(Math.abs(calculateTotal()))}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.generateButton,
          (!services.length && !products.length || calculateTotal() < 0) && styles.disabledButton
        ]}
        onPress={handleCreateInvoice}
        disabled={(!services.length && !products.length) || calculateTotal() < 0}
      >
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.generateButtonGradient}
        >
          <Text style={styles.generateButtonText}>
            {calculateTotal() < 0 ? 'Total Amount Cannot Be Negative' : 'Generate Bill'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>


      <AddServiceFormModal
        isVisible={showAddServiceFormModal}
        onClose={() => setShowAddServiceFormModal(false)}
        onServiceAdded={handleNewServiceAdded}
        customerIds={customerId}
        salonId={salonId}
        prefilledServiceName={serviceModalData.name} // Pass the prefilled name
      />

      <AddServiceModal
        visible={showAddServiceModal}
        onClose={() => setShowAddServiceModal(false)}
        onServiceAdd={(newService) => {
          setServices(prev => [...prev, newService]);
          setShowAddServiceModal(false);
        }}
        initialData={serviceModalData}
      />


      <AddInventoryModal
        visible={showAddInventoryModal}
        onClose={() => setShowAddInventoryModal(false)}
        onProductAdded={handleNewProductAdded}
        customerIds={customerId}
        salonId={salonId}
      />

      <AddProductModal
        visible={showAddProductModal}
        onClose={() => setShowAddProductModal(false)}
        onProductAdd={(newProduct) => {
          setProducts(prev => [...prev, newProduct]);
          setShowAddProductModal(false);
        }}
        initialData={productModalData}
      />

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}
      <AddCustomerModal
        visible={showAddCustomerForm}
        onClose={() => {
          setShowAddCustomerForm(false);
          // Clear prefilled data when modal closes
          setPrefilledModalData({
            clientName: '',
            clientPhoneNumber: ''
          });
        }}
        salonId={salonId}
        customerId={customerId}
        prefilledData={prefilledModalData} // Pass prefilled data
        onSubmit={handleAddNewCustomer}
      />

      <AddDiscount
        visible={showAddDiscountModal}
        onClose={() => setShowAddDiscountModal(false)}
        onDiscountAdd={(newDiscount) => {
          setDiscount(newDiscount);
          setShowAddDiscountModal(false);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginBottom: responsiveHeight(11),
  },
  headerGradient: {
    paddingTop: responsiveHeight(2),
    paddingBottom: responsiveHeight(3),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginLeft: responsiveWidth(4),
    position: 'absolute',
    zIndex: 1,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: responsiveFontSize(2.4),
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    marginHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
  },
  dateSection: {
    marginBottom: responsiveHeight(2),
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D7D7D7',
    borderRadius: 10,
    marginHorizontal: responsiveWidth(0),
  },
  dateButton: {
    width: '100%',
  },
  selectedDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(4),
  },
  placeholderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(5),
  },
  dateText: {
    fontSize: responsiveFontSize(2),
    color: '#000',
    fontWeight: '500',
  },
  placeholderText: {
    fontSize: responsiveFontSize(2),
    color: '#999',
  },
  label: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  section: {
    marginVertical: responsiveWidth(2),
    borderBottomWidth: 1,
    borderBottomColor: '#D7D7D7',
    paddingBottom: responsiveHeight(2),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addLink: {
    color: '#6C33A3',
    fontSize: 14,
    fontWeight: '500',
  },
  customerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F8F8F8',
    borderRadius: 8,

    marginTop: 8,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  customerPhone: {
    fontSize: responsiveFontSize(1.6),
    color: '#666666',
    marginTop: 4,
  },
  serviceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: responsiveWidth(2),
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
  },
  serviceInfo: {
    width: responsiveWidth(30),
  },
  serviceHeader: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    marginLeft: responsiveWidth(1),
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  serviceEmployee: {
    fontSize: 14,
    color: '#6C33A3',
    fontWeight: '500',
    marginTop: responsiveHeight(1),
  },
  serviceCommission: {
    fontSize: 14,
    color: '#666',
  },
  serviceCommissionContainer: {
    marginVertical: responsiveHeight(1),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginVertical: responsiveHeight(0.5),
  },
  servicePriceContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
  },
  discountCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: responsiveWidth(2),
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginBottom: responsiveHeight(1),
    marginTop: responsiveHeight(1),
  },
  discountType: {
    fontSize: 16,
    color: '#333',
  },
  discountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  discountAmount: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginRight: 12,
  },
  paymentModeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentOptions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentOption: {
    paddingVertical: responsiveHeight(1.2),
    paddingHorizontal: responsiveWidth(6),
    borderRadius: 20,
    marginLeft: responsiveWidth(3),
    borderWidth: 1,
    borderColor: '#D7D7D7',
  },
  paymentOptionSelected: {
    backgroundColor: '#6C33A3',
    borderColor: '#6C33A3',
  },
  paymentOptionText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    fontWeight: '500',
  },
  paymentOptionTextSelected: {
    color: '#FFFFFF',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(4),
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginLeft: responsiveWidth(4),
  },
  totalAmount: {
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#333',
    marginRight: responsiveWidth(4),
  },
  generateButton: {
    marginBottom: responsiveHeight(4),
    marginHorizontal: responsiveWidth(4),
    borderRadius: responsiveHeight(2),
    overflow: 'hidden',
  },
  generateButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.7,
  },
});

export default CreateInvoice;