/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Avatar } from '@rneui/themed';
import React, { useContext } from 'react';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';
import Edit from 'react-native-vector-icons/Ionicons';
import Delete from 'react-native-vector-icons/MaterialCommunityIcons';
import { useState, useEffect, useRef } from 'react';
import { Dropdown } from 'react-native-element-dropdown';
import {
  createClient,
  getAllClientList,
  updateClient,
  deleteClient,
  getSingleClient,
  getAllServiceList
} from '../../Store/Api';
import { ActivityIndicator } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as yup from 'yup';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../Context/authContext';
import Toast from 'react-native-toast-message';
import Cross from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NavigationProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/AntDesign';
import moment from 'moment';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useInitialData } from '../useInitialData';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { DrawerActions } from '@react-navigation/native';

const data = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];

const color = [
  '#2C3E50',
  '#34495E',
  '#1F618D',
  '#512E5F',
  '#4A235A',
  '#5D6D7E',
  '#6C3483',
  '#273746',
  '#884EA0',
  '#1A237E',
];

interface CustomerProps {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

interface ClientFormData {
  customerId: string | null;
  salonId: any;
  clientName: string;
  clientPhoneNumber: string;
  clientDateofBirth: string;
  clientEmail: string;
  clientGender: string;
  // services: string[]; 
  services: {
    serviceId: string;
    avgProcessingTime: string;
    serviceName: string;
    serviceAmount: number;
  }[];
}

const clientFormSchema = yup.object().shape({
  clientName: yup
    .string()
    .matches(
      /^[A-Za-z]+(\s*[A-Za-z]*)*$/,
      'Only alphabet characters are allowed with space between names',
    )
    .max(100, 'Customer name must be 100 characters')
    .required('This field is required'),
  clientEmail: yup
    .string()
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Invalid email format',
    )
    .email('Invalid email format')
    .nullable()
    .transform((curr, orig) => (orig === '' ? null : curr)),
  clientPhoneNumber: yup
    .string()
    .matches(
      /^[0-9]{10}$/,
      'Contact number must be 10 digits',
    )
    .nullable()
    .transform((curr, orig) => (orig === '' ? null : curr))
    .required('This field is required'),
  services: yup.array().of(yup.string()),
});

const Customer = ({ navigation }: CustomerProps) => {
  const [clientId, setClientId] = useState<any>('');
  const [allList, setAllList] = useState([]);
  const [filteredCustomer, setFilteredCustomer] = useState<any[]>([]);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteData, setDeleteData] = useState({});
  const [isLoading, setLoading] = useState(true);
  const [value, setValue] = useState(null);
  const [salonId, setSalonId] = useState<string | null>('');
  // const [customerId, setcustomerId] = useState<string | null>('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  let customerIdw: any;
  let salonIds: any;
  const [org, setOrg]: any = useContext(AuthContext);
  // const [idSalon, setIdSalon] = useState<any>();
  const [isAdding, setIsAdding] = useState(false);
  const [services, setServices] = useState([]);
  const [showDatePicker, setShowDatePicker] = useState<'start' | 'end' | null>(null);
  const [date, setDate] = useState(new Date());
  const [selectedDOB, setSelectedDOB] = useState('');
  // Added
  const [servicesList, setServicesList] = useState<any[]>([]);
  const [selectedServices, setSelectedServices] = useState<any[]>([]);
  const [selectedServiceNames, setSelectedServiceNames] = useState<string[]>([]);

  const { customerIds: customerId, salonId: idSalon, isLoading: isInitialDataLoading } = useInitialData(); // Use the hook

  const [open, setOpen] = useState(false);
  const [openUpdate, setOpenUpdate] = useState(false);
  // useEffect(() => {
  //   if (org) {
  //     setIdSalon(org.salonId);
  //   }
  // }, [org]);
  const [client, setClient] = useState<any>({
    customerId: customerId ?? '',
    salonId: idSalon ?? '',
    clientName: '',
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
    services: [], // Add this line
  });
  const [updateServiceFormData, setUpdateServiceFormData] = useState({
    customerId: customerId ?? '',
    salonId: idSalon ?? '',
    clientName: '',
    client: clientId,
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
  });
  const [validationErrors, setValidationErrors] = useState({
    customerId: '',
    salonId: '',
    clientName: '',
    clientPhoneNumber: '',
    clientDateofBirth: '',
    clientEmail: '',
    clientGender: '',
  });
  const resetForm = () => {
    setClient({
      customerId: customerId ?? '',
      salonId: idSalon ?? '',
      clientName: '',
      clientEmail: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientGender: '',
      services: [],
    });
    setSelectedServices([]);
    setSelectedServiceNames([]);
    setValidationErrors({
      customerId: '',
      salonId: '',
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
    });
    setDate(new Date());
  };

  // Add this useFocusEffect to reset search when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Reset search text and filtered customers
      setSearchText('');
      if (allList.length > 0) {
        setFilteredCustomer(allList);
      }
    }, [allList])
  );

  // Modify the existing useFocusEffect that fetches the list
  useFocusEffect(
    React.useCallback(() => {
      // Only fetch list if initial data (IDs) is loaded and available
      if (!isInitialDataLoading && customerId && idSalon) {
        getList(customerId, idSalon);
        // Reset search text and filtered customers when data is refreshed
        setSearchText('');
      }
    }, [customerId, idSalon, isInitialDataLoading])
  );

  const StringReduce = ({ text, maxLength = 20 }: { text: string; maxLength?: number }) => {
    if (!text) return null;
    
    const reducedText = text.length > maxLength 
      ? `${text.substring(0, maxLength)}...` 
      : text;
      
    return reducedText;
  };

  const getList = async (customerId: any, idSalon: any) => {
    try {
      setLoading(true);
      const response = await getAllClientList(customerId, idSalon, "");
      if (response?.data && response?.data.length > 0) {
        setAllList(response?.data);
        setFilteredCustomer(response.data);
      }
      else {
        setAllList([]);
        setFilteredCustomer([]);
      }
      // if (response?.data.length > 0) {
      //   setFilteredCustomer(response?.data);
      // }
    } catch (error: any) {
      console.log('error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (customerId && idSalon) {
      getList(customerId, idSalon);
    }
  }, [customerId, idSalon]);
  const getSalonIdFromLocalStorage = async () => {
    try {
      customerIdw = await AsyncStorage.getItem('customerId');
      salonIds = await AsyncStorage.getItem('salonId');
      setSalonId(idSalon);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    getSalonIdFromLocalStorage();
  }, []);
  useEffect(() => {
    setClient({
      ...client,
      customerId: customerId ?? '',
      salonId: idSalon ?? '',
    });
  }, [customerId, idSalon]);

  const toggle = () => {
    if (addModalVisible) {
      resetForm(); // Reset form when closing
    }
    setAddModalVisible(!addModalVisible);
    setClient({
      customerId: customerId,
      salonId: idSalon,
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
      services: [], // Add this line
    });
    setValidationErrors({
      customerId: '',
      salonId: '',
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
    });
  };

  // Add a function to fetch services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        if (customerId && idSalon) {
          const response = await getAllServiceList(customerId, idSalon);
          if (response && response.data) {
            // Transform the data for dropdown
            const formattedServices = response.data.map((service: any) => ({
              label: service.serviceName,
              value: service.serviceId,
              avgProcessingTime: service.avgProcessingTime,
              serviceAmount: service.serviceAmount,
              serviceName: service.serviceName
            }));
            setServicesList(formattedServices);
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



  const handleInputChange = (key: any, value: any) => {
    if (key === 'clientEmail') {
      value = value.toLowerCase();
    }
    if (key === 'clientGender') {
      setClient({ ...client, [key]: value });
    } else {
      setClient({ ...client, [key]: value });
      // Don't automatically clear validation errors for clientName as it's handled in onChangeText
      if (key !== 'clientName') {
        setValidationErrors(prev => ({
          ...prev,
          [key]: ''
        }));
      }
    }
  };
  const handleUpdateInputChange = (key: any, value: any) => {
    if (key === 'clientEmail') {
      value = value.toLowerCase();
    }
    if (key === 'clientGender') {
      setUpdateServiceFormData({ ...updateServiceFormData, [key]: value });
    } else {
      setUpdateServiceFormData({ ...updateServiceFormData, [key]: value });
      setValidationErrors(prev => ({
        ...prev,
        [key]: ''
      }));
    }
  };
  const debounce = (func: any, wait: any) => {
    let timeout: any;
    return function (...args: any) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };
  const handleSubmit = async () => {
    try {
      setIsAdding(true);
      
      // Add character limit validation for clientName (matching DashboardService.tsx)
      if (client.clientName?.trim().length > 100) {
        setValidationErrors(prev => ({
          ...prev,
          clientName: 'Customer name can\'t exceed 100 characters',
        }));
        setIsAdding(false);
        return;
      }
      
      await clientFormSchema.validate(client, { abortEarly: false });

      // Get current date in DD/MM/YYYY format
      const currentDate = new Date();
      const day = String(currentDate.getDate()).padStart(2, '0');
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const year = currentDate.getFullYear();
      const formattedCreationDate = `${day}/${month}/${year}`;

      // Format DOB from YYYY-MM-DD to DD/MM/YYYY
      let formattedDOB = '';
      if (client.clientDateofBirth) {
        const [yyyy, mm, dd] = client.clientDateofBirth.split('-');
        formattedDOB = `${dd}/${mm}/${yyyy}`;
      }

      const submitData = {
        customerId: customerId,
        salonId: idSalon,
        clientName: client.clientName,
        clientEmail: client.clientEmail || '',
        clientPhoneNumber: client.clientPhoneNumber,
        clientGender: client.clientGender || '',
        clientDOB: formattedDOB || '',
        clientStatus: 'active',
        dateCreated: formattedCreationDate, // Add current date
        services: client.services.map((service: any) => ({
          serviceId: service.serviceId,
          avgProcessingTime: service.avgProcessingTime,
          serviceName: service.serviceName,
          serviceAmount: service.serviceAmount
        }))
      };

      console.log('Customer Creation Structure:', JSON.stringify(submitData, null, 2));

      //  // Send submitData instead of client
      //  const response = await createClient(submitData);

      // Create the payload
      const payload = {
        customerId: customerId,
        salonId: idSalon,
        clientName: client.clientName,
        clientPhoneNumber: client.clientPhoneNumber,
        clientEmail: client.clientEmail,
        clientGender: client.clientGender,
        clientDOB: client.clientDateofBirth,
        services: client.services // This will contain the array of selected service IDs
      };

      const response = await createClient(payload);

      if (response && response?.data) {
        await getList(customerId, idSalon);
        toggle();
        setClient((prev: any) => ({
          ...prev,
          customerId: customerId ?? '',
          salonId: idSalon ?? '',
          clientName: '',
          clientPhoneNumber: '',
          clientDateofBirth: '',
          clientEmail: '',
          clientGender: '',
        }));
        Toast.show({
          text1: 'Customer created successfully',
          text1Style: { fontSize: 16 },
          type: 'success',
          position: 'bottom',
          visibilityTime: 3000,
          autoHide: true,
        });
        resetForm(); // Reset form after successful submission
        setAddModalVisible(false);
        await getList(customerId, idSalon);
      }
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          errors[e.path] = e.message;
        });
        setValidationErrors(errors);
        // Toast.show({
        //   text1: 'Form Validation Error',
        //   text2: 'Please correct the following issues before submitting:',
        //   text1Style: { fontSize: 18, color: 'red' },
        //   text2Style: { fontSize: 11, color: 'red' },
        //   type: 'error',
        //   position: 'top',
        //   visibilityTime: 5000,
        // });
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };
  const debouncedHandleSubmit = debounce(handleSubmit, 1000);
  const handleUpdate = async () => {
    try {
      setIsAdding(true);
      await clientFormSchema.validate(updateServiceFormData, {
        abortEarly: false,
      });
      await updateClient(updateServiceFormData);
      await getList(customerId, idSalon);
      setModalVisible(false);
      setClient((prev: any) => ({
        ...prev,
        customerId: customerId ?? '',
        salonId: idSalon ?? '',
        clientName: '',
        clientPhoneNumber: '',
        clientEmail: '',
        clientGender: '',
      }));
      Toast.show({
        text1: 'Customer Updated Succesfully ',
        text1Style: { fontSize: 16 },
        type: 'info',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors: any = {};
        error.inner.forEach((e: any) => {
          if (e.path) {
            errors[e.path] = e.message;
          }
        });
        setValidationErrors(errors);
        // Toast.show({
        //   text1: 'Form Validation Error',
        //   text2: 'Please correct the following issues before submitting:',
        //   text1Style: { fontSize: 18, color: 'red' },
        //   text2Style: { fontSize: 11, color: 'red' },
        //   type: 'error',
        //   position: 'top',
        //   visibilityTime: 5000,
        // });
      } else {
        console.error('validation error:', error);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const debouncedUpdateButton = debounce(handleUpdate, 1000);

  const handleDeletService = async () => {
    try {
      await deleteClient(deleteData);

      const updatedList = (filteredCustomer as any[]).filter(
        (item: any) => item.clientId !== (deleteData as any).clientId
      );
      setFilteredCustomer(updatedList);
      setDeleteModalVisible(false);
      Toast.show({
        text1: 'Customer deleted succesfully ',
        text1Style: { fontSize: 16 },
        type: 'error',
        position: 'bottom',
        visibilityTime: 3000,
        autoHide: true,
      });
    } catch (error) {
      console.log(error);
    }
  };
  const debouncedHandleDelete = debounce(handleDeletService, 1000);
  const singleClientData = async (clientId: any) => {
    const res = await getSingleClient(customerId, idSalon, clientId);
    setClientId(res.data.clientId);
    setUpdateServiceFormData(res.data);
  };
  const scrollViewRef = useRef(null);
  const getColor = (index: any) => {
    const colorIndex = index % color.length;
    return color[colorIndex];
  };
  const toggleModal = (data: any) => {
    singleClientData(data.clientId);
    setClient(data);
    setModalVisible(!addModalVisible);
    setValidationErrors({
      customerId: customerId ?? '',
      salonId: idSalon ?? '',
      clientName: '',
      clientPhoneNumber: '',
      clientDateofBirth: '',
      clientEmail: '',
      clientGender: '',
    });
    setValue(data.clientGender);
  };
  const deleteServicePopUp = async (data: any) => {
    setDeleteModalVisible(true);
    const obj = {
      customerId: data.customerId,
      salonId: data.salonId,
      clientId: data.clientId,
      clientStatus: 'Inactive',
    };
    setDeleteData(obj);
  };
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isFilterActive, setIsFilterActive] = useState(false);

  const clearDateFilter = () => {
    setStartDate(null);
    setEndDate(null);
    setIsFilterActive(false);
    if (allList.length > 0) {
      setFilteredCustomer(allList);
    }
  };

  const handleDateSelect = (type: 'start' | 'end', date: Date) => {
    if (type === 'start') {
      setStartDate(date);
      if (endDate && date > endDate) {
        setEndDate(null);
      }
    } else {
      setEndDate(date);
    }
    setShowDatePicker(null);
  };

  const isDateInRange = (dateStr: string) => {
    if (!startDate && !endDate) return true;
    
    const date = new Date(dateStr);
    const start = startDate ? new Date(startDate.setHours(0, 0, 0, 0)) : null;
    const end = endDate ? new Date(endDate.setHours(23, 59, 59, 999)) : null;
    
    if (start && end) {
      return date >= start && date <= end;
    } else if (start) {
      return date >= start;
    } else if (end) {
      return date <= end;
    }
    return true;
  };

  const handleSearch = (text: string) => {
    setSearchText(text);
    setError(null);
    
    try {
      let filteredList = allList;
      
      // Apply date filter if active
      if (isFilterActive && (startDate || endDate)) {
        filteredList = filteredList.filter((client: any) => 
          isDateInRange(client.dateCreated)
        );
      }
      
      // Apply search filter
      if (text) {
        filteredList = filteredList.filter(
          (client: any) =>
            (client.clientName &&
              client.clientName.toLowerCase().includes(text.toLowerCase())) ||
            (client.clientPhoneNumber &&
              client.clientPhoneNumber.includes(text))
        );
      }
      
      setFilteredCustomer(filteredList);
    } catch (err) {
      setError('Error filtering customers. Please try again.');
      console.error('Search error:', err);
    }
  };

  const renderDateFilter = () => (
    <View style={styles.dateFilterContainer}>
      <TouchableOpacity
        style={[styles.dateButton, startDate && styles.dateButtonActive]}
        onPress={() => setShowDatePicker('start')}
      >
        <Text style={styles.dateButtonText}>
          {startDate ? moment(startDate).format('DD/MM/YYYY') : 'Start Date'}
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.dateButton, endDate && styles.dateButtonActive]}
        onPress={() => setShowDatePicker('end')}
      >
        <Text style={styles.dateButtonText}>
          {endDate ? moment(endDate).format('DD/MM/YYYY') : 'End Date'}
        </Text>
      </TouchableOpacity>
      
      {(startDate || endDate) && (
        <TouchableOpacity
          style={styles.clearFilterButton}
          onPress={clearDateFilter}
        >
          <MaterialIcons name="clear" size={20} color="#666" />
        </TouchableOpacity>
      )}
    </View>
  );

  const handleMenuPress = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#E194D3', '#273186']}
        start={{ x: 0.65, y: 0.95 }}
        end={{ x: 0.41, y: 0.01 }}
        locations={[0, 1]}
        style={styles.headerGradient}
        >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleMenuPress}
            style={styles.menuButton}
          >
            <MaterialIcons name="menu" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Customers</Text>
          </View>
        </View>
        </LinearGradient>

      <View style={styles.searchContainer}>
        <Image
          source={require('../../assets/Icons/search.png')}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or phone number"
          value={searchText}
          onChangeText={handleSearch}
          placeholderTextColor="#7A92A5"
        />
      </View>

  

      {filteredCustomer.length > 0 ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollViewContent}
        >
          {filteredCustomer.map((value: any, index: any) => (
            value.clientStatus === 'active' && (
              <TouchableOpacity
                key={index}
                style={styles.customerCard}
                onPress={() => navigation.navigate('SingleCustomer', { client: value })}
              >
                <View style={styles.customerCardHeader}>
                  <View
                    style={{
                      marginLeft: responsiveWidth(3),
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: '#F4F6F8',
                      borderRadius: 60,
                      width: 40,
                      height: 40,
                    }}>
                    <Image
                      source={
                        value?.clientGender === 'Female'
                          ? require('../../assets/Icons/femaleAvatar.png')
                          : value?.clientGender === 'Male'
                            ? require('../../assets/Icons/maleAvatar.png')
                            : require('../../assets/Icons/userAvatar.png')
                      }
                      style={{
                        height: 30,
                        width: 30,
                        borderRadius: 50,
                      }}
                    />
                  </View>
                  <View style={styles.customerInfo}>
                    <Text style={styles.customerName}>
                      <StringReduce 
                        text={value.clientName
                          ? value.clientName.charAt(0).toUpperCase() + value.clientName.slice(1)
                          : '---'}
                          maxLength={20}
                      />
                    </Text>
                    <Text style={styles.customerPhone}>
                      {value.clientPhoneNumber || '---'}
                    </Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={24} color="#666" />
                </View>

              </TouchableOpacity>
            )
          ))}
        </ScrollView>
      )  : isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#8A2BE2" />
          <Text
            style={{
              color: '#8A2BE2',
              fontSize: responsiveFontSize(1.8),
              fontWeight: '500',
              marginTop: 5,
            }}>
            Loading customers...
          </Text>
        </View>
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 15,
          }}>
          <Image
            source={require('../../assets/Images/MaskGroup.png')}
            style={{
              height: responsiveHeight(20),
              width: responsiveWidth(43),
              marginBottom: responsiveHeight(2),
            }}
          />
          {searchText || isFilterActive ? (
            <>
              <Text
                style={{
                  color: '#000',
                  fontSize: 15,
                  fontWeight: '500',
                  marginBottom: responsiveHeight(1),
                }}>
                {searchText ? 'No customer found' : 'No customers in selected date range'}
              </Text>
              <Text
                style={{
                  color: 'grey',
                  textAlign: 'center',
                  lineHeight: 20,
                  fontSize: responsiveFontSize(1.9)
                }}>
                {searchText
                  ? `We couldn't find any customers matching "${searchText}"\nTry adjusting your search or add a new customer.`
                  : 'Try selecting a different date range.'}
              </Text>
            </>
          ) : (
            <>
              <Text
                style={{
                  color: '#000',
                  fontSize: 15,
                  fontWeight: '500',
                  marginBottom: responsiveHeight(1),
                }}>
                No Customers added yet
              </Text>
              <Text
                style={{
                  color: 'grey',
                  textAlign: 'center',
                  lineHeight: 20,
                  fontSize: responsiveFontSize(1.9)
                }}>
                Looks like you haven't added any customers yet.{'\n'}Tap '+' to add a new customer!
              </Text>
            </>
          )}
        </View>
      )}

      {showDatePicker && (
        <DateTimePicker
          value={showDatePicker === 'start' ? (startDate || new Date()) : (endDate || new Date())}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            if (event.type === 'set' && selectedDate) {
              handleDateSelect(showDatePicker, selectedDate);
              setIsFilterActive(true);
              handleSearch(searchText);
            } else {
              setShowDatePicker(null);
            }
          }}
          maximumDate={new Date()}
          minimumDate={showDatePicker === 'end' && startDate ? startDate : undefined}
        />
      )}

      <TouchableOpacity onPress={toggle} style={styles.addButton}>
        <LinearGradient
          colors={['#E194D3', '#273186']}
          start={{ x: 0.65, y: 0.95 }}
          end={{ x: 0.41, y: 0.01 }}
          locations={[0, 1]}
          style={styles.addButtonGradient}
        >
          <Text style={styles.addButtonText}>+</Text>
        </LinearGradient>
      </TouchableOpacity>

      <Modal isVisible={addModalVisible}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        animationInTiming={300}
        animationOutTiming={300}
        backdropOpacity={0.3}
        style={{
          margin: 0,
          marginHorizontal: responsiveWidth(4),
          justifyContent: 'flex-end',
          marginTop: responsiveHeight(10),
        }}
      >
        <View style={{
          height: '99%',
          backgroundColor: '#fff',
          borderRadius: responsiveWidth(5),
          overflow: 'hidden',
        }}>
          {/* Gradient Header */}
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderTopLeftRadius: responsiveWidth(5),
              borderTopRightRadius: responsiveWidth(5),
              paddingVertical: responsiveHeight(3),
              alignItems: 'center',
            }}
          >
            <Text style={{
              color: '#fff',
              fontSize: responsiveFontSize(2.5),
              fontWeight: '700',
            }}>Add Customer</Text>
          </LinearGradient>

          {/* White Box */}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{
              backgroundColor: '#fff',
              borderBottomLeftRadius: responsiveWidth(5),
              borderBottomRightRadius: responsiveWidth(5),
              paddingTop: responsiveHeight(2),
              paddingBottom: 5,
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 5,
              height: responsiveHeight(80),
            }}>
            <ScrollView
              contentContainerStyle={{
                paddingHorizontal: responsiveWidth(3.5),
                paddingBottom: responsiveHeight(12),
                flexGrow: 1,
              }}
            >
              {/* Customer Name */}
              <View style={{  }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
                
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Customer name *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: validationErrors.clientName ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter customer name"
                  placeholderTextColor="#888"
                  onChangeText={text => {
                    handleInputChange('clientName', text);

                    if (text.trim().length > 100) {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientName: 'Customer name can\'t exceed 100 characters',
                      }));
                    } else if (!text.trim()) {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientName: 'This field is required',
                      }));
                    } else {
                      setValidationErrors(prev => ({
                        ...prev,
                        clientName: '',
                      }));
                    }
                  }}
                  value={client.clientName}
                />
                {validationErrors.clientName && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {validationErrors.clientName}
                  </Text>
                )}
              </View>

              {/* Email */}
              <View style={{  }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
            
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Email</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: validationErrors.clientEmail ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter email address"
                  placeholderTextColor="#888"
                  keyboardType="email-address"
                  onChangeText={text => handleInputChange('clientEmail', text)}
                  value={client.clientEmail}
                />
                {validationErrors.clientEmail && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {validationErrors.clientEmail}
                  </Text>
                )}
              </View>

              {/* Mobile Number */}
              <View style={{  }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
          
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Phone number *</Text>
                <TextInput
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: validationErrors.clientPhoneNumber ? responsiveHeight(0.5) : responsiveHeight(1),
                    fontSize: responsiveFontSize(1.7),
                    borderWidth: 0,
                    color: '#000',
                    fontWeight: '400'
                  }}
                  placeholder="Enter phone number"
                  placeholderTextColor="#888"
                  keyboardType="numeric"
                  onChangeText={text => handleInputChange('clientPhoneNumber', text)}
                  value={client.clientPhoneNumber}
                />
                {validationErrors.clientPhoneNumber && (
                  <Text style={{ color: 'red', fontSize: responsiveFontSize(1.4), marginBottom: responsiveHeight(1), marginLeft: responsiveWidth(2) }}>
                    {validationErrors.clientPhoneNumber}
                  </Text>
                )}
              </View>

              {/* Date of Birth */}
              <View style={{ }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
               
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Date of birth</Text>
                <TouchableOpacity
                  onPress={() => setOpen(true)}
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    justifyContent: 'center',
                    marginBottom: responsiveHeight(1),
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{
                      fontSize: responsiveFontSize(1.7),
                      color: client.clientDateofBirth ? '#000' : '#888',
                    }}>
                      {client.clientDateofBirth
                        ? moment(client.clientDateofBirth, 'YYYY-MM-DD').format('DD/MM/YYYY')
                        : 'Select date of birth'}
                    </Text>
                    <Image
                      source={require('../../assets/Icons/inputfieldCalendar.png')}
                      style={{ width: 20, height: 20, opacity: 0.5 }}
                    />
                  </View>
                </TouchableOpacity>
              </View>

              {open && (
                <DateTimePicker
                  value={date || new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedDate) => {
                    const { type } = event;
                    setOpen(false);
                    if (type === "set" && selectedDate) {
                      setDate(selectedDate);
                      const year = selectedDate.getFullYear();
                      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
                      const day = String(selectedDate.getDate()).padStart(2, '0');
                      const formattedDate = `${year}-${month}-${day}`;
                      handleInputChange('clientDateofBirth', formattedDate);
                    }
                  }}
                  maximumDate={new Date()}
                />
              )}

              {/* Gender */}
              <View style={{ }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
            
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Gender</Text>
                <Dropdown
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    borderWidth: 0,
                  }}
                  itemTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  placeholderStyle={{
                    color: '#888',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  selectedTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  containerStyle={{
                    borderRadius: responsiveWidth(2),
                    marginHorizontal: responsiveWidth(1),
                    marginVertical: responsiveHeight(0.2),
                    overflow: 'hidden'
                  }}
                  data={data}
                  maxHeight={responsiveHeight(40)}
                  labelField="label"
                  valueField="value"
                  placeholder="Select gender"
                  value={client.clientGender}
                  onChange={item => {
                    handleInputChange('clientGender', item.value);
                  }}
                  iconStyle={{ tintColor: '#6643b5' }}
                  renderItem={(item, selected) => (
                    <View style={{
                      paddingVertical: responsiveHeight(1),
                      paddingHorizontal: responsiveWidth(3),
                      borderRadius: responsiveWidth(2),
                      backgroundColor: selected ? '#E194D3' : 'transparent'
                    }}>
                      <Text style={{
                        color: selected ? '#000' : '#000',
                        fontSize: responsiveFontSize(1.7),
                        paddingVertical: responsiveHeight(0.5),
                        paddingLeft: responsiveWidth(2),
                      }}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                />
              </View>

              {/* Services */}
              <View style={{ marginBottom: responsiveHeight(1) }}>
                <Text style={{
                  color: '#666',
                  fontSize: responsiveFontSize(1.6),
                  fontWeight: '500',
             
                  marginTop: responsiveHeight(1),
                  marginBottom: responsiveHeight(1),
                }}>Services</Text>
                <Dropdown
                  style={{
                    backgroundColor: '#f5f5f5',
                    borderRadius: responsiveWidth(3),
                    paddingHorizontal: responsiveWidth(4),
                    height: responsiveHeight(6),
                    marginBottom: responsiveHeight(1),
                    borderWidth: 0,
                    
                  }}
                  itemTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  placeholderStyle={{
                    color: selectedServiceNames.length > 0 ? '#000' : '#888',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)

                  }}
                  selectedTextStyle={{
                    color: '#000',
                    fontSize: responsiveFontSize(1.7),
                    paddingVertical: responsiveHeight(0.5)
                  }}
                  containerStyle={{
                    borderRadius: responsiveWidth(2),
                    marginVertical: responsiveHeight(0.2),
                    overflow: 'hidden',
                 
                    
                  }}
                  data={servicesList.length > 0 ? servicesList : [{ label: "No services found", value: "no-services", disabled: true }]}
                  maxHeight={responsiveHeight(40)}
                  labelField="label"
                  valueField="value"
                  placeholder={selectedServiceNames.length > 0 ? selectedServiceNames.join(', ') : "Select services"}
                  value={selectedServices}
                  onChange={(item: any) => {
                    setSelectedServices((prevSelected: any[]) => {
                      const newSelected = [...prevSelected];
                      const index = newSelected.indexOf(item.value);
                      if (index === -1) {
                        newSelected.push(item.value);
                        setSelectedServiceNames((prev: string[]) => [...prev, item.label]);

                        // Add the complete service object to client.services
                        setClient((prev: any) => ({
                          ...prev,
                          services: [...prev.services, {
                            serviceId: item.value,
                            avgProcessingTime: item.avgProcessingTime,
                            serviceName: item.serviceName,
                            serviceAmount: item.serviceAmount
                          }]
                        }));
                      } else {
                        newSelected.splice(index, 1);
                        setSelectedServiceNames((prev: string[]) => prev.filter((name: string) => name !== item.label));
                      }
                      setClient((prev: any) => ({
                        ...prev,
                        services: newSelected
                      }));
                      return newSelected;
                    });
                  }}
                  iconStyle={{ tintColor: '#6643b5' }}
                  renderItem={(item: any) => {
                    const isSelected = selectedServices.includes(item.value);
                    return (
                      <View style={{
                        paddingVertical: responsiveHeight(1),
                        paddingHorizontal: responsiveWidth(3),
                        borderRadius: responsiveWidth(2),
                        backgroundColor: isSelected ? '#E194D3' : 'transparent'
                      }}>
                        <Text style={{
                          color: isSelected ? '#000' : '#000',
                          fontSize: responsiveFontSize(1.7),
                          paddingVertical: responsiveHeight(0.5),
                          paddingLeft: responsiveWidth(2),
                        }}>
                          {item.label}
                        </Text>
                      </View>
                    );
                  }}
                />
              </View>
            </ScrollView>
          </ScrollView>
        </View>
        {/* Buttons Row */}
        <View style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#fff',
          marginTop: responsiveHeight(-8),
          marginBottom: responsiveHeight(0),
          padding: 8,
          gap: 2,
        }}>
          <TouchableOpacity
            style={{
              backgroundColor: '#fff',
              borderRadius: 10,
              borderWidth: 1.5,
              borderColor: '#E8E7E7',
              flex: 1,
              height: responsiveHeight(6),
              justifyContent: 'center',
              alignItems: 'center',
              marginHorizontal: responsiveWidth(2),
              marginRight: 6,
            }}
            onPress={toggle}
          >
            <Text style={{ color: '#888282', fontWeight: '700', fontSize: responsiveFontSize(2) }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flex: 1, height: responsiveHeight(6), borderRadius: 10, overflow: 'hidden', marginHorizontal: responsiveWidth(2), }}
            onPress={() => { debouncedHandleSubmit(); }}
            disabled={isAdding}
          >
            <LinearGradient
              colors={['#273186', '#E194D3']}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 1, y: 0.5 }}
              style={{
                borderRadius: responsiveWidth(2),
                height: responsiveHeight(6),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: responsiveFontSize(2) }}>
                {isAdding ? 'Adding...' : 'Add'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Modal>

      <Modal isVisible={isModalVisible}>
        <View style={{ borderRadius: 24, overflow: 'hidden', marginHorizontal: 10 }}>
          {/* Gradient Header */}
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingVertical: 24,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 22, textAlign: 'center' }}>Update Customer</Text>
          </LinearGradient>
          <View style={{ backgroundColor: '#fff', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, padding: 20, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 5 }}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <TextInput
                style={{ backgroundColor: '#F5F5F8', borderRadius: 12, paddingHorizontal: 16, height: 48, marginBottom: 16, fontSize: 16, borderWidth: 0, color: '#222' }}
                placeholder="Customer Name *"
                value={updateServiceFormData.clientName}
                onChangeText={text => handleUpdateInputChange('clientName', text)}
                placeholderTextColor={'#888'}
              />
              <TextInput
                style={{ backgroundColor: '#F5F5F8', borderRadius: 12, paddingHorizontal: 16, height: 48, marginBottom: 16, fontSize: 16, borderWidth: 0, color: '#222' }}
                placeholder="E-mail*"
                value={updateServiceFormData.clientEmail}
                onChangeText={text => handleUpdateInputChange('clientEmail', text)}
                keyboardType="email-address"
                placeholderTextColor={'#888'}
              />
              <TextInput
                style={{ backgroundColor: '#F5F5F8', borderRadius: 12, paddingHorizontal: 16, height: 48, marginBottom: 16, fontSize: 16, borderWidth: 0, color: '#222' }}
                placeholder="Contact Number*"
                value={updateServiceFormData.clientPhoneNumber}
                onChangeText={text => handleUpdateInputChange('clientPhoneNumber', text)}
                keyboardType="numeric"
                placeholderTextColor={'#888'}
              />
              <TouchableOpacity
                onPress={() => setOpenUpdate(true)}
                style={{ backgroundColor: '#F5F5F8', borderRadius: 12, paddingHorizontal: 16, height: 48, marginBottom: 16, justifyContent: 'center', borderWidth: 0 }}
              >
                <Text style={{ color: updateServiceFormData.clientDateofBirth ? '#222' : '#888', fontSize: 16 }}>
                  {/* {updateServiceFormData.clientDateofBirth || 'Date of birth *'} */}
                  {client.clientDateofBirth
                      ? moment(client.clientDateofBirth, 'YYYY-MM-DD').format('DD/MM/YYYY')
                      : 'Date of birth'}
                </Text>
              </TouchableOpacity>
              {openUpdate && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedDate) => {
                    setOpenUpdate(false);
                    if (selectedDate) {
                      setDate(selectedDate);
                      const formattedDate = selectedDate.toISOString().split('T')[0];
                      handleUpdateInputChange('clientDateofBirth', formattedDate);
                    }
                  }}
                  maximumDate={new Date()}
                />
              )}

              <View style={{ flexDirection: 'row', marginTop: 24, marginBottom: 8 }}>
                <TouchableOpacity
                  style={{ flex: 1, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: '#E8E7E7', justifyContent: 'center', alignItems: 'center', marginRight: 8 }}
                  onPress={toggleModal}
                >
                  <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{ flex: 1, height: 48, borderRadius: 12, overflow: 'hidden' }}
                  onPress={() => { debouncedUpdateButton(); }}
                  disabled={isAdding}
                >
                  <LinearGradient
                    colors={['#273186', '#E194D3']}
                    start={{ x: 0.1, y: 0.1 }}
                    end={{ x: 1, y: 0.5 }}
                    style={{ borderRadius: 12, height: 48, justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{isAdding ? 'Updating...' : 'Update'}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
      <Modal isVisible={deleteModalVisible}>
        <View style={{ borderRadius: 24, overflow: 'hidden', marginHorizontal: 10 }}>
          {/* Gradient Header */}
          <LinearGradient
            colors={['#273186', '#E194D3']}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingVertical: 24,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 22, textAlign: 'center' }}>Delete Customer</Text>
          </LinearGradient>
          <View style={{ backgroundColor: '#fff', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, padding: 20, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 5 }}>
            <Text style={{ fontSize: 16, color: '#222', textAlign: 'center', marginBottom: 24 }}>
              Are you sure you want to delete this customer?
            </Text>
            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  height: 48,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: '#E8E7E7',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 8
                }}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={{ color: '#888282', fontWeight: '700', fontSize: 18 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  flex: 1,
                  height: 48,
                  borderRadius: 12,
                  overflow: 'hidden'
                }}
                onPress={() => {
                  debouncedHandleDelete();
                }}
                disabled={isAdding}
              >
                <LinearGradient
                  colors={['#273186', '#E194D3']}
                  start={{ x: 0.1, y: 0.1 }}
                  end={{ x: 1, y: 0.5 }}
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>
                    {isAdding ? 'Deleting...' : 'Delete'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Customer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
  menuButton: {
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
  searchContainer: {
    height: responsiveHeight(5.5),
    backgroundColor: '#F5F5F8',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(4),
    marginTop: responsiveHeight(2),
    marginHorizontal: responsiveWidth(5),
    marginBottom: responsiveHeight(1),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: responsiveFontSize(1.7),
    color: '#1A1A1A',
    fontWeight: '400',
    paddingVertical: 0,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
    height: responsiveHeight(5.5),
  },
  customerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: responsiveWidth(2),
    marginBottom: responsiveHeight(2),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginHorizontal: responsiveWidth(5),
    marginTop: responsiveHeight(1),
  },
  customerCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarCircle: {
    width: responsiveWidth(10),
    height: responsiveWidth(10),
    borderRadius: responsiveWidth(5),
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: responsiveWidth(7),
    height: responsiveWidth(7),
  },
  customerInfo: {
    flex: 1,
    marginLeft: responsiveWidth(3),
  },
  customerName: {
    fontSize: responsiveFontSize(1.8),
    fontWeight: '600',
    color: '#1A1A1A',
  },
  customerPhone: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
    marginTop: 2,
  },
  customerCardContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveHeight(1),
  },
  customerCardContactText: {
    fontSize: responsiveFontSize(1.4),
    color: '#666',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8A2BE2',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    marginTop: responsiveHeight(1),
  },
  noResultsText: {
    color: '#000',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
  },
  emptyStateImage: {
    height: responsiveHeight(20),
    width: responsiveWidth(43),
    marginBottom: responsiveHeight(2),
  },
  emptyStateTitle: {
    color: '#000',
    fontSize: responsiveFontSize(1.8),
    fontWeight: '500',
    marginBottom: responsiveHeight(1),
  },
  emptyStateSubtitle: {
    color: 'grey',
    textAlign: 'center',
    fontSize: responsiveFontSize(1.9),
  },
  addButton: {
    position: 'absolute',
    bottom: responsiveHeight(15),
    right: responsiveWidth(10),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: responsiveHeight(3),
    elevation: 5,

  },
  addButtonGradient: {
    height: responsiveHeight(6),
    width: responsiveHeight(6),
    borderRadius: responsiveHeight(3),
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: responsiveFontSize(3.5),
    fontWeight: '400',
  },
  AddServiceBox: {
    height: responsiveHeight(80),
    width: responsiveWidth(90),
    borderStyle: 'dashed',
    alignSelf: 'center',
    borderRadius: responsiveWidth(5),
    backgroundColor: 'white',
    marginTop: responsiveHeight(20),
    marginVertical: responsiveHeight(5),
  },
  InputHeading: {
    color: '#8A2BE2',
    marginTop: responsiveHeight(3),
    fontWeight: '700',
    fontSize: responsiveFontSize(2.2),
    marginLeft: responsiveWidth(7),
  },
  InputHeading2: {
    color: 'black',
    marginTop: responsiveHeight(3),
    fontWeight: '700',
    fontSize: responsiveFontSize(2.2),
    marginLeft: responsiveWidth(7),
  },
  btnFlex: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 60,
  },
  CancalBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'white',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
    borderColor: 'rgba(141, 75, 205, 1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  CancalText: {
    color: '#888282',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  UpdateBtn: {
    height: responsiveHeight(6),
    width: responsiveWidth(30),
    backgroundColor: 'rgba(141, 75, 205, 1)',
    marginTop: responsiveHeight(5),
    borderRadius: responsiveWidth(3),
  },
  UpdateText: {
    color: 'white',
    alignSelf: 'center',
    fontSize: responsiveFontSize(1.9),
    fontWeight: '800',
    marginTop: responsiveHeight(1.5),
  },
  input: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    color: 'black',
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    paddingLeft: 25,
    fontSize: responsiveFontSize(1.5),
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  inputss2: {
    height: responsiveHeight(5),
    width: responsiveWidth(80),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 0,
    borderColor: '#e5e5e5',
    borderRadius: responsiveWidth(2),
    backgroundColor: '#f5f5f5',
    marginTop: responsiveHeight(2),
    marginLeft: responsiveHeight(2.5),
    paddingHorizontal: 15,
    fontSize: responsiveFontSize(1.5),
    elevation: 0,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    justifyContent: 'space-between',
  },
  calendarIcon: {
    width: 15,
    height: 15,
    marginRight: responsiveWidth(1),
    alignSelf: 'center',
  },
  placeholderStyle: {
    fontSize: responsiveFontSize(1.5),
    color: 'grey',
    marginLeft: responsiveWidth(1),
  },
  selectedTextStyle: {
    fontSize: responsiveFontSize(1.5),
    color: 'black',
    marginLeft: responsiveWidth(2),
  },
  dropdownContainer: {
    marginTop: responsiveHeight(2),
    width: responsiveWidth(80),
  },
  dropdown: {
    height: responsiveHeight(6),
    borderWidth: 1,
    borderColor: '#EEEBEB',
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: 'white',
  },
  modalOverlay: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '80%',
  },
  modalText: {
    color: 'black',
    fontSize: 20,
    marginBottom: 20,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  popUpButtons: {
    borderRadius: 5,
    paddingVertical: 10,
    width: '45%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#3498db',
  },
  deleteButton: {
    backgroundColor: 'red',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
  },
  deleteButtonText: {
    fontWeight: 'bold',
  },
  CategoryList: {
    alignItems: 'center',
    width: responsiveWidth(90.3),
    flexDirection: 'row',
    marginBottom: 10,
    borderBottomWidth: 0.2,
    paddingVertical: 10,
    borderBottomColor: '#8F8989',
    backgroundColor: '#FFFFFF',
  },
  AddText2: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '800',
    fontSize: responsiveFontSize(2),
    marginTop: responsiveHeight(1.5),
  },
  CategoryName: {
    color: 'black',
    fontSize: responsiveFontSize(2),
    fontWeight: '500',
    width: responsiveWidth(45),
  },
  CategoryStatus: {
    color: 'green',
    fontSize: responsiveFontSize(1.9),
  },
  dateFilterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveWidth(8),
    marginTop: responsiveHeight(1),
    marginBottom: responsiveHeight(2),
  },
  dateButton: {
    flex: 1,
    height: responsiveHeight(5),
    backgroundColor: '#F5F5F8',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: responsiveWidth(1),
  },
  dateButtonActive: {
    backgroundColor: '#E8E7E7',
    borderWidth: 1,
    borderColor: '#8A2BE2',
  },
  dateButtonText: {
    fontSize: responsiveFontSize(1.6),
    color: '#666',
  },
  clearFilterButton: {
    padding: responsiveWidth(2),
    marginLeft: responsiveWidth(2),
  },
  errorContainer: {
    backgroundColor: '#FFE5E5',
    padding: responsiveHeight(1),
    marginHorizontal: responsiveWidth(8),
    borderRadius: 8,
    marginTop: responsiveHeight(1),
  },
  errorText: {
    color: '#D32F2F',
    fontSize: responsiveFontSize(1.4),
    textAlign: 'center',
  },
  clearButton: {
    marginTop: responsiveHeight(2),
    paddingVertical: responsiveHeight(1),
    paddingHorizontal: responsiveWidth(4),
    backgroundColor: '#F5F5F8',
    borderRadius: 20,
  },
  clearButtonText: {
    color: '#666',
    fontSize: responsiveFontSize(1.6),
    fontWeight: '500',
  },
  scrollViewContent: {
    paddingBottom: responsiveHeight(15),
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: '#7A92A5',
    marginRight: 10,
    resizeMode: 'contain',
    opacity: 0.7,
  },
});


